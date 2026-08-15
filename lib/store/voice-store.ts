"use client";

import { create } from "zustand";
import type { VoiceConnectionStatus, VoiceParticipant } from "../types/voice";

type VoiceStoreState = {
  connectionStatus: VoiceConnectionStatus;
  livekitRoomName: string | null;
  voiceChannelId: string | null;
  connectionError: string | null;
  /** Participantes por sala LiveKit (chave = roomName) */
  participantsByRoom: Record<string, VoiceParticipant[]>;
  disconnectHandler: (() => void) | null;
  /** Incrementado para forçar nova tentativa de join na mesma sala. */
  reconnectNonce: number;
};

type VoiceStoreActions = {
  setParticipantsForRoom: (roomName: string, participants: VoiceParticipant[]) => void;
  setVoiceSession: (patch: Partial<Pick<VoiceStoreState, "connectionStatus" | "livekitRoomName" | "voiceChannelId" | "connectionError">>) => void;
  registerDisconnect: (fn: (() => void) | null) => void;
  /** Desconecta LiveKit e limpa sessão (botão sair / troca de canal). */
  leaveVoiceChat: () => void;
  bumpVoiceReconnect: () => void;
  resetParticipants: () => void;
};

export type VoiceStore = VoiceStoreState & VoiceStoreActions;

export const useVoiceStore = create<VoiceStore>((set, get) => ({
  connectionStatus: "idle",
  livekitRoomName: null,
  voiceChannelId: null,
  connectionError: null,
  participantsByRoom: {},
  disconnectHandler: null,
  reconnectNonce: 0,

  setParticipantsForRoom: (roomName, participants) =>
    set((s) => ({
      participantsByRoom: { ...s.participantsByRoom, [roomName]: participants },
    })),

  setVoiceSession: (patch) => set(patch),

  registerDisconnect: (fn) => set({ disconnectHandler: fn }),

  leaveVoiceChat: () => {
    get().disconnectHandler?.();
    set({
      connectionStatus: "idle",
      livekitRoomName: null,
      voiceChannelId: null,
      connectionError: null,
    });
  },

  bumpVoiceReconnect: () => set((s) => ({ reconnectNonce: s.reconnectNonce + 1 })),

  resetParticipants: () => set({ participantsByRoom: {} }),
}));
