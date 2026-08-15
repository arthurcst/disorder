import type { VoiceParticipant, VoiceParticipantsResponse } from "./types/voice";

function apiBase() {
  return process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:3001";
}

export type VoiceTokenResponse = {
  ok: boolean;
  token: string;
  livekitUrl: string;
  roomName: string;
  identity: string;
};

export async function fetchVoiceToken(params: {
  identity: string;
  roomName: string;
  name: string;
}): Promise<VoiceTokenResponse> {
  const r = await fetch(`${apiBase()}/voice/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identity: params.identity,
      roomName: params.roomName,
      name: params.name,
    }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(t || `Token HTTP ${r.status}`);
  }
  return r.json() as Promise<VoiceTokenResponse>;
}

export async function fetchRoomParticipants(roomName: string): Promise<VoiceParticipant[]> {
  const r = await fetch(`${apiBase()}/voice/room/${encodeURIComponent(roomName)}/participants`);
  if (!r.ok) return [];
  const j = (await r.json()) as VoiceParticipantsResponse;
  if (!j.ok || !Array.isArray(j.participants)) return [];
  return j.participants.map((p) => ({
    identity: p.identity,
    displayName: p.displayName || p.identity,
  }));
}
