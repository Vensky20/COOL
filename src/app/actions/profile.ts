"use server";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { checkImage, splitList, str } from "@/lib/validation";
import { isUuid } from "@/lib/data";
import type { FormState } from "@/lib/form-state";

async function uploadImage(bucket: "avatars" | "covers", userId: string, file: FormDataEntryValue | null): Promise<{ url?: string; error?: string }> {
  const img = await checkImage(file);
  if (!img) return {};
  if (!img.ok) return { error: img.error };
  if (bucket === "avatars" && img.bytes.length > 2 * 1024 * 1024) return { error: "L’image dépasse 2 Mo." };
  const supabase = await createClient();
  const path = `${userId}/${bucket}-${Date.now()}.${img.ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, img.bytes, { contentType: img.type });
  if (error) return { error: "L’envoi de l’image a échoué. Réessaie." };
  return { url: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl };
}

export async function updateProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const displayName = str(fd, "name");
  const bio = str(fd, "bio");
  if (displayName.length < 1 || displayName.length > 50) return { error: "Le nom doit faire entre 1 et 50 caractères." };
  if (bio.length > 300) return { error: "La biographie est limitée à 300 caractères." };

  const avatar = await uploadImage("avatars", viewer.id, fd.get("avatar"));
  if (avatar.error) return { error: `Photo de profil : ${avatar.error}` };
  const cover = await uploadImage("covers", viewer.id, fd.get("cover"));
  if (cover.error) return { error: `Photo de couverture : ${cover.error}` };

  const update: Record<string, unknown> = {
    display_name: displayName, bio, skills: splitList(str(fd, "skills")), interests: splitList(str(fd, "interests")),
  };
  if (avatar.url) update.avatar_url = avatar.url;
  if (cover.url) update.cover_url = cover.url;

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(update).eq("id", viewer.id);
  if (error) return { error: "Impossible d’enregistrer le profil." };
  revalidatePath("/", "layout");
  return { message: "Profil enregistré." };
}

export async function toggleFollow(fd: FormData) {
  const viewer = await requireViewer();
  const target = str(fd, "userId");
  if (!isUuid(target) || target === viewer.id) return;
  const supabase = await createClient();
  const { data } = await supabase.from("follows").select("follower_id").eq("follower_id", viewer.id).eq("followed_id", target).maybeSingle();
  if (data) await supabase.from("follows").delete().eq("follower_id", viewer.id).eq("followed_id", target);
  else await supabase.from("follows").insert({ follower_id: viewer.id, followed_id: target });
  revalidatePath("/", "layout");
}

export async function toggleBlock(fd: FormData) {
  const viewer = await requireViewer();
  const target = str(fd, "userId");
  if (!isUuid(target) || target === viewer.id) return;
  const supabase = await createClient();
  const { data } = await supabase.from("blocks").select("blocker_id").eq("blocker_id", viewer.id).eq("blocked_id", target).maybeSingle();
  if (data) await supabase.from("blocks").delete().eq("blocker_id", viewer.id).eq("blocked_id", target);
  else {
    await supabase.from("blocks").insert({ blocker_id: viewer.id, blocked_id: target });
    await supabase.from("follows").delete().eq("follower_id", viewer.id).eq("followed_id", target);
  }
  revalidatePath("/", "layout");
}
