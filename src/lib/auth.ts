import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";

export type Viewer = { id: string; email: string; username: string; displayName: string; avatarUrl: string | null };

// Renvoie la personne connectée (ou null). "cache" évite de refaire la requête plusieurs fois par page.
export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: p } = await supabase.from("profiles").select("username, display_name, avatar_url").eq("id", user.id).maybeSingle();
  if (!p) return null;
  return { id: user.id, email: user.email ?? "", username: p.username, displayName: p.display_name, avatarUrl: p.avatar_url };
});

export async function requireViewer(): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect("/connexion");
  return v;
}
