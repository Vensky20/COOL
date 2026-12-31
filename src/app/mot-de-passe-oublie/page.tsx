import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { RightPanel } from "@/components/RightPanel";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function Page() {
  return (
    <>
      <main id="contenu" className="main-content">
        <section className="card auth-card">
          <h1>Mot de passe oublié</h1>
          <p>Entre ton adresse e-mail : tu recevras un lien pour choisir un nouveau mot de passe.</p>
          <ActionForm action={requestPasswordReset} submitLabel="Envoyer le lien">
            <div className="form-group"><label htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
          </ActionForm>
          <p className="auth-alt"><Link href="/connexion">Retour à la connexion</Link></p>
        </section>
      </main>
      <RightPanel />
    </>
  );
}
