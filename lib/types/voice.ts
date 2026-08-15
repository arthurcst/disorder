/**
 * Modelos de domínio — canais de voz (LiveKit room ↔ canal Discord-like).
 * O nome da sala no LiveKit é derivado de servidor + id do canal (ver `voice-room.ts`).
 */

export type VoiceChannelId = string;

export type VoiceServerId = string;

/** Participante presente em um canal de voz (API ou cliente LiveKit). */
export type VoiceParticipant = {
  identity: string;
  displayName: string;
  /** true quando é o usuário local na sessão LiveKit atual */
  isLocal?: boolean;
};

export type VoiceConnectionStatus = "idle" | "connecting" | "connected" | "error";

/** Snapshot da sessão de voz do usuário atual. */
export type VoiceSessionState = {
  connectionStatus: VoiceConnectionStatus;
  /** Nome da sala LiveKit (`voice-{serverId}-{channelId}`) */
  livekitRoomName: string | null;
  voiceChannelId: VoiceChannelId | null;
  connectionError: string | null;
};

/** Resposta de GET /voice/room/:roomName/participants */
export type VoiceParticipantsResponse = {
  ok: boolean;
  roomName: string;
  participants: VoiceParticipant[];
};
