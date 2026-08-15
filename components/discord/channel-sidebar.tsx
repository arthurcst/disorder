"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { createServerChannel, fetchServerChannels } from "@/lib/channel-api"
import { recordsToCategories, type SidebarCategory } from "@/lib/channel-layout"
import { FALLBACK_SIDEBAR_CATEGORIES } from "@/lib/default-channel-records"
import { slugifyChannelId } from "@/lib/channel-slug"
import type { ChannelKind, ChannelVisibility } from "@/lib/types/channel"
import { useChatStore } from "@/lib/store/chat-store"
import { useVoiceStore } from "@/lib/store/voice-store"
import { voiceRoomName } from "@/lib/voice-room"
import { 
  ChevronDown, 
  MessageCircle, 
  Volume2, 
  Settings, 
  Mic, 
  Headphones,
  Plus,
  Lock,
  Bell,
  Users,
  Pencil,
  Menu,
  X,
  Mail,
  Briefcase,
  Clock,
  Check,
  FolderGit2,
  FileText,
  Megaphone,
  Zap,
  Columns3,
  PhoneOff,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

/** Categorias onde o usuário pode criar canal (tipo coerente com o grupo). */
function newChannelTypeForCategory(categoryId: string): ChannelKind | null {
  if (categoryId === "text" || categoryId === "info") return "text"
  if (categoryId === "voice") return "voice"
  return null
}

type CreateModalTarget = {
  categoryId: string
  categoryName: string
  channelType: ChannelKind
}

const statusOptions = [
  { id: "online", label: "Online", color: "bg-green-500" },
  { id: "idle", label: "Ausente", color: "bg-orange-400" },
  { id: "dnd", label: "Ocupado", color: "bg-red-500" },
  { id: "offline", label: "Invisível", color: "bg-gray-500" },
]

const activityPresets = [
  { label: "Almoçando", duration: "1 hora" },
  { label: "Em reunião", duration: "30 minutos" },
  { label: "Focado", duration: "2 horas" },
  { label: "Folga", duration: "até amanhã" },
]

interface ChannelSidebarProps {
  onOpenServers: () => void
  serverName?: string
  /** ID do servidor ativo (usado no nome da sala LiveKit). */
  serverId?: string
  onChannelTypeChange?: (type: string) => void
  onChannelSelect?: (channel: { id: string; name: string; type: string }) => void
}

export function ChannelSidebar({
  onOpenServers,
  serverName = "Amigos do Código",
  serverId = "1",
  onChannelTypeChange,
  onChannelSelect,
}: ChannelSidebarProps) {
  const nickname = useChatStore((s) => s.nickname) ?? "DevUser"
  const selectChannelStore = useChatStore((s) => s.selectChannel)
  const participantsByRoom = useVoiceStore((s) => s.participantsByRoom)
  const connectionStatus = useVoiceStore((s) => s.connectionStatus)
  const leaveVoiceChat = useVoiceStore((s) => s.leaveVoiceChat)
  const [categories, setCategories] = useState<SidebarCategory[]>(FALLBACK_SIDEBAR_CATEGORIES)
  const [collapsedCategories, setCollapsedCategories] = useState<string[]>([])
  const [activeChannel, setActiveChannel] = useState("general")
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [userStatus, setUserStatus] = useState("online")
  const [userActivity, setUserActivity] = useState("")
  const [activityDuration, setActivityDuration] = useState("")
  const [showActivityInput, setShowActivityInput] = useState(false)

  const [createTarget, setCreateTarget] = useState<CreateModalTarget | null>(null)
  const [newChannelName, setNewChannelName] = useState("")
  const [newChannelVisibility, setNewChannelVisibility] = useState<ChannelVisibility>("public")
  const [createError, setCreateError] = useState<string | null>(null)
  const [createSubmitting, setCreateSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const records = await fetchServerChannels(serverId)
      if (cancelled) return
      if (records) {
        setCategories(records.length > 0 ? recordsToCategories(records) : [])
      } else {
        setCategories(FALLBACK_SIDEBAR_CATEGORIES)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [serverId])

  const toggleCategory = (categoryId: string) => {
    setCollapsedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  const handleChannelClick = (channel: { id: string; name: string; type: string }) => {
    setActiveChannel(channel.id)
    onChannelTypeChange?.(channel.type)
    onChannelSelect?.(channel)
  }

  const handleVoiceChannelClick = (channel: { id: string; name: string; type: string }) => {
    setActiveChannel(channel.id)
    onChannelTypeChange?.("voice")
    onChannelSelect?.(channel)
  }

  const openCreateChannelModal = (category: SidebarCategory) => {
    if (serverId === "home") return
    const channelType = newChannelTypeForCategory(category.id)
    if (!channelType) return
    setNewChannelName("")
    setNewChannelVisibility("public")
    setCreateError(null)
    setCreateTarget({
      categoryId: category.id,
      categoryName: category.name,
      channelType,
    })
  }

  const closeCreateChannelModal = () => {
    setCreateTarget(null)
    setCreateError(null)
    setCreateSubmitting(false)
  }

  const submitCreateChannel = async () => {
    if (!createTarget) return
    const name = newChannelName.trim()
    if (!name) {
      setCreateError("Informe o nome do canal.")
      return
    }
    if (name.length > 100) {
      setCreateError("Nome muito longo (máx. 100 caracteres).")
      return
    }

    setCreateSubmitting(true)
    setCreateError(null)

    const baseId = slugifyChannelId(name)
    let lastErr = "Não foi possível criar o canal."
    let sawDuplicate = false

    for (let suffix = 0; suffix < 12; suffix++) {
      const id = suffix === 0 ? baseId : `${baseId}-${suffix}`
      try {
        await createServerChannel(serverId, {
          id,
          name,
          type: createTarget.channelType,
          categoryId: createTarget.categoryId,
          categoryName: createTarget.categoryName,
          visibility: newChannelVisibility,
        })

        const records = await fetchServerChannels(serverId)
        if (records) {
          setCategories(records.length > 0 ? recordsToCategories(records) : [])
        }

        const ch = {
          id,
          name,
          type: createTarget.channelType,
        }
        const catId = createTarget.categoryId
        setActiveChannel(id)
        selectChannelStore(id)
        if (createTarget.channelType === "voice") {
          onChannelTypeChange?.("voice")
        } else {
          onChannelTypeChange?.(createTarget.channelType)
        }
        onChannelSelect?.(ch)

        if (collapsedCategories.includes(catId)) {
          setCollapsedCategories((prev) => prev.filter((x) => x !== catId))
        }

        closeCreateChannelModal()
        return
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        if (msg === "duplicate") {
          sawDuplicate = true
          continue
        }
        lastErr = msg
        break
      }
    }

    setCreateError(
      sawDuplicate ? "Não foi possível gerar um id único; tente outro nome." : lastErr,
    )
    setCreateSubmitting(false)
  }

  const getChannelIcon = (type: string, locked?: boolean) => {
    switch (type) {
      case "voice":
        return <Volume2 className="h-4 w-4 shrink-0 text-muted-foreground" />
      case "repository":
        return <FolderGit2 className="h-4 w-4 shrink-0 text-accent" />
      case "documentation":
        return <FileText className="h-4 w-4 shrink-0 text-primary" />
      case "posts":
        return <Megaphone className="h-4 w-4 shrink-0 text-pink-500" />
      case "scrum":
        return <Zap className="h-4 w-4 shrink-0 text-orange-500" />
      case "kanban":
        return <Columns3 className="h-4 w-4 shrink-0 text-blue-500" />
      default:
        return locked 
          ? <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
          : <MessageCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
    }
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex h-full w-60 min-h-0 flex-col overflow-hidden rounded-r-2xl bg-sidebar">
        {/* Server Header - Floating Card */}
        <div className="p-2">
          <div className="flex items-center gap-2 rounded-2xl bg-card p-1.5 shadow-lg ring-1 ring-border/50">
            {/* Server Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  onClick={onOpenServers}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Lista de Servidores
              </TooltipContent>
            </Tooltip>

            {/* Server Name */}
            <button className="group flex flex-1 items-center justify-between rounded-xl px-2 py-1.5 transition-all hover:bg-secondary/50">
              <span className="truncate text-sm font-semibold text-foreground">{serverName}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:text-foreground" />
            </button>
          </div>
        </div>

        {/* Channels — painel com bordas arredondadas simétricas */}
        <div className="mx-2 mb-1 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-card/35 shadow-sm ring-1 ring-border/45">
          <div className="flex-1 overflow-y-auto px-2 py-3">
          {categories.map((category) => {
            const isCollapsed = collapsedCategories.includes(category.id)
            
            return (
              <div key={category.id} className="mb-4">
                {/* Category Header — colapsar separado do botão + */}
                <div className="group/category mb-1 flex w-full items-center gap-0.5 px-1">
                  <button
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    className="flex min-w-0 flex-1 items-center gap-1 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <div
                      className="transition-transform duration-200 ease-out"
                      style={{ transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)" }}
                    >
                      <ChevronDown className="h-3 w-3 shrink-0" />
                    </div>
                    <span className="truncate">{category.name}</span>
                  </button>
                  {serverId !== "home" && newChannelTypeForCategory(category.id) && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            openCreateChannelModal(category)
                          }}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-secondary hover:text-foreground group-hover/category:opacity-100"
                          aria-label={`Criar canal em ${category.name}`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="text-xs">
                        Novo canal
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>

                {/* Channels with animation */}
                <div 
                  className={cn(
                    "flex flex-col gap-0.5 overflow-hidden transition-all duration-200 ease-out",
                    isCollapsed ? "max-h-0 opacity-0" : "max-h-[500px] opacity-100"
                  )}
                >
                  {category.channels.map((channel) => {
                    const isActive = activeChannel === channel.id
                    const isVoice = channel.type === "voice"

                    return (
                      <div key={channel.id}>
                        <button
                          onClick={() =>
                            isVoice ? handleVoiceChannelClick(channel) : handleChannelClick(channel)
                          }
                          className={cn(
                            "group flex w-full items-center gap-1.5 rounded-xl px-2 py-1.5 transition-all duration-150",
                            isActive 
                              ? "bg-secondary text-foreground" 
                              : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                            channel.unread && !isActive && "text-foreground"
                          )}
                        >
                          {getChannelIcon(channel.type, channel.locked)}
                          
                          <span className={cn(
                            "flex-1 truncate text-left text-sm",
                            channel.unread && !isActive && "font-semibold"
                          )}>
                            {channel.name}
                          </span>

                          {channel.mentions && (
                            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground">
                              {channel.mentions}
                            </span>
                          )}

                          {!channel.mentions && (
                            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="rounded p-0.5 hover:bg-muted">
                                    <Bell className="h-3.5 w-3.5" />
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-xs">
                                  Silenciar Canal
                                </TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="rounded p-0.5 hover:bg-muted">
                                    <Users className="h-3.5 w-3.5" />
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-xs">
                                  Criar Convite
                                </TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="rounded p-0.5 hover:bg-muted">
                                    <Pencil className="h-3.5 w-3.5" />
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-xs">
                                  Editar Canal
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          )}
                        </button>

                        {/* Voice Channel — participantes LiveKit (polling + sessão local) */}
                        {isVoice && (
                          <div className="ml-6 mt-1 flex flex-col gap-1">
                            {(participantsByRoom[voiceRoomName(serverId, channel.id)] ?? []).length ===
                              0 && (
                              <span className="px-2 text-[10px] text-muted-foreground">
                                Ninguém conectado
                              </span>
                            )}
                            {(participantsByRoom[voiceRoomName(serverId, channel.id)] ?? []).map(
                              (p) => (
                                <div
                                  key={p.identity}
                                  className="flex items-center gap-2 rounded-lg px-2 py-0.5 text-sm text-muted-foreground hover:bg-secondary/30"
                                >
                                  <Avatar className="h-6 w-6">
                                    <AvatarImage
                                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(p.identity)}`}
                                    />
                                    <AvatarFallback>{p.displayName[0] ?? "?"}</AvatarFallback>
                                  </Avatar>
                                  <span className="truncate text-xs">{p.displayName}</span>
                                </div>
                              ),
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
          </div>
        </div>

        {/* User Panel - Floating Card (no avatar, just name) */}
        <div className="p-2 pt-1">
          <div className="relative rounded-2xl bg-card shadow-lg ring-1 ring-border/50">
            {/* Main User Controls */}
            <div className="flex items-center gap-2 p-3">
              {/* User Name - Clickable */}
              <button 
                onClick={() => setShowUserProfile(!showUserProfile)}
                className="flex flex-1 items-center gap-2 rounded-xl px-2 py-1.5 transition-all hover:bg-secondary/50"
              >
                <div className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  statusOptions.find(s => s.id === userStatus)?.color
                )} />
                <div className="flex-1 overflow-hidden text-left">
                  <div className="truncate text-sm font-semibold text-foreground">{nickname}</div>
                  {userActivity && (
                    <div className="truncate text-[10px] text-muted-foreground">
                      {userActivity} {activityDuration && `- ${activityDuration}`}
                    </div>
                  )}
                </div>
                <ChevronDown className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-200",
                  showUserProfile && "rotate-180"
                )} />
              </button>

              {/* Audio Controls */}
              <div className="flex items-center gap-0.5">
                {connectionStatus === "connected" && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => leaveVoiceChat()}
                        className="rounded-xl p-2 text-destructive transition-all hover:bg-destructive/15 hover:text-destructive"
                      >
                        <PhoneOff className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      Sair do chat de voz
                    </TooltipContent>
                  </Tooltip>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                      <Mic className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">Silenciar</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                      <Headphones className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">Desativar Som</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                      <Settings className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">Configurações</TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* Expanded Profile Card */}
            <div className={cn(
              "overflow-hidden transition-all duration-200 ease-out",
              showUserProfile ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"
            )}>
              <div className="border-t border-border/50 p-3">
                {/* User Info */}
                <div className="mb-3 flex items-start gap-3">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/20">
                    <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser" />
                    <AvatarFallback>DU</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-semibold text-foreground">{nickname}</div>
                    <div className="text-xs text-muted-foreground">Desenvolvedor Senior</div>
                  </div>
                </div>

                {/* Info Fields */}
                <div className="mb-3 space-y-2 rounded-xl bg-secondary/30 p-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">devuser@email.com</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Desenvolvedor Senior</span>
                  </div>
                </div>

                {/* Status Selector */}
                <div className="mb-3">
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Status
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {statusOptions.map((status) => (
                      <button
                        key={status.id}
                        onClick={() => setUserStatus(status.id)}
                        className={cn(
                          "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs transition-all",
                          userStatus === status.id 
                            ? "bg-secondary text-foreground ring-1 ring-primary/50" 
                            : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                        )}
                      >
                        <div className={cn("h-2 w-2 rounded-full", status.color)} />
                        {status.label}
                        {userStatus === status.id && <Check className="h-3 w-3 text-primary" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Activity */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Atividade
                    </span>
                    {userActivity && (
                      <button 
                        onClick={() => { setUserActivity(""); setActivityDuration(""); }}
                        className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  
                  {!showActivityInput && !userActivity ? (
                    <div className="flex flex-wrap gap-1">
                      {activityPresets.map((preset) => (
                        <button
                          key={preset.label}
                          onClick={() => {
                            setUserActivity(preset.label)
                            setActivityDuration(preset.duration)
                          }}
                          className="flex items-center gap-1 rounded-xl bg-secondary/50 px-2 py-1 text-xs text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                        >
                          <Clock className="h-3 w-3" />
                          {preset.label}
                        </button>
                      ))}
                      <button
                        onClick={() => setShowActivityInput(true)}
                        className="flex items-center gap-1 rounded-xl bg-primary/10 px-2 py-1 text-xs text-primary transition-all hover:bg-primary/20"
                      >
                        <Plus className="h-3 w-3" />
                        Personalizado
                      </button>
                    </div>
                  ) : showActivityInput ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="O que você está fazendo?"
                        value={userActivity}
                        onChange={(e) => setUserActivity(e.target.value)}
                        className="w-full rounded-xl bg-input px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <input
                        type="text"
                        placeholder="Duração (ex: 2 horas, até 18h)"
                        value={activityDuration}
                        onChange={(e) => setActivityDuration(e.target.value)}
                        className="w-full rounded-xl bg-input px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <div className="flex gap-1">
                        <Button 
                          size="sm" 
                          className="h-7 flex-1 rounded-xl text-xs"
                          onClick={() => setShowActivityInput(false)}
                        >
                          Salvar
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 rounded-xl text-xs"
                          onClick={() => {
                            setShowActivityInput(false)
                            setUserActivity("")
                            setActivityDuration("")
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3 py-2">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      <div className="flex-1">
                        <div className="text-xs font-medium text-foreground">{userActivity}</div>
                        <div className="text-[10px] text-muted-foreground">{activityDuration}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog
        open={createTarget !== null}
        onOpenChange={(open) => {
          if (!open) closeCreateChannelModal()
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton={!createSubmitting}>
          <DialogHeader>
            <DialogTitle>Novo canal</DialogTitle>
            <DialogDescription>
              {createTarget
                ? `Em “${createTarget.categoryName}”. O chat usará o id do canal como sala.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="new-channel-name">Nome do canal</Label>
              <Input
                id="new-channel-name"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="ex.: daily-standup"
                maxLength={100}
                disabled={createSubmitting}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void submitCreateChannel()
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label>Visibilidade</Label>
              <RadioGroup
                value={newChannelVisibility}
                onValueChange={(v) => {
                  if (v === "public" || v === "private") setNewChannelVisibility(v)
                }}
                disabled={createSubmitting}
                className="grid gap-2"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="public" id="vis-public" />
                  <Label htmlFor="vis-public" className="font-normal">
                    Público — qualquer membro vê o canal na lista
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="private" id="vis-private" />
                  <Label htmlFor="vis-private" className="font-normal">
                    Privado — indicado com cadeado (restrição de acesso em versões futuras)
                  </Label>
                </div>
              </RadioGroup>
            </div>
            {createError && (
              <p className="text-sm text-destructive" role="alert">
                {createError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={closeCreateChannelModal}
              disabled={createSubmitting}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={() => void submitCreateChannel()} disabled={createSubmitting}>
              {createSubmitting ? "Criando…" : "Criar canal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}
