import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { RightPanel } from "@/components/RightPanel";
import { TopBar } from "@/components/TopBar";
import { getViewer } from "@/lib/auth";
import { getPosts } from "@/lib/data";

export const metadata: Metadata = { title: "Collab" };

export default async function CollabPage() {
  const viewer = await getViewer();
  const open = await getPosts({ collabOnly: true, limit: 30 });
  return (
    <>
      <main id="contenu" className="main-content">
        <TopBar />
        <h1 style={{ fontSize: "1.6rem", marginBottom: 6 }}>Collab</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: 20 }}>
          Des projets qui cherchent des partenaires : un graphiste cherche un développeur, un musicien un vidéaste…
        </p>
        <div className="section-head"><h2>Projets ouverts</h2><span>{open.length}</span></div>
        <div className="feed-list">{open.map((p) => <PostCard key={p.id} post={p} />)}</div>
        <div className="card empty">
          <h3>Tu cherches un collaborateur ?</h3>
          <p>{viewer ? "Publie ton projet et décris le profil recherché." : "Crée un compte pour publier ton projet et décrire le profil recherché."}</p>
          <Link href={viewer ? "/?collab=1" : "/inscription"} className="btn-primary">{viewer ? "Publier mon projet" : "Créer un compte"}</Link>
        </div>
      </main>
      <RightPanel />
    </>
  );
}
