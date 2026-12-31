import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addComment, deleteComment, deletePost, updatePost } from "@/app/actions/posts";
import { ActionForm } from "@/components/ActionForm";
import { PostCard } from "@/components/PostCard";
import { RightPanel } from "@/components/RightPanel";
import { TopBar } from "@/components/TopBar";
import { getViewer } from "@/lib/auth";
import { getComments, getPostById } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostById((await params).id);
  return { title: post?.title ?? "Publication" };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) notFound();
  const viewer = await getViewer();
  const comments = await getComments(post.id);

  return (
    <>
      <main id="contenu" className="main-content">
        <TopBar />
        <p style={{ marginBottom: 14 }}><Link href="/" className="back-link">← Retour</Link></p>
        <PostCard post={post} />

        {post.isMine && (
          <section className="card" style={{ marginBottom: 20 }}>
            <details>
              <summary className="summary-btn">Modifier ma publication</summary>
              <ActionForm action={updatePost} submitLabel="Enregistrer les modifications">
                <input type="hidden" name="postId" value={post.id} />
                <div className="form-group"><label htmlFor="e-title">Titre</label><input id="e-title" name="title" defaultValue={post.title} maxLength={120} required /></div>
                <div className="form-group"><label htmlFor="e-body">Description</label><textarea id="e-body" name="body" rows={4} maxLength={2000} defaultValue={post.desc} /></div>
              </ActionForm>
            </details>
            <details style={{ marginTop: 12 }}>
              <summary className="summary-btn danger">Supprimer ma publication</summary>
              <form action={deletePost}>
                <input type="hidden" name="postId" value={post.id} />
                <p style={{ margin: "10px 0", color: "var(--text-muted)" }}>Cette action est définitive. Les commentaires et l’image seront supprimés.</p>
                <button className="btn-danger">Oui, supprimer définitivement</button>
              </form>
            </details>
          </section>
        )}

        <div className="section-head"><h2>Commentaires</h2><span>{comments.length}</span></div>
        <section className="card">
          {comments.length === 0 && <p style={{ color: "var(--text-muted)" }}>Aucun commentaire pour l’instant.</p>}
          {comments.map((c) => (
            <div className="comment" key={c.id}>
              <div>
                <strong>{c.username ? <Link href={`/profil/${c.username}`}>{c.author}</Link> : c.author}</strong>
                <small> · {c.time}</small>
                <p>{c.body}</p>
              </div>
              {viewer && (viewer.id === c.authorId || post.isMine) && (
                <form action={deleteComment}>
                  <input type="hidden" name="commentId" value={c.id} />
                  <button className="action-btn" aria-label="Supprimer ce commentaire">Supprimer</button>
                </form>
              )}
            </div>
          ))}
          {viewer ? (
            <ActionForm action={addComment} submitLabel="Commenter" resetOnSuccess>
              <input type="hidden" name="postId" value={post.id} />
              <div className="form-group" style={{ marginTop: 14 }}>
                <label htmlFor="c-body">Ton commentaire</label>
                <textarea id="c-body" name="body" rows={2} maxLength={500} required />
              </div>
            </ActionForm>
          ) : (
            <p style={{ marginTop: 14 }}><Link href="/connexion" className="btn-secondary">Connecte-toi pour commenter</Link></p>
          )}
        </section>
      </main>
      <RightPanel />
    </>
  );
}
