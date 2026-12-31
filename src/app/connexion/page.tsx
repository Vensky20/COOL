import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { RightPanel } from "@/components/RightPanel";
import { getViewer } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Se connecter" };

export default async function ConnexionPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  if (await getViewer()) redirect("/");
  return (
    <>
      <main id="contenu" className="main-content">
        <section className="card auth-card">
          <h1>Se connecter</h1>
          <p>Content de te revoir sur COOL.</p>
          {!isSupabaseConfigured && <div className="notice" role="status">Mode démo : les comptes ne sont pas encore activés sur ce site.</div>}
          {erreur === "lien" && <div className="form-error" role="alert">Ce lien est invalide ou a expiré. Recommence la démarche.</div>}
          <ActionForm action={signIn} submitLabel="Se connecter">
            <div className="form-group"><label htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
            <div className="form-group"><label htmlFor="password">Mot de passe</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
          </ActionForm>
          <p className="auth-alt"><Link href="/mot-de-passe-oublie">Mot de passe oublié ?</Link></p>
          <p className="auth-alt">Pas encore de compte ? <Link href="/inscription">Créer un compte</Link></p>
        </section>
      </main>
      <RightPanel />
    </>
  );
}
