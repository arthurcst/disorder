"use client"

import { cn } from "@/lib/utils"
import { 
  Home, 
  Plus, 
  Compass, 
  Download,
  MessageCircle,
  Gamepad2,
  Music,
  Code,
  Sparkles,
  X
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const servers = [
  { id: "home", name: "Mensagens Diretas", icon: Home, isHome: true },
  { id: "1", name: "Amigos do Código", icon: Code, color: "bg-blue-500", hasNotification: true, mentions: 3 },
  { id: "2", name: "Gaming Brasil", icon: Gamepad2, color: "bg-green-500", hasNotification: true },
  { id: "3", name: "Lo-Fi Beats", icon: Music, color: "bg-purple-500" },
  { id: "4", name: "Design Systems", icon: Sparkles, color: "bg-pink-500", mentions: 12 },
  { id: "5", name: "Chat Geral", icon: MessageCircle, color: "bg-orange-500" },
]

interface ServerBarProps {
  isOpen: boolean
  onClose: () => void
  activeServer: string
  onServerChange: (serverId: string) => void
}

export function ServerBar({ isOpen, onClose, activeServer, onServerChange }: ServerBarProps) {
  const handleServerClick = (serverId: string) => {
    onServerChange(serverId)
    onClose()
  }

  return (
    <TooltipProvider delayDuration={0}>
      {/* Overlay backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Server Bar Panel - Floating Card */}
      <div
        className={cn(
          "fixed left-2 top-2 z-50 flex h-[calc(100%-16px)] w-64 flex-col transition-all duration-300 ease-in-out",
          "rounded-2xl bg-card shadow-2xl ring-1 ring-border/30",
          isOpen ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0"
        )}
      >
        {/* Header - Floating Card style */}
        <div className="p-3">
          <div className="flex items-center justify-between rounded-2xl bg-secondary/50 px-4 py-3">
            <h2 className="font-semibold text-foreground">Servidores</h2>
            <button
              onClick={onClose}
              className="rounded-xl p-1.5 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Server List */}
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          <div className="flex flex-col gap-2">
            {servers.map((server, index) => {
              const isActive = activeServer === server.id
              const Icon = server.icon

              return (
                <div key={server.id}>
                  {index === 1 && (
                    <div className="mx-2 mb-2 h-[1px] bg-border/50" />
                  )}

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => handleServerClick(server.id)}
                        className={cn(
                          "group relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 transition-all",
                          isActive 
                            ? "bg-secondary text-foreground" 
                            : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                        )}
                      >
                        {/* Server Icon */}
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all",
                            server.isHome 
                              ? "bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground"
                              : server.color || "bg-secondary",
                            isActive && "rounded-2xl"
                          )}
                        >
                          <Icon className="h-4 w-4 text-white" />
                        </div>

                        {/* Server Name */}
                        <div className="flex-1 overflow-hidden text-left">
                          <span className="block truncate text-sm font-medium">
                            {server.name}
                          </span>
                          {server.mentions && (
                            <span className="text-xs text-muted-foreground">
                              {server.mentions} mensagens não lidas
                            </span>
                          )}
                        </div>

                        {/* Notification Badge */}
                        {server.mentions && (
                          <div className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-bold text-destructive-foreground">
                            {server.mentions}
                          </div>
                        )}

                        {/* Unread Indicator */}
                        {server.hasNotification && !server.mentions && (
                          <div className="h-2 w-2 rounded-full bg-foreground" />
                        )}

                        {/* Active Indicator */}
                        {isActive && (
                          <div className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-foreground" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="font-semibold">
                      {server.name}
                    </TooltipContent>
                  </Tooltip>
                </div>
              )
            })}
          </div>

          {/* Separator */}
          <div className="mx-2 my-3 h-[1px] bg-border/50" />

          {/* Add Server */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-muted-foreground transition-all hover:bg-secondary/50 hover:text-foreground">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-accent transition-all group-hover:bg-accent group-hover:text-accent-foreground">
                  <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                </div>
                <span className="text-sm font-medium">Adicionar Servidor</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="font-semibold">
              Adicionar Servidor
            </TooltipContent>
          </Tooltip>

          {/* Explore */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-muted-foreground transition-all hover:bg-secondary/50 hover:text-foreground">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-accent transition-all group-hover:bg-accent group-hover:text-accent-foreground">
                  <Compass className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium">Explorar Servidores</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="font-semibold">
              Explorar Servidores
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Footer - Floating Card style */}
        <div className="p-3 pt-0">
          <div className="rounded-2xl bg-secondary/30 p-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-card text-muted-foreground transition-all group-hover:bg-accent group-hover:text-accent-foreground">
                    <Download className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium">Baixar Apps</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="font-semibold">
                Baixar Apps
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
