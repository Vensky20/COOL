import Image from "next/image";
import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { signOut } from "@/app/actions/auth";
import { Avatar } from "./Avatar";
import { SidebarLinks } from "./NavLinks";

export async function Sidebar() {
  const viewer = await getViewer();
  return (
    <aside className="sidebar">
      <div>
        <Link href="/" className="brand" aria-label="COOL — retour à l’accueil">
          <Image src="/brand/cool-logo-light.png" alt="COOL" width={500} height={191} priority />
        </Link>
        <SidebarLinks />
      </div>
      {viewer ? (
        <div className="sidebar-cta">
          <Link href={`/profil/${viewer.username}`} className="me-card">
            <Avatar name={viewer.displayName} url={viewer.avatarUrl} />
            <span><strong>{viewer.displayName}</strong><small>@{viewer.username}</small></span>
          </Link>
          <Link href="/parametres" className="btn-secondary">Paramètres du profil</Link>
          <form action={signOut}><button className="btn-secondary" style={{ width: "100%" }}>Se déconnecter</button></form>
        </div>
      ) : (
        <div className="sidebar-cta">
          <Link href="/inscription" className="btn-primary">Créer un compte</Link>
          <Link href="/connexion" className="btn-secondary">Se connecter</Link>
        </div>
      )}
    </aside>
  );
}
