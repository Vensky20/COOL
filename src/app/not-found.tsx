import Link from "next/link";
export default function NotFound() {
  return (
    <main id="contenu" className="main-content">
      <div className="card empty">
        <h1 style={{ fontSize: "1.5rem" }}>Page introuvable</h1>
        <p>Le lien est peut-être incorrect ou la page a été déplacée.</p>
        <Link href="/" className="btn-primary">Retour à l’accueil</Link>
      </div>
    </main>
  );
}
