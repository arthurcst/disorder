import type { VoiceChannelId, VoiceServerId } from "./types/voice";

/** IDs dos canais de voz mockados (alinhado a `channel-sidebar` categorias). */
export const VOICE_CHANNEL_IDS = ["lounge", "gaming", "study"] as const;

/**
 * Nome estável da sala LiveKit por servidor + canal.
 * Ex.: `voice-1-lounge`
 */
export function voiceRoomName(serverId: VoiceServerId, channelId: VoiceChannelId): string {
  return `voice-${serverId}-${channelId}`;
}

export function voiceRoomNamesForServer(serverId: VoiceServerId): string[] {
  return VOICE_CHANNEL_IDS.map((id) => voiceRoomName(serverId, id));
}
