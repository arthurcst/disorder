import type { ChatMessage, ChatStore } from "./chat-store.types";

const EMPTY_HISTORY: ChatMessage[] = [];

export const selectNickname = (s: ChatStore) => s.nickname;
export const selectActiveChannelId = (s: ChatStore) => s.activeChannelId;
export const selectSocketStatus = (s: ChatStore) => s.socketStatus;

export const selectRoomHistory =
  (roomName: string) =>
  (s: ChatStore): ChatMessage[] =>
    s.historyByRoom[roomName] ?? EMPTY_HISTORY;

// Selector estável: evita retornar `[]` literal quando não há histórico.
export const selectActiveRoomHistory = (s: ChatStore): ChatMessage[] => {
  const roomName = s.activeChannelId;
  if (!roomName) return EMPTY_HISTORY;
  return s.historyByRoom[roomName] ?? EMPTY_HISTORY;
};

export const selectSetSocketStatus = (s: ChatStore) => s.setSocketStatus;
export const selectUpsertHistory = (s: ChatStore) => s.upsertHistory;
export const selectAppendMessage = (s: ChatStore) => s.appendMessage;

