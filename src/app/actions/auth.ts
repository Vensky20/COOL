"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { EMAIL_RE, USERNAME_RE, str } from "@/lib/validation";
import type { FormState } from "@/lib/form-state";

const NOT_CONFIGURED: FormState = { error: "Les comptes ne sont pas encore activés sur ce site (Supabase non configuré)." };

async function siteOrigin() {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

function friendly(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("database error saving")) return "Ce pseudo est déjà pris.";
  if (m.includes("rate limit")) return "Trop de tentatives. Patiente quelques minutes avant de réessayer.";
  if (m.includes("invalid login")) return "E-mail ou mot de passe incorrect.";
  if (m.includes("not confirmed")) return "Confirme d’abord ton adresse e-mail (vérifie ta boîte de réception).";
  if (m.includes("already registered")) return "Un compte existe déjà avec cet e-mail.";
  if (m.includes("password")) return "Mot de passe refusé : utilise au moins 8 caractères.";
  return "Une erreur est survenue. Réessaie dans un instant.";
}

export async function signUp(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const username = str(fd, "username").toLowerCase();
  const displayName = str(fd, "name").slice(0, 50) || username;

  if (!EMAIL_RE.test(email)) return { error: "Adresse e-mail invalide." };
  if (!USERNAME_RE.test(username)) return { error: "Pseudo : 3 à 20 caractères, lettres minuscules, chiffres ou _ uniquement." };
  if (password.length < 8 || password.length > 72) return { error: "Le mot de passe doit contenir entre 8 et 72 caractères." };

  const supabase = await createClient();
  const { data: taken } = await supabase.from("profiles").select("id").eq("username", username).maybeSingle();
  if (taken) return { error: "Ce pseudo est déjà pris." };

  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { username, display_name: displayName }, emailRedirectTo: `${await siteOrigin()}/auth/callback` },
  });
  if (error) return { error: friendly(error.message) };
  if (data.session) redirect("/");
  return { message: "Compte créé ! Vérifie ta boîte mail et clique sur le lien pour confirmer ton adresse." };
}

export async function signIn(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!EMAIL_RE.test(email) || !password) return { error: "Renseigne ton e-mail et ton mot de passe." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: friendly(error.message) };
  redirect("/");
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

export async function requestPasswordReset(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const email = str(fd, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Adresse e-mail invalide." };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${await siteOrigin()}/auth/callback?next=/reinitialiser` });
  // Même réponse que l'e-mail existe ou non : on ne révèle pas qui a un compte.
  return { message: "Si un compte existe avec cet e-mail, un lien de réinitialisation vient d’être envoyé." };
}

export async function updatePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8 || password.length > 72) return { error: "Le mot de passe doit contenir entre 8 et 72 caractères." };
  if (password !== confirm) return { error: "Les deux mots de passe ne correspondent pas." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Lien expiré ou invalide. Recommence la demande de réinitialisation." };
  redirect("/");
}
