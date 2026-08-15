import type { ChannelKind, ChannelRecord, ChannelVisibility } from "./types/channel";

function apiBase() {
  return process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:3001";
}

export type ChannelsListResponse = {
  ok: boolean;
  serverId: string;
  channels: ChannelRecord[];
};

export type CreateChannelResponse = {
  ok: boolean;
  channel: ChannelRecord;
  message?: string;
};

export async function fetchServerChannels(serverId: string): Promise<ChannelRecord[] | null> {
  try {
    const r = await fetch(`${apiBase()}/api/servers/${encodeURIComponent(serverId)}/channels`);
    if (!r.ok) return null;
    const j = (await r.json()) as ChannelsListResponse;
    if (!j.ok || !Array.isArray(j.channels)) return null;
    return j.channels;
  } catch {
    return null;
  }
}

export type CreateChannelPayload = {
  id: string;
  name: string;
  type: ChannelKind;
  categoryId: string;
  categoryName: string;
  visibility: ChannelVisibility;
};

export async function createServerChannel(
  serverId: string,
  payload: CreateChannelPayload,
): Promise<ChannelRecord> {
  const r = await fetch(`${apiBase()}/api/servers/${encodeURIComponent(serverId)}/channels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const j = (await r.json()) as CreateChannelResponse & { message?: string };

  if (r.status === 409) {
    throw new Error("duplicate");
  }
  if (!r.ok || !j.ok || !j.channel) {
    throw new Error(typeof j.message === "string" ? j.message : `HTTP ${r.status}`);
  }
  return j.channel;
}
