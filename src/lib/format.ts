export function timeAgo(iso: string): string {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "À l’instant";
  const m = Math.floor(s / 60);
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `Il y a ${d} j`;
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
}

const gradients = [
  "linear-gradient(135deg, #18181b, #92400e)",
  "linear-gradient(135deg, #0f172a, #0369a1)",
  "linear-gradient(135deg, #2e1065, #7029e8)",
  "linear-gradient(135deg, #064e3b, #0e7490)",
  "linear-gradient(135deg, #4c0519, #be185d)",
];
export function gradientFor(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return gradients[h % gradients.length]!;
}
