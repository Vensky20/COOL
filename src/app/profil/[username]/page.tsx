import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toggleBlock, toggleFollow } from "@/app/actions/profile";
import { Avatar } from "@/components/Avatar";
import { PostCard } from "@/components/PostCard";
import { RightPanel } from "@/components/RightPanel";
import { TopBar } from "@/components/TopBar";
import { getViewer } from "@/lib/auth";
import { getPosts, getProfile } from "@/lib/data";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;
  const p = await getProfile(username);
  if (!p) notFound();
  const viewer = await getViewer();
  const mine = viewer?.id === p.id;
  const posts = await getPosts({ authorId: p.id, limit: 30 });

  return (
    <>
      <main id="contenu" className="main-content">
        <TopBar />
        <section className="profile-head">
          {p.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="cover" src={p.coverUrl} alt="" />
          ) : (
            <div className="cover cover-empty" />
          )}
          <div className="profile-info">
            <div className="profile-avatar"><Avatar name={p.displayName} url={p.avatarUrl} size={92} /></div>
            <div className="profile-actions">
              {mine ? (
                <Link href="/parametres" className="btn-secondary">Modifier le profil</Link>
              ) : viewer ? (
                <>
                  {!p.isBlocked && (
                    <form action={toggleFollow}>
                      <input type="hidden" name="userId" value={p.id} />
                      <button className={p.isFollowing ? "btn-secondary" : "btn-primary"}>{p.isFollowing ? "Abonné ✓" : "Suivre"}</button>
                    </form>
                  )}
                  <form action={toggleBlock}>
                    <input type="hidden" name="userId" value={p.id} />
                    <button className="btn-secondary">{p.isBlocked ? "Débloquer" : "Bloquer"}</button>
                  </form>
                </>
              ) : (
                <Link href="/connexion" className="btn-primary">Suivre</Link>
              )}
            </div>
            <h1>{p.displayName}</h1>
            <p className="handle">@{p.username} · {p.followers} abonné(s) · {p.following} abonnement(s)</p>
            {p.bio && <p className="bio">{p.bio}</p>}
            {p.skills.length > 0 && (
              <div className="tag-block"><span>Compétences</span><div className="badges">{p.skills.map((s) => <span className="badge-tag" key={s}>{s}</span>)}</div></div>
            )}
            {p.interests.length > 0 && (
              <div className="tag-block"><span>Centres d’intérêt</span><div className="badges">{p.interests.map((s) => <span className="badge-tag badge-challenge" key={s}>{s}</span>)}</div></div>
            )}
          </div>
        </section>

        <div className="section-head"><h2>Publications</h2><span>{posts.length}</span></div>
        {posts.length === 0 ? (
          <div className="card empty"><h3>Aucune publication</h3><p>{mine ? "Partage ta première création depuis l’accueil." : "Cette personne n’a rien publié pour l’instant."}</p></div>
        ) : (
          <div className="feed-list">{posts.map((post) => <PostCard key={post.id} post={post} />)}</div>
        )}
      </main>
      <RightPanel />
    </>
  );
}
