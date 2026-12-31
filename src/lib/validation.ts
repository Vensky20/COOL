// Validation des données et des fichiers envoyés par les utilisateurs (jamais faire confiance au navigateur).
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 Mo

export function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export function splitList(raw: string, max = 15): string[] {
  const items = raw.split(",").map((s) => s.trim()).filter(Boolean).map((s) => s.slice(0, 30));
  return [...new Set(items)].slice(0, max);
}

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ImageCheck = { ok: true; bytes: Buffer; type: string; ext: string } | { ok: false; error: string };

// Vérifie la taille ET le contenu réel du fichier (octets magiques), pas seulement son nom ou son type déclaré.
export async function checkImage(value: FormDataEntryValue | null): Promise<ImageCheck | null> {
  if (!(value instanceof File) || value.size === 0) return null; // aucun fichier choisi
  if (value.size > MAX_IMAGE_BYTES) return { ok: false, error: "L’image dépasse 5 Mo." };
  const bytes = Buffer.from(await value.arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  if (isJpeg) return { ok: true, bytes, type: "image/jpeg", ext: "jpg" };
  if (isPng) return { ok: true, bytes, type: "image/png", ext: "png" };
  if (isWebp) return { ok: true, bytes, type: "image/webp", ext: "webp" };
  return { ok: false, error: "Format non accepté. Utilise une image JPG, PNG ou WebP." };
}
