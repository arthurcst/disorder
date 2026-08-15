"use client";

import { useEffect, useRef } from "react";
import { createLocalAudioTrack, Room, RoomEvent } from "livekit-client";
import { useChatStore } from "@/lib/store/chat-store";
import { useVoiceStore } from "@/lib/store/voice-store";
import { fetchVoiceToken } from "@/lib/voice-api";
import { voiceRoomName } from "@/lib/voice-room";
import type { VoiceParticipant } from "@/lib/types/voice";

function syncParticipants(room: Room, roomName: string, fallbackName: string) {
  const remote = [...room.remoteParticipants.values()].map((p) => ({
    identity: p.identity,
    displayName: (p.name || p.identity).trim() || p.identity,
  }));
  remote.sort((a, b) => a.displayName.localeCompare(b.displayName));
  const local: VoiceParticipant = {
    identity: room.localParticipant.identity,
    displayName: (room.localParticipant.name || fallbackName).trim() || fallbackName,
    isLocal: true,
  };
  useVoiceStore.getState().setParticipantsForRoom(roomName, [local, ...remote]);
}

export function useLiveKitVoice(params: {
  serverId: string;
  channelType: string;
  channelId: string | null;
  reconnectNonce: number;
}) {
  const { serverId, channelType, channelId, reconnectNonce } = params;
  const nickname = useChatStore((s) => s.nickname) ?? "anonymous";
  const roomRef = useRef<Room | null>(null);
  const localTrackRef = useRef<{ stop: () => void } | null>(null);

  const registerDisconnect = useVoiceStore((s) => s.registerDisconnect);

  useEffect(() => {
    const impl = () => {
      try {
        localTrackRef.current?.stop();
      } catch {
        /* ignore */
      }
      localTrackRef.current = null;
      roomRef.current?.disconnect();
      roomRef.current = null;
    };
    registerDisconnect(impl);
    return () => registerDisconnect(null);
  }, [registerDisconnect]);

  useEffect(() => {
    if (channelType !== "voice" || !channelId) {
      try {
        localTrackRef.current?.stop();
      } catch {
        /* ignore */
      }
      localTrackRef.current = null;
      roomRef.current?.disconnect();
      roomRef.current = null;
      useVoiceStore.getState().setVoiceSession({
        connectionStatus: "idle",
        livekitRoomName: null,
        voiceChannelId: null,
        connectionError: null,
      });
      return;
    }

    const roomName = voiceRoomName(serverId, channelId);
    let cancelled = false;

    const run = async () => {
      useVoiceStore.getState().setVoiceSession({
        connectionStatus: "connecting",
        livekitRoomName: roomName,
        voiceChannelId: channelId,
        connectionError: null,
      });

      try {
        const identity = `${nickname}-${crypto.randomUUID().slice(0, 8)}`;
        const payload = await fetchVoiceToken({
          identity,
          roomName,
          name: nickname,
        });
        if (cancelled) return;

        roomRef.current?.disconnect();
        roomRef.current = null;

        const room = new Room({ adaptiveStream: true, dynacast: true });
        roomRef.current = room;

        const bumpList = () => syncParticipants(room, roomName, nickname);

        room.on(RoomEvent.ParticipantConnected, bumpList);
        room.on(RoomEvent.ParticipantDisconnected, bumpList);
        room.on(RoomEvent.LocalTrackPublished, bumpList);
        room.on(RoomEvent.TrackSubscribed, bumpList);
        room.on(RoomEvent.Disconnected, () => {
          if (!cancelled) {
            useVoiceStore.getState().setVoiceSession({ connectionStatus: "idle" });
          }
        });

        await room.connect(payload.livekitUrl, payload.token);
        if (cancelled) {
          room.disconnect();
          return;
        }

        await room.startAudio().catch(() => {});

        const audioTrack = await createLocalAudioTrack();
        localTrackRef.current = audioTrack;
        await room.localParticipant.publishTrack(audioTrack);

        if (cancelled) {
          audioTrack.stop();
          room.disconnect();
          return;
        }

        useVoiceStore.getState().setVoiceSession({
          connectionStatus: "connected",
          livekitRoomName: roomName,
          voiceChannelId: channelId,
          connectionError: null,
        });
        bumpList();
      } catch (e) {
        if (!cancelled) {
          useVoiceStore.getState().setVoiceSession({
            connectionStatus: "error",
            connectionError: e instanceof Error ? e.message : String(e),
            livekitRoomName: roomName,
            voiceChannelId: channelId,
          });
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
      try {
        localTrackRef.current?.stop();
      } catch {
        /* ignore */
      }
      localTrackRef.current = null;
      roomRef.current?.disconnect();
      roomRef.current = null;
    };
  }, [channelType, channelId, serverId, nickname, reconnectNonce]);
}
