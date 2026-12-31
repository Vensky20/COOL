import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signUp } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { RightPanel } from "@/components/RightPanel";
import { getViewer } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function InscriptionPage() {
  if (await getViewer()) redirect("/");
  return (
    <>
      <main id="contenu" className="main-content">
        <section className="card auth-card">
          <h1>Créer un compte</h1>
          <p>Rejoins la communauté COOL.</p>
          {!isSupabaseConfigured && <div className="notice" role="status">Mode démo : les comptes ne sont pas encore activés sur ce site.</div>}
          <ActionForm action={signUp} submitLabel="Créer mon compte">
            <div className="form-group"><label htmlFor="name">Nom affiché</label><input id="name" name="name" type="text" maxLength={50} autoComplete="name" required /></div>
            <div className="form-group">
              <label htmlFor="username">Pseudo (3-20 caractères : a-z, 0-9, _)</label>
              <input id="username" name="username" type="text" minLength={3} maxLength={20} pattern="[a-z0-9_]{3,20}" autoComplete="username" autoCapitalize="none" required />
            </div>
            <div className="form-group"><label htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
            <div className="form-group"><label htmlFor="password">Mot de passe (8 caractères minimum)</label><input id="password" name="password" type="password" minLength={8} maxLength={72} autoComplete="new-password" required /></div>
          </ActionForm>
          <p className="auth-alt">En créant un compte, tu acceptes de respecter les autres membres de la communauté.</p>
          <p className="auth-alt">Déjà inscrit ? <Link href="/connexion">Se connecter</Link></p>
        </section>
      </main>
      <RightPanel />
    </>
  );
}
