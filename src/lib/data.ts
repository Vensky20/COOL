import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";
import { getViewer } from "./auth";
import { gradientFor, initials, timeAgo } from "./format";
import { creators as mockCreators, posts as mockPosts, weeklyChallenge, type Creator, type Post } from "./mock-data";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

const POST_SELECT =
  "id, title, body, category, is_collab_open, is_challenge_entry, created_at, author_id, " +
  "author:profiles!posts_author_id_fkey(username, display_name, avatar_url), post_media(url, kind), reactions(count), comments(count)";

// Retire les caractères qui ont un sens spécial dans les filtres PostgREST (évite l'injection de filtre).
const cleanQuery = (q: string) => q.replace(/[%,()*\\:"']/g, " ").trim().slice(0, 60);

function mapPost(r: Row, viewerId: string | null, liked: Set<string>): Post {
  const author = r.author ?? {};
  const name = author.display_name ?? "Utilisateur";
  const img = (r.post_media ?? []).find((m: Row) => m.kind === "image")?.url ?? null;
  return {
    id: r.id,
    username: author.username,
    authorId: r.author_id,
    author: name,
    handle: `@${author.username ?? "inconnu"}`,
    avatar: initials(name),
    avatarUrl: author.avatar_url ?? null,
    time: timeAgo(r.created_at),
    title: r.title,
    desc: r.body,
    category: r.category,
    gradient: gradientFor(r.id),
    visualLabel: r.category,
    image: img,
    isCollabOpen: r.is_collab_open,
    isChallengeEntry: r.is_challenge_entry,
    likes: r.reactions?.[0]?.count ?? 0,
    comments: r.comments?.[0]?.count ?? 0,
    likedByMe: liked.has(r.id),
    isMine: viewerId === r.author_id,
  };
}

export type PostFilters = { q?: string; category?: string; authorId?: string; collabOnly?: boolean; challengeOnly?: boolean; limit?: number };

export async function getPosts(f: PostFilters = {}): Promise<Post[]> {
  const limit = f.limit ?? 20;
  const cat = f.category && f.category !== "Tout" ? f.category : undefined;
  const q = f.q ? cleanQuery(f.q) : "";

  if (!isSupabaseConfigured) {
    return mockPosts
      .filter((p) => (!cat || p.category === cat) && (!f.collabOnly || p.isCollabOpen) && (!f.challengeOnly || p.isChallengeEntry))
      .filter((p) => !q || [p.title, p.desc, p.author, p.category].some((t) => t.toLowerCase().includes(q.toLowerCase())))
      .slice(0, limit);
  }

  const supabase = await createClient();
  const viewer = await getViewer();
  let query = supabase.from("posts").select(POST_SELECT).order("created_at", { ascending: false }).limit(limit);
  if (cat) query = query.eq("category", cat);
  if (f.authorId) query = query.eq("author_id", f.authorId);
  if (f.collabOnly) query = query.eq("is_collab_open", true);
  if (f.challengeOnly) query = query.eq("is_challenge_entry", true);
  if (q) query = query.or(`title.ilike.%${q}%,body.ilike.%${q}%`);
  const { data, error } = await query;
  if (error || !data) {
    console.error("getPosts:", error?.message);
    return [];
  }
  return withLikes(data as unknown as Row[], viewer?.id ?? null);
}

async function withLikes(rows: Row[], viewerId: string | null): Promise<Post[]> {
  let liked = new Set<string>();
  if (viewerId && rows.length) {
    const supabase = await createClient();
    const { data } = await supabase.from("reactions").select("post_id").eq("user_id", viewerId).in("post_id", rows.map((r) => r.id));
    liked = new Set((data ?? []).map((x: Row) => x.post_id));
  }
  return rows.map((r) => mapPost(r, viewerId, liked));
}

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

export async function getPostById(id: string): Promise<Post | null> {
  if (!isSupabaseConfigured) return mockPosts.find((p) => p.id === id) ?? null;
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const viewer = await getViewer();
  const { data } = await supabase.from("posts").select(POST_SELECT).eq("id", id).maybeSingle();
  if (!data) return null;
  return (await withLikes([data as unknown as Row], viewer?.id ?? null))[0] ?? null;
}

export type CommentItem = { id: string; body: string; time: string; author: string; username: string; authorId: string };

export async function getComments(postId: string): Promise<CommentItem[]> {
  if (!isSupabaseConfigured || !isUuid(postId)) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("comments").select("id, body, created_at, author_id, author:profiles!comments_author_id_fkey(username, display_name)").eq("post_id", postId).order("created_at", { ascending: true }).limit(100);
  return ((data ?? []) as unknown as Row[]).map((c) => ({
    id: c.id, body: c.body, time: timeAgo(c.created_at), authorId: c.author_id,
    author: c.author?.display_name ?? "Utilisateur", username: c.author?.username ?? "",
  }));
}

export async function getCreators(q = "", limit = 3): Promise<Creator[]> {
  if (!isSupabaseConfigured) {
    const s = q.toLowerCase();
    return mockCreators.filter((c) => !s || `${c.name} ${c.role}`.toLowerCase().includes(s));
  }
  const supabase = await createClient();
  const viewer = await getViewer();
  const safe = cleanQuery(q);
  let query = supabase.from("profiles").select("id, username, display_name, bio, avatar_url, skills").order("created_at", { ascending: false }).limit(limit);
  if (viewer) query = query.neq("id", viewer.id);
  if (safe) query = query.or(`username.ilike.%${safe}%,display_name.ilike.%${safe}%,bio.ilike.%${safe}%`);
  const { data } = await query;
  return ((data ?? []) as Row[]).map((p) => ({
    name: p.display_name, username: p.username, avatar: initials(p.display_name), avatarUrl: p.avatar_url,
    role: (p.skills as string[])?.slice(0, 2).join(" · ") || `@${p.username}`, gradient: gradientFor(p.id),
  }));
}

export type ProfileData = {
  id: string; username: string; displayName: string; bio: string; avatarUrl: string | null; coverUrl: string | null;
  skills: string[]; interests: string[]; followers: number; following: number; isFollowing: boolean; isBlocked: boolean;
};

export async function getProfile(username: string): Promise<ProfileData | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const viewer = await getViewer();
  const { data: p } = await supabase.from("profiles").select("*").eq("username", username.toLowerCase()).maybeSingle();
  if (!p) return null;
  const [fers, fing, rel, blk] = await Promise.all([
    supabase.from("follows").select("*", { count: "exact", head: true }).eq("followed_id", p.id),
    supabase.from("follows").select("*", { count: "exact", head: true }).eq("follower_id", p.id),
    viewer ? supabase.from("follows").select("follower_id").eq("follower_id", viewer.id).eq("followed_id", p.id).maybeSingle() : null,
    viewer ? supabase.from("blocks").select("blocker_id").eq("blocker_id", viewer.id).eq("blocked_id", p.id).maybeSingle() : null,
  ]);
  return {
    id: p.id, username: p.username, displayName: p.display_name, bio: p.bio, avatarUrl: p.avatar_url, coverUrl: p.cover_url,
    skills: p.skills, interests: p.interests, followers: fers.count ?? 0, following: fing.count ?? 0,
    isFollowing: Boolean(rel?.data), isBlocked: Boolean(blk?.data),
  };
}

// Défi de la semaine : en mode réel, on compte les vraies participations et les jours jusqu'à dimanche.
export async function getChallenge() {
  if (!isSupabaseConfigured) return weeklyChallenge;
  const supabase = await createClient();
  const { count } = await supabase.from("posts").select("id", { count: "exact", head: true }).eq("is_challenge_entry", true);
  return { ...weeklyChallenge, count: count ?? 0, daysLeft: 7 - ((new Date().getUTCDay() + 6) % 7) };
}
