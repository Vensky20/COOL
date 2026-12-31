import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { PostCard } from "@/components/PostCard";
import { RightPanel } from "@/components/RightPanel";
import { TopBar } from "@/components/TopBar";
import { getCreators, getPosts } from "@/lib/data";
import { categories } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Découvrir" };

export default async function DecouvrirPage({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const { q = "", cat = "Tout" } = await searchParams;
  const activeCat = (categories as readonly string[]).includes(cat) ? cat : "Tout";
  const [results, people] = await Promise.all([
    getPosts({ q, category: activeCat, limit: 30 }),
    q.trim() ? getCreators(q, 6) : Promise.resolve([]),
  ]);
  const hrefFor = (c: string) =>
    `/decouvrir?${new URLSearchParams({ ...(q ? { q } : {}), ...(c !== "Tout" ? { cat: c } : {}) })}`;

  return (
    <>
      <main id="contenu" className="main-content">
        <TopBar defaultQuery={q} />
        <h1 style={{ fontSize: "1.6rem", marginBottom: 16 }}>Découvrir</h1>

        <nav className="chips" aria-label="Catégories">
          {categories.map((c) => (
            <Link key={c} href={hrefFor(c)} className="chip" aria-current={c === activeCat ? "true" : undefined}>{c}</Link>
          ))}
        </nav>

        {people.length > 0 && (
          <>
            <div className="section-head"><h2>Personnes</h2><span>{people.length}</span></div>
            <div className="card" style={{ marginBottom: 26 }}>
              {people.map((c) => (
                <div className="creator-row" key={c.username ?? c.name}>
                  <div>
                    <Avatar name={c.name} url={c.avatarUrl} />
                    <span><strong>{c.name}</strong><small>{c.role}</small></span>
                  </div>
                  <Link href={c.username ? `/profil/${c.username}` : "/connexion"} className="btn-secondary">
                    {c.username ? "Voir le profil" : "Suivre"}
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="section-head"><h2>Publications</h2><span>{results.length} résultat(s)</span></div>
        {results.length === 0 ? (
          <div className="card empty">
            <h3>Aucune création trouvée</h3>
            <p>Essaie un autre mot-clé ou une autre catégorie.</p>
            <Link href="/decouvrir" className="btn-secondary">Réinitialiser la recherche</Link>
          </div>
        ) : (
          <div className="feed-list">{results.map((p) => <PostCard key={p.id} post={p} />)}</div>
        )}
      </main>
      <RightPanel />
    </>
  );
}
