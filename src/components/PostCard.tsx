import Link from "next/link";
import type { Post } from "@/lib/mock-data";
import { getViewer } from "@/lib/auth";
import { reportPost, toggleLike } from "@/app/actions/posts";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";

// React échappe automatiquement le texte ({post.title}) : plus de faille XSS comme dans le prototype.
export async function PostCard({ post }: { post: Post }) {
  const viewer = await getViewer();
  const author = (
    <>
      <Avatar name={post.author} url={post.avatarUrl} />
      <div>
        <strong>{post.author}</strong>
        <span>{post.handle} · {post.time}</span>
      </div>
    </>
  );

  return (
    <article className="post-card">
      <div className="post-header">
        {post.username ? (
          <Link href={`/profil/${post.username}`} className="post-author">{author}</Link>
        ) : (
          <div className="post-author">{author}</div>
        )}
        <div className="badges">
          {post.isChallengeEntry && <span className="badge-tag badge-challenge">Défi de la semaine</span>}
          {post.isCollabOpen && <span className="badge-tag badge-collab">Collab ouverte</span>}
          <span className="badge-tag">{post.category}</span>
        </div>
      </div>

      <h3 className="post-title"><Link href={`/p/${post.id}`}>{post.title}</Link></h3>
      {post.desc && <p className="post-desc">{post.desc}</p>}

      {post.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="post-image" src={post.image} alt={post.title} loading="lazy" />
      ) : (
        <div className="post-visual" style={{ background: post.gradient }}><span>{post.visualLabel}</span></div>
      )}

      <div className="post-footer">
        <div className="post-actions">
          {viewer ? (
            <form action={toggleLike}>
              <input type="hidden" name="postId" value={post.id} />
              <button className="action-btn" aria-pressed={post.likedByMe} aria-label={post.likedByMe ? `Retirer mon j’aime (${post.likes})` : `Aimer (${post.likes})`}>
                <Icon name="heart" /> {post.likes}
              </button>
            </form>
          ) : (
            <Link href="/connexion" className="action-btn" aria-label={`Connecte-toi pour aimer (${post.likes} réactions)`}>
              <Icon name="heart" /> {post.likes}
            </Link>
          )}
          <Link href={viewer || !post.username ? `/p/${post.id}` : "/connexion"} className="action-btn" aria-label={`Commentaires (${post.comments})`}>
            <Icon name="message" /> {post.comments}
          </Link>
        </div>
        {post.isCollabOpen && <Link href={post.username ? `/profil/${post.username}` : "/connexion"} className="collab-cta">Proposer une collab</Link>}
      </div>

      {viewer && !post.isMine && post.username && (
        <details className="report">
          <summary>Signaler cette publication</summary>
          <form action={reportPost}>
            <input type="hidden" name="postId" value={post.id} />
            <label htmlFor={`reason-${post.id}`} className="sr-only" style={{ position: "absolute", left: -9999 }}>Motif</label>
            <select id={`reason-${post.id}`} name="reason" defaultValue="contenu_inapproprie">
              <option value="contenu_inapproprie">Contenu inapproprié</option>
              <option value="spam">Spam</option>
              <option value="harcelement">Harcèlement</option>
              <option value="arnaque">Arnaque</option>
              <option value="autre">Autre</option>
            </select>
            <button className="btn-secondary" type="submit">Envoyer le signalement</button>
          </form>
        </details>
      )}
    </article>
  );
}
