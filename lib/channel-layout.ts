import type { ChannelRecord } from "./types/channel";

export type SidebarChannel = {
  id: string;
  name: string;
  type: string;
  visibility?: "public" | "private";
  locked?: boolean;
  unread?: boolean;
  active?: boolean;
  mentions?: number;
};

export type SidebarCategory = {
  id: string;
  name: string;
  channels: SidebarChannel[];
};

/** Agrupa registros Redis/API no formato da sidebar. */
export function recordsToCategories(records: ChannelRecord[]): SidebarCategory[] {
  const sorted = [...records].sort((a, b) => a.order - b.order);
  const map = new Map<string, SidebarCategory>();

  for (const r of sorted) {
    if (!map.has(r.categoryId)) {
      map.set(r.categoryId, {
        id: r.categoryId,
        name: r.categoryName,
        channels: [],
      });
    }
    const ch: SidebarChannel = {
      id: r.id,
      name: r.name,
      type: r.type,
      visibility: r.visibility,
      locked: r.locked,
      unread: r.unread,
      mentions: r.mentions,
    };
    map.get(r.categoryId)!.channels.push(ch);
  }

  return Array.from(map.values());
}
