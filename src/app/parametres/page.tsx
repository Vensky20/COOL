import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { updateProfile } from "@/app/actions/profile";
import { ActionForm } from "@/components/ActionForm";
import { Avatar } from "@/components/Avatar";
import { RightPanel } from "@/components/RightPanel";
import { requireViewer } from "@/lib/auth";
import { getProfile } from "@/lib/data";

export const metadata: Metadata = { title: "Paramètres du profil" };

export default async function ParametresPage() {
  const viewer = await requireViewer();
  const p = await getProfile(viewer.username);
  if (!p) notFound();
  return (
    <>
      <main id="contenu" className="main-content">
        <h1 style={{ fontSize: "1.6rem", marginBottom: 16 }}>Paramètres du profil</h1>
        <section className="card" style={{ maxWidth: 640 }}>
          <div className="composer-head">
            <Avatar name={p.displayName} url={p.avatarUrl} size={56} />
            <div>
              <strong>{p.displayName}</strong><br />
              <small style={{ color: "var(--text-muted)" }}>@{p.username} · {viewer.email}</small>
            </div>
          </div>
          <ActionForm action={updateProfile} submitLabel="Enregistrer le profil">
            <div className="form-group"><label htmlFor="name">Nom affiché</label><input id="name" name="name" defaultValue={p.displayName} maxLength={50} required /></div>
            <div className="form-group"><label htmlFor="bio">Biographie (300 caractères max)</label><textarea id="bio" name="bio" rows={4} maxLength={300} defaultValue={p.bio} /></div>
            <div className="form-group"><label htmlFor="skills">Compétences (séparées par des virgules)</label><input id="skills" name="skills" defaultValue={p.skills.join(", ")} placeholder="Figma, Python, Photographie" /></div>
            <div className="form-group"><label htmlFor="interests">Centres d’intérêt (séparés par des virgules)</label><input id="interests" name="interests" defaultValue={p.interests.join(", ")} placeholder="Musique, Design, Entrepreneuriat" /></div>
            <div className="form-row">
              <div className="form-group"><label htmlFor="avatar">Photo de profil (2 Mo max)</label><input id="avatar" name="avatar" data-max-mb="2" type="file" accept="image/jpeg,image/png,image/webp" /></div>
              <div className="form-group"><label htmlFor="cover">Photo de couverture (5 Mo max)</label><input id="cover" name="cover" data-max-mb="5" type="file" accept="image/jpeg,image/png,image/webp" /></div>
            </div>
          </ActionForm>
          <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
            <Link href={`/profil/${p.username}`} className="btn-secondary">Voir mon profil</Link>
            <form action={signOut}><button className="btn-secondary">Se déconnecter</button></form>
          </div>
        </section>
      </main>
      <RightPanel />
    </>
  );
}
