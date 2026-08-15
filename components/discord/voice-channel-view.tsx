"use client";

import { Hash, Loader2, Mic, PhoneOff, RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChatStore } from "@/lib/store/chat-store";
import { useVoiceStore } from "@/lib/store/voice-store";
import { voiceRoomName } from "@/lib/voice-room";
import { cn } from "@/lib/utils";

const VOICE_LABELS: Record<string, string> = {
  lounge: "Lounge",
  gaming: "Gaming",
  study: "Estudos",
};

export function VoiceChannelView({ serverId, channelId }: { serverId: string; channelId: string }) {
  const nickname = useChatStore((s) => s.nickname) ?? "anonymous";
  const connectionStatus = useVoiceStore((s) => s.connectionStatus);
  const connectionError = useVoiceStore((s) => s.connectionError);
  const participantsByRoom = useVoiceStore((s) => s.participantsByRoom);
  const leaveVoiceChat = useVoiceStore((s) => s.leaveVoiceChat);
  const bumpVoiceReconnect = useVoiceStore((s) => s.bumpVoiceReconnect);

  const roomName = voiceRoomName(serverId, channelId);
  const title = VOICE_LABELS[channelId] ?? channelId;
  const participants = participantsByRoom[roomName] ?? [];

  return (
    <div className="flex flex-1 flex-col bg-background">
      <div className="border-b border-border/50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
            <Hash className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            <p className="text-sm text-muted-foreground">Canal de voz · {roomName}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {connectionStatus === "connecting" && (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Conectando ao LiveKit…
            </span>
          )}
          {connectionStatus === "connected" && (
            <span className="flex items-center gap-2 text-sm text-emerald-500">
              <Mic className="h-4 w-4" />
              Conectado como {nickname}
            </span>
          )}
          {connectionStatus === "error" && (
            <span className="text-sm text-destructive">Erro: {connectionError}</span>
          )}
          {connectionStatus === "idle" && (
            <span className="text-sm text-muted-foreground">Desconectado desta sala.</span>
          )}

          {connectionStatus !== "connecting" && connectionStatus !== "connected" && (
            <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => bumpVoiceReconnect()}>
              <RefreshCw className="h-4 w-4" />
              {connectionStatus === "error" ? "Tentar novamente" : "Entrar na chamada"}
            </Button>
          )}

          {connectionStatus === "connected" && (
            <Button size="sm" variant="destructive" className="gap-1.5" onClick={() => leaveVoiceChat()}>
              <PhoneOff className="h-4 w-4" />
              Sair da chamada
            </Button>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            Na sala ({participants.length})
          </div>
          <div className="flex flex-col gap-2">
            {participants.length === 0 && (
              <p className="text-sm text-muted-foreground">Ninguém na sala (ou ainda a carregar).</p>
            )}
            {participants.map((p) => (
              <div
                key={p.identity}
                className={cn(
                  "flex items-center gap-3 rounded-xl border border-border/40 bg-card/50 px-3 py-2",
                  p.isLocal && "ring-1 ring-primary/40",
                )}
              >
                <Avatar className="h-9 w-9">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(p.identity)}`} />
                  <AvatarFallback>{p.displayName[0]?.toUpperCase() ?? "?"}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-foreground">
                    {p.displayName}
                    {p.isLocal && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">(você)</span>
                    )}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">{p.identity}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
