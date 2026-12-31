import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { PostComposer } from "@/components/PostComposer";
import { RightPanel } from "@/components/RightPanel";
import { TopBar } from "@/components/TopBar";
import { getViewer } from "@/lib/auth";
import { getPosts } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ signale?: string; defi?: string; collab?: string }> }) {
  const { signale, defi, collab } = await searchParams;
  const viewer = await getViewer();
  const recent = await getPosts({ limit: 10 });
  const popular = [...recent].filter((p) => p.likes > 0).sort((a, b) => b.likes - a.likes).slice(0, 3);
  const recentIds = new Set(popular.map((p) => p.id));
  const others = isSupabaseConfigured ? recent.filter((p) => !recentIds.has(p.id)) : recent;

  return (
    <>
      <main id="contenu" className="main-content">
        <TopBar />
        {signale && <div className="notice" role="status">Merci, ton signalement a bien été envoyé. Notre équipe va l’examiner.</div>}

        {viewer ? (
          <PostComposer key={`${defi}-${collab}`} challenge={defi === "1"} collab={collab === "1"} />
        ) : (
          <section className="hero" aria-labelledby="hero-title">
            <h1 id="hero-title">Découvre, partage, crée et connecte-toi.</h1>
            <p>
              COOL réunit les créateurs, les étudiants, les entrepreneurs et les curieux. Tu peux tout parcourir sans
              compte ; crée-en un pour publier et collaborer.
            </p>
            <div className="hero-actions">
              <Link href="/inscription" className="btn-primary">Créer un compte</Link>
              <Link href="/decouvrir" className="btn-secondary">Explorer COOL</Link>
            </div>
          </section>
        )}

        {isSupabaseConfigured && popular.length > 0 && (
          <>
            <div className="section-head"><h2>Contenus populaires</h2></div>
            <div className="feed-list">{popular.map((p) => <PostCard key={`pop-${p.id}`} post={p} />)}</div>
          </>
        )}

        {(others.length > 0 || popular.length === 0 || !isSupabaseConfigured) && (
          <>
        <div className="section-head">
          <h2>Publications récentes</h2>
          <Link href="/decouvrir">Tout voir</Link>
        </div>
        {others.length === 0 ? (
          <div className="card empty">
            <h3>Rien à voir pour l’instant</h3>
            <p>Sois la première personne à publier sur COOL !</p>
            {!viewer && <Link href="/inscription" className="btn-primary">Créer un compte</Link>}
          </div>
        ) : (
          <div className="feed-list">{others.map((p) => <PostCard key={p.id} post={p} />)}</div>
        )}
          </>
        )}
      </main>
      <RightPanel />
    </>
  );
}
