"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChatMessage, ChatStore } from "./chat-store.types";

function dedupeAndSort(messages: ChatMessage[]): ChatMessage[] {
  const byId = new Map<string, ChatMessage>();
  for (const m of messages) byId.set(m.id, m);

  const out = Array.from(byId.values());
  out.sort((a, b) => a.at.localeCompare(b.at));
  return out;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      nickname: null,
      activeChannelId: "general",
      socketStatus: "disconnected",
      historyByRoom: {},

      setNickname: (nickname) => set({ nickname }),
      selectChannel: (channelId) => set({ activeChannelId: channelId }),

      upsertHistory: (roomName, messages) => {
        const current = get().historyByRoom[roomName] ?? [];
        const merged = dedupeAndSort([...current, ...messages]);
        set((state) => ({
          historyByRoom: {
            ...state.historyByRoom,
            [roomName]: merged,
          },
        }));
      },

      appendMessage: (message) => {
        const roomName = message.roomName;
        const current = get().historyByRoom[roomName] ?? [];
        const next = dedupeAndSort([...current, message]);
        set((state) => ({
          historyByRoom: {
            ...state.historyByRoom,
            [roomName]: next,
          },
        }));
      },

      setSocketStatus: (status) => set({ socketStatus: status }),
    }),
    {
      name: "chat-store",
      partialize: (state) => ({
        nickname: state.nickname,
        activeChannelId: state.activeChannelId,
      }),
      version: 1,
    },
  ),
);

