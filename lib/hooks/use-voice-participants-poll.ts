"use client";

import { useEffect } from "react";
import { useVoiceStore } from "@/lib/store/voice-store";
import { fetchRoomParticipants } from "@/lib/voice-api";
import { voiceRoomNamesForServer } from "@/lib/voice-room";

const INTERVAL_MS = 8000;

/** Atualiza listas de participantes por sala (RoomService), para a sidebar. */
export function useVoiceParticipantsPoll(serverId: string) {
  const setParticipantsForRoom = useVoiceStore((s) => s.setParticipantsForRoom);

  useEffect(() => {
    const rooms = voiceRoomNamesForServer(serverId);

    const tick = async () => {
      await Promise.all(
        rooms.map(async (roomName) => {
          try {
            const list = await fetchRoomParticipants(roomName);
            setParticipantsForRoom(roomName, list);
          } catch {
            /* ignore */
          }
        }),
      );
    };

    void tick();
    const id = window.setInterval(() => void tick(), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [serverId, setParticipantsForRoom]);
}
