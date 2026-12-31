import type { Metadata } from "next";
import Link from "next/link";
import { RightPanel } from "@/components/RightPanel";
import { TopBar } from "@/components/TopBar";
import { getViewer } from "@/lib/auth";
import { opportunities } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Opportunités" };

export default async function OpportunitesPage() {
  const viewer = await getViewer();
  return (
    <>
      <main id="contenu" className="main-content">
        <TopBar />
        <h1 style={{ fontSize: "1.6rem", marginBottom: 6 }}>Opportunités</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: 20 }}>
          Emplois, stages, formations, événements et appels à projets. Chaque annonce pourra être signalée et vérifiée.
        </p>
        <div className="feed-list">
          {opportunities.map((o) => (
            <article className="post-card" key={o.id}>
              <div className="post-header">
                <span className="badge-tag badge-collab">{o.type}</span>
                {viewer ? (
                  <button className="btn-secondary" disabled>Candidature bientôt disponible</button>
                ) : (
                  <Link href="/connexion" className="btn-primary">Postuler</Link>
                )}
              </div>
              <h3 className="post-title">{o.title}</h3>
              <p className="post-desc">{o.company} — budget : <strong>{o.budget}</strong></p>
              <div className="badges">{o.skills.map((s) => <span className="badge-tag" key={s}>#{s}</span>)}</div>
            </article>
          ))}
        </div>
      </main>
      <RightPanel />
    </>
  );
}
