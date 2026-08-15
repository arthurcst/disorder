/** Gera id estável para URL/roomName a partir do nome exibido. */
export function slugifyChannelId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "canal";

  const ascii = trimmed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return ascii || "canal";
}
