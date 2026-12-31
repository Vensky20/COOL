import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";

// Formulaire GET classique : la recherche envoie vers /decouvrir?q=... (aucun JavaScript nécessaire).
export async function TopBar({ defaultQuery = "" }: { defaultQuery?: string }) {
  const viewer = await getViewer();
  return (
    <div className="top-bar">
      <form className="search-box" action="/decouvrir" role="search">
        <Icon name="search" />
        <label htmlFor="q" style={{ position: "absolute", left: -9999 }}>Rechercher sur COOL</label>
        <input id="q" name="q" type="search" defaultValue={defaultQuery} placeholder="Rechercher un projet, un créateur, une compétence…" />
      </form>
      <div className="top-auth">
        {viewer ? (
          <Link href="/parametres" aria-label="Mon profil et paramètres"><Avatar name={viewer.displayName} url={viewer.avatarUrl} size={40} /></Link>
        ) : (
          <Link href="/connexion" className="btn-secondary">Connexion</Link>
        )}
      </div>
    </div>
  );
}
