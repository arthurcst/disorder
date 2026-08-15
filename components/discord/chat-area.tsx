"use client"

import { useEffect, useMemo, useState } from "react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { getSocket } from "@/lib/socket"
import { useChatStore } from "@/lib/store/chat-store"
import {
  selectNickname,
  selectActiveRoomHistory,
  selectSocketStatus,
  selectSetSocketStatus,
  selectUpsertHistory,
  selectAppendMessage,
} from "@/lib/store/chat-selectors"
import { 
  Hash, 
  Bell, 
  Pin, 
  Users, 
  Search, 
  Inbox,
  HelpCircle,
  PlusCircle,
  Gift,
  Sticker,
  Smile,
  Send,
  ImageIcon,
  Moon,
  Sun
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

type Channel = { id: string; name?: string }

export function ChatArea({ channel }: { channel: Channel }) {
  const [messageInput, setMessageInput] = useState("")
  const [showMemberList, setShowMemberList] = useState(true)
  const { theme, setTheme } = useTheme()
  const nickname = useChatStore(selectNickname) ?? "anonymous"
  const socketStatus = useChatStore(selectSocketStatus)
  const setSocketStatus = useChatStore(selectSetSocketStatus)
  const upsertHistory = useChatStore(selectUpsertHistory)
  const appendMessage = useChatStore(selectAppendMessage)
  const roomName = channel.id
  const messages = useChatStore(selectActiveRoomHistory)

  const channelTitle = useMemo(() => channel.name ?? channel.id, [channel.id, channel.name])

  useEffect(() => {
    const socket = getSocket()

    setSocketStatus(socket.connected ? "connected" : "connecting")

    const handleConnect = () => {
      setSocketStatus("connected")
      socket.emit("chat:join", { roomName, userName: nickname })
    }

    const handleDisconnect = () => {
      setSocketStatus("disconnected")
    }

    const handleHistory = (payload: { roomName: string; messages: any[] }) => {
      if (!payload?.roomName || payload.roomName !== roomName) return
      if (!Array.isArray(payload.messages)) return
      upsertHistory(payload.roomName, payload.messages)
    }

    const handleNewMessage = (msg: any) => {
      if (!msg?.roomName || msg.roomName !== roomName) return
      appendMessage(msg)
    }

    socket.on("connect", handleConnect)
    socket.on("disconnect", handleDisconnect)
    socket.on("chat:history", handleHistory)
    socket.on("chat:message:new", handleNewMessage)

    if (socket.connected) {
      socket.emit("chat:join", { roomName, userName: nickname })
    } else {
      socket.connect()
    }

    return () => {
      socket.off("connect", handleConnect)
      socket.off("disconnect", handleDisconnect)
      socket.off("chat:history", handleHistory)
      socket.off("chat:message:new", handleNewMessage)
    }
  }, [appendMessage, nickname, roomName, setSocketStatus, upsertHistory])

  const sendMessage = () => {
    const content = messageInput.trim()
    if (!content) return

    const socket = getSocket()
    socket.emit("chat:message:send", { roomName, content })
    setMessageInput("")
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-1 flex-col bg-background">
        {/* Channel Header - Floating Card */}
        <div className="p-2 pb-0">
          <div className="flex items-center justify-between rounded-2xl bg-card px-4 py-2.5 shadow-sm ring-1 ring-border/30">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary">
                <Hash className="h-4 w-4 text-muted-foreground" />
              </div>
              <span className="font-semibold text-foreground">{channelTitle}</span>
              <div className="mx-1 h-5 w-px bg-border/50" />
              <span className="text-sm text-muted-foreground">
                {socketStatus === "connected" ? "Conectado" : "Conectando..."}
              </span>
            </div>
            
            <div className="flex items-center gap-0.5">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                    <Bell className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Notificações</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                    <Pin className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Mensagens Fixadas</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                  >
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent>{theme === "dark" ? "Tema Claro" : "Tema Escuro"}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => setShowMemberList(!showMemberList)}
                    className={cn(
                      "rounded-xl p-2 transition-all hover:bg-secondary",
                      showMemberList ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Users className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Lista de Membros</TooltipContent>
              </Tooltip>
              
              <div className="ml-1 flex items-center gap-1.5 rounded-xl bg-secondary/80 px-3 py-1.5">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Buscar"
                  className="w-28 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                    <Inbox className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Caixa de Entrada</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Ajuda</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="flex flex-col">
            {/* Welcome Message */}
            <div className="mb-4 rounded-2xl border border-border/50 bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary">
                  <Hash className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">
                    Bem-vindo ao #{channelTitle}!
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Este é o início do canal #{channelTitle}.
                  </p>
                </div>
              </div>
            </div>

            {/* Messages — nickname acima do balão; agrupar sequências do mesmo autor */}
            {messages.map((message, index) => {
              const isCurrentUser = message.userName === nickname
              const prev = messages[index - 1]
              const isGrouped = Boolean(prev && prev.userName === message.userName)
              const showHeader = !isGrouped
              const timestamp = new Date(message.at).toLocaleTimeString()

              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex w-full",
                    isCurrentUser ? "justify-start" : "justify-end",
                    showHeader ? (index === 0 ? "mt-0" : "mt-3") : "mt-1"
                  )}
                >
                  <div
                    className={cn(
                      "flex max-w-[75%] flex-col",
                      isCurrentUser ? "items-start" : "items-end"
                    )}
                  >
                    {showHeader && (
                      <div
                        className={cn(
                          "mb-1 flex items-center gap-2 px-0.5",
                          isCurrentUser ? "flex-row" : "flex-row-reverse"
                        )}
                      >
                        <Avatar className="h-6 w-6">
                          <AvatarImage
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${message.userName}`}
                          />
                          <AvatarFallback>{message.userName?.[0] ?? "U"}</AvatarFallback>
                        </Avatar>
                        <span
                          className={cn(
                            "text-sm font-semibold",
                            isCurrentUser ? "text-primary" : "text-foreground"
                          )}
                        >
                          {message.userName}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{timestamp}</span>
                      </div>
                    )}

                    <div
                      className={cn(
                        "rounded-2xl px-4 transition-all",
                        isGrouped ? "py-2" : "py-2.5",
                        isCurrentUser
                          ? "bg-primary text-primary-foreground"
                          : "bg-card ring-1 ring-border/30"
                      )}
                    >
                      <p className="text-sm">{message.content}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Message Input - Floating Card */}
        <div className="p-2 pt-0">
          <div className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-sm ring-1 ring-border/30">
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground transition-all hover:bg-primary hover:text-primary-foreground">
                  <PlusCircle className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Anexar Arquivo</TooltipContent>
            </Tooltip>
            
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage()
              }}
              placeholder={`Conversar em #${channelTitle}`}
              className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            
            <div className="flex items-center gap-0.5">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                    <Gift className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Enviar Presente</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                    <Sticker className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Stickers</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                    <Smile className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Emoji</TooltipContent>
              </Tooltip>
              {messageInput && (
                <Button
                  size="icon"
                  className="ml-1 h-9 w-9 rounded-xl"
                  onClick={sendMessage}
                >
                  <Send className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
