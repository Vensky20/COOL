"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { postCategories } from "@/lib/mock-data";
import { checkImage, str } from "@/lib/validation";
import { isUuid } from "@/lib/data";
import type { FormState } from "@/lib/form-state";

const refresh = () => revalidatePath("/", "layout");

export async function createPost(_prev: FormState, fd: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const title = str(fd, "title");
  const body = str(fd, "body");
  const category = str(fd, "category");
  if (title.length < 1 || title.length > 120) return { error: "Le titre est obligatoire (120 caractères maximum)." };
  if (body.length > 2000) return { error: "Le texte est limité à 2000 caractères." };
  if (!(postCategories as readonly string[]).includes(category)) return { error: "Catégorie invalide." };

  const image = await checkImage(fd.get("image"));
  if (image && !image.ok) return { error: image.error };

  const supabase = await createClient();
  const { data: post, error } = await supabase.from("posts").insert({
    author_id: viewer.id, title, body, category,
    is_collab_open: fd.get("collab") === "on", is_challenge_entry: fd.get("challenge") === "on",
  }).select("id").single();
  if (error || !post) return { error: "Impossible de publier pour le moment. Réessaie." };

  if (image && image.ok) {
    const path = `${viewer.id}/${post.id}.${image.ext}`;
    const up = await supabase.storage.from("post-media").upload(path, image.bytes, { contentType: image.type });
    if (up.error) {
      await supabase.from("posts").delete().eq("id", post.id);
      return { error: "L’envoi de l’image a échoué. Ta publication n’a pas été créée, réessaie." };
    }
    const url = supabase.storage.from("post-media").getPublicUrl(path).data.publicUrl;
    const media = await supabase.from("post_media").insert({ post_id: post.id, kind: "image", path, url });
    if (media.error) {
      await supabase.storage.from("post-media").remove([path]);
      await supabase.from("posts").delete().eq("id", post.id);
      return { error: "L’envoi de l’image a échoué. Ta publication n’a pas été créée, réessaie." };
    }
  }
  refresh();
  return { message: "Publication ajoutée !" };
}

export async function updatePost(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireViewer();
  const id = str(fd, "postId");
  const title = str(fd, "title");
  const body = str(fd, "body");
  if (!isUuid(id)) return { error: "Publication introuvable." };
  if (title.length < 1 || title.length > 120) return { error: "Le titre est obligatoire (120 caractères maximum)." };
  if (body.length > 2000) return { error: "Le texte est limité à 2000 caractères." };
  const supabase = await createClient();
  // La règle RLS garantit que seul l'auteur peut modifier ; on vérifie aussi qu'une ligne a bien été modifiée.
  const { data, error } = await supabase.from("posts").update({ title, body }).eq("id", id).select("id");
  if (error || !data?.length) return { error: "Modification impossible." };
  refresh();
  return { message: "Publication modifiée." };
}

export async function deletePost(fd: FormData) {
  await requireViewer();
  const id = str(fd, "postId");
  if (!isUuid(id)) return;
  const supabase = await createClient();
  const { data: media } = await supabase.from("post_media").select("path").eq("post_id", id);
  const { data } = await supabase.from("posts").delete().eq("id", id).select("id");
  if (data?.length && media?.length) await supabase.storage.from("post-media").remove(media.map((m) => m.path));
  refresh();
  redirect("/");
}

export async function toggleLike(fd: FormData) {
  const viewer = await requireViewer();
  const postId = str(fd, "postId");
  if (!isUuid(postId)) return;
  const supabase = await createClient();
  const { data: existing } = await supabase.from("reactions").select("post_id").eq("post_id", postId).eq("user_id", viewer.id).maybeSingle();
  if (existing) await supabase.from("reactions").delete().eq("post_id", postId).eq("user_id", viewer.id);
  else await supabase.from("reactions").insert({ post_id: postId, user_id: viewer.id });
  refresh();
}

export async function addComment(_prev: FormState, fd: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const postId = str(fd, "postId");
  const body = str(fd, "body");
  if (!isUuid(postId)) return { error: "Publication introuvable." };
  if (body.length < 1 || body.length > 500) return { error: "Le commentaire doit faire entre 1 et 500 caractères." };
  const supabase = await createClient();
  const { error } = await supabase.from("comments").insert({ post_id: postId, author_id: viewer.id, body });
  if (error) return { error: "Impossible d’ajouter le commentaire." };
  refresh();
  return { message: "Commentaire ajouté." };
}

export async function deleteComment(fd: FormData) {
  await requireViewer();
  const id = str(fd, "commentId");
  if (!isUuid(id)) return;
  const supabase = await createClient();
  await supabase.from("comments").delete().eq("id", id);
  refresh();
}

const REASONS = ["spam", "harcelement", "contenu_inapproprie", "arnaque", "autre"];

export async function reportPost(fd: FormData) {
  const viewer = await requireViewer();
  const postId = str(fd, "postId");
  const reason = str(fd, "reason");
  if (!isUuid(postId) || !REASONS.includes(reason)) return;
  const supabase = await createClient();
  await supabase.from("reports").insert({ reporter_id: viewer.id, post_id: postId, reason });
  redirect("/?signale=1");
}
