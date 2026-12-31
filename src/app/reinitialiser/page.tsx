import type { Metadata } from "next";
import Link from "next/link";
import { updatePassword } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { RightPanel } from "@/components/RightPanel";
import { getViewer } from "@/lib/auth";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default async function Page() {
  const viewer = await getViewer();
  return (
    <>
      <main id="contenu" className="main-content">
        <section className="card auth-card">
          <h1>Nouveau mot de passe</h1>
          {viewer ? (
            <ActionForm action={updatePassword} submitLabel="Enregistrer le mot de passe">
              <div className="form-group"><label htmlFor="password">Nouveau mot de passe (8 caractères minimum)</label><input id="password" name="password" type="password" minLength={8} maxLength={72} autoComplete="new-password" required /></div>
              <div className="form-group"><label htmlFor="confirm">Confirmer le mot de passe</label><input id="confirm" name="confirm" type="password" minLength={8} maxLength={72} autoComplete="new-password" required /></div>
            </ActionForm>
          ) : (
            <>
              <p>Ce lien a expiré ou n’est plus valide.</p>
              <Link href="/mot-de-passe-oublie" className="btn-primary">Demander un nouveau lien</Link>
            </>
          )}
        </section>
      </main>
      <RightPanel />
    </>
  );
}
