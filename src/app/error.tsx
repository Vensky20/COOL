"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="contenu" className="main-content">
      <div className="card empty">
        <h1 style={{ fontSize: "1.5rem" }}>Une erreur est survenue</h1>
        <p>Réessaie dans un instant.</p>
        <button className="btn-primary" onClick={reset}>Réessayer</button>
      </div>
    </main>
  );
}
