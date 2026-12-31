import Link from "next/link";
import { opportunities } from "@/lib/mock-data";
import { getChallenge, getCreators } from "@/lib/data";
import { Avatar } from "./Avatar";

export async function RightPanel() {
  const weeklyChallenge = await getChallenge();
  const pct = Math.min(100, Math.round((weeklyChallenge.count / weeklyChallenge.target) * 100));
  const creators = await getCreators("", 3);
  return (
    <aside className="right-panel" aria-label="Défi, opportunités et suggestions">
      <section className="widget challenge-card">
        <div className="widget-head">
          <h3>Défi de la semaine</h3>
          <span className="badge-tag badge-challenge">J-{weeklyChallenge.daysLeft}</span>
        </div>
        <p style={{ fontSize: "0.9rem" }}>
          <strong>« {weeklyChallenge.title} »</strong> — {weeklyChallenge.brief}
        </p>
        <div className="progress-meta">
          <span>Objectif de la communauté</span>
          <strong>{pct} % ({weeklyChallenge.count}/{weeklyChallenge.target})</strong>
        </div>
        <div className="progress-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progression du défi">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <Link href="/defis" className="btn-primary" style={{ width: "100%" }}>Voir le défi</Link>
      </section>

      <section className="widget">
        <div className="widget-head">
          <h3>Opportunités</h3>
          <Link href="/opportunites">Voir tout</Link>
        </div>
        {opportunities.slice(0, 2).map((o) => (
          <div className="opp-item" key={o.id}>
            <h4>{o.title}</h4>
            <div className="opp-meta"><span>{o.company}</span><strong>{o.budget}</strong></div>
          </div>
        ))}
      </section>

      {creators.length > 0 && (
        <section className="widget">
          <div className="widget-head"><h3>Créateurs à découvrir</h3></div>
          {creators.map((c) => (
            <div className="creator-row" key={c.username ?? c.name}>
              <div>
                <Avatar name={c.name} url={c.avatarUrl} />
                <span><strong>{c.name}</strong><small>{c.role}</small></span>
              </div>
              <Link href={c.username ? `/profil/${c.username}` : "/connexion"} className="btn-secondary" style={{ padding: "6px 14px", fontSize: "0.8rem" }}>
                {c.username ? "Voir" : "Suivre"}
              </Link>
            </div>
          ))}
        </section>
      )}
    </aside>
  );
}
