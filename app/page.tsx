"use client"

import { useState } from "react"
import { ServerBar } from "@/components/discord/server-bar"
import { ChannelSidebar } from "@/components/discord/channel-sidebar"
import { ChatArea } from "@/components/discord/chat-area"
import { MemberList } from "@/components/discord/member-list"
import { VoiceChannelView } from "@/components/discord/voice-channel-view"
import { RepositoryChat } from "@/components/discord/repository-chat"
import { DocumentationChat } from "@/components/discord/documentation-chat"
import { PostsChat } from "@/components/discord/posts-chat"
import { ScrumChat } from "@/components/discord/scrum-chat"
import { KanbanChat } from "@/components/discord/kanban-chat"
import { useLiveKitVoice } from "@/lib/hooks/use-livekit-voice"
import { useVoiceParticipantsPoll } from "@/lib/hooks/use-voice-participants-poll"
import { useChatStore } from "@/lib/store/chat-store"
import { useVoiceStore } from "@/lib/store/voice-store"
import { selectActiveChannelId } from "@/lib/store/chat-selectors"

function VoiceSessionHost({
  serverId,
  activeChannelType,
}: {
  serverId: string
  activeChannelType: string
}) {
  const activeChannelId = useChatStore(selectActiveChannelId) ?? "general"
  const reconnectNonce = useVoiceStore((s) => s.reconnectNonce)
  useVoiceParticipantsPoll(serverId)
  useLiveKitVoice({
    serverId,
    channelType: activeChannelType,
    channelId: activeChannelId,
    reconnectNonce,
  })
  return null
}

const serverNames: Record<string, string> = {
  "home": "Mensagens Diretas",
  "1": "Amigos do Código",
  "2": "Gaming Brasil",
  "3": "Lo-Fi Beats",
  "4": "Design Systems",
  "5": "Chat Geral",
}

export default function AppRedesign() {
  const [isServerBarOpen, setIsServerBarOpen] = useState(false)
  const [activeServer, setActiveServer] = useState("1")
  const [activeChannelType, setActiveChannelType] = useState("text")
  const activeChannelId = useChatStore(selectActiveChannelId) ?? "general"
  const selectChannel = useChatStore((s) => s.selectChannel)

  const renderMainContent = () => {
    switch (activeChannelType) {
      case "repository":
        return <RepositoryChat />
      case "documentation":
        return <DocumentationChat />
      case "posts":
        return <PostsChat />
      case "scrum":
        return <ScrumChat />
      case "kanban":
        return <KanbanChat />
      case "voice":
        return <VoiceChannelView serverId={activeServer} channelId={activeChannelId} />
      default:
        return <ChatArea channel={{ id: activeChannelId, name: activeChannelId }} />
    }
  }

  const showMemberList = ["text", "voice", "scrum", "kanban"].includes(activeChannelType)

  return (
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-background p-2">
      {/* Main Container with rounded corners */}
      <div className="flex h-full w-full overflow-hidden rounded-2xl bg-card ring-1 ring-border/30 shadow-2xl">
        <VoiceSessionHost serverId={activeServer} activeChannelType={activeChannelType} />
        {/* Server Bar Overlay */}
        <ServerBar 
          isOpen={isServerBarOpen}
          onClose={() => setIsServerBarOpen(false)}
          activeServer={activeServer}
          onServerChange={setActiveServer}
        />

        {/* Channel Sidebar */}
        <ChannelSidebar 
          onOpenServers={() => setIsServerBarOpen(true)}
          serverName={serverNames[activeServer]}
          serverId={activeServer}
          onChannelTypeChange={setActiveChannelType}
          onChannelSelect={(channel) => {
            selectChannel(channel.id)
          }}
        />

        {/* Main Content Area */}
        {renderMainContent()}

        {/* Member List with Calendar - only show for text/voice channels */}
        {showMemberList && <MemberList />}
      </div>
    </div>
  )
}
