import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { RightPanel } from "@/components/RightPanel";
import { TopBar } from "@/components/TopBar";
import { getViewer } from "@/lib/auth";
import { getChallenge, getPosts } from "@/lib/data";

export const metadata: Metadata = { title: "Défis COOL" };

export default async function DefisPage() {
  const entries = await getPosts({ challengeOnly: true, limit: 30 });
  const [ch, viewer] = await Promise.all([getChallenge(), getViewer()]);
  const pct = Math.min(100, Math.round((ch.count / ch.target) * 100));
  return (
    <>
      <main id="contenu" className="main-content">
        <TopBar />
        <h1 style={{ fontSize: "1.6rem", marginBottom: 16 }}>Défis COOL</h1>
        <section className="card challenge-card" style={{ marginBottom: 26 }}>
          <div className="widget-head">
            <h2 style={{ fontSize: "1.25rem" }}>« {ch.title} »</h2>
            <span className="badge-tag badge-challenge">Il reste {ch.daysLeft} jours</span>
          </div>
          <p style={{ marginBottom: 6 }}>{ch.brief}</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Ouvert à tous : photographes, écrivains, artistes, développeurs, étudiants et passionnés.
          </p>
          <div className="progress-meta"><span>Participations</span><strong>{ch.count}/{ch.target} ({pct} %)</strong></div>
          <div className="progress-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Participations au défi">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <Link href={viewer ? "/?defi=1" : "/connexion"} className="btn-primary">Participer au défi</Link>
        </section>
        <div className="section-head"><h2>Participations</h2><span>{entries.length}</span></div>
        <div className="feed-list">{entries.map((p) => <PostCard key={p.id} post={p} />)}</div>
      </main>
      <RightPanel />
    </>
  );
}
