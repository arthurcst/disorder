"use client"

import { useState } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Crown, Shield, ChevronDown, ChevronRight, Gamepad2, Music, Code } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { CalendarAgenda } from "./calendar-agenda"

// Cores dos cargos
const roleColors = {
  admin: "text-yellow-400",
  moderator: "text-emerald-400",
  developer: "text-blue-400",
  designer: "text-pink-400",
  member: "text-foreground",
}

const statusColors = {
  online: "bg-green-500",
  idle: "bg-orange-400",
  dnd: "bg-red-500",
  offline: "bg-gray-500",
} as const

type MemberStatus = keyof typeof statusColors
type RoleColor = keyof typeof roleColors

type MemberProfile = {
  id: string
  name: string
  avatar: string
  status: MemberStatus
  role: string
  roleColor: RoleColor
  activity?: string
  activityIcon?: LucideIcon
  isOwner?: boolean
  lastSeen?: string
}

type MemberGroup = {
  id: string
  name: string
  collapsible: boolean
  members: MemberProfile[]
}

const memberGroups: MemberGroup[] = [
  {
    id: "admin",
    name: "Admin",
    collapsible: true,
    members: [
      { 
        id: "1", 
        name: "Pedro DevOps", 
        avatar: "pedro", 
        status: "online", 
        activity: "VS Code", 
        activityIcon: Code, 
        isOwner: true,
        role: "Administrador",
        roleColor: "admin" as const
      },
    ]
  },
  {
    id: "moderators",
    name: "Moderadores",
    collapsible: true,
    members: [
      { 
        id: "2", 
        name: "Lucas Dev", 
        avatar: "lucas", 
        status: "online", 
        activity: "Coding", 
        activityIcon: Code,
        role: "Desenvolvedor Senior",
        roleColor: "developer" as const
      },
      { 
        id: "3", 
        name: "Maria Frontend", 
        avatar: "maria", 
        status: "idle",
        role: "Tech Lead",
        roleColor: "moderator" as const
      },
    ]
  },
  {
    id: "online",
    name: "Online",
    collapsible: true,
    members: [
      { 
        id: "4", 
        name: "João Backend", 
        avatar: "joao", 
        status: "online",
        role: "Desenvolvedor",
        roleColor: "developer" as const
      },
      { 
        id: "5", 
        name: "Ana Designer", 
        avatar: "ana", 
        status: "dnd", 
        activity: "Figma",
        role: "Designer UI/UX",
        roleColor: "designer" as const
      },
      { 
        id: "6", 
        name: "Carlos Mobile", 
        avatar: "carlos", 
        status: "online", 
        activity: "Flutter",
        role: "Desenvolvedor Mobile",
        roleColor: "developer" as const
      },
      { 
        id: "7", 
        name: "Beatriz QA", 
        avatar: "beatriz", 
        status: "online",
        role: "QA Engineer",
        roleColor: "member" as const
      },
      { 
        id: "8", 
        name: "Rafael Data", 
        avatar: "rafael", 
        status: "idle", 
        activity: "Spotify", 
        activityIcon: Music,
        role: "Data Engineer",
        roleColor: "developer" as const
      },
    ]
  },
  {
    id: "offline",
    name: "Offline",
    collapsible: true,
    members: [
      { 
        id: "9", 
        name: "Fernanda PM", 
        avatar: "fernanda", 
        status: "offline",
        lastSeen: "há 2 horas",
        role: "Product Manager",
        roleColor: "member" as const
      },
      { 
        id: "10", 
        name: "Diego UX", 
        avatar: "diego", 
        status: "offline",
        lastSeen: "há 5 horas",
        role: "UX Researcher",
        roleColor: "designer" as const
      },
      { 
        id: "11", 
        name: "Camila Full", 
        avatar: "camila", 
        status: "offline",
        lastSeen: "ontem às 18:32",
        role: "Fullstack Developer",
        roleColor: "developer" as const
      },
    ]
  }
]

const statusLabels = {
  online: "Online",
  idle: "Ausente",
  dnd: "Ocupado",
  offline: "Offline",
}

export function MemberList() {
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([])

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    )
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex h-full w-60 min-h-0 flex-col overflow-hidden rounded-l-2xl bg-sidebar">
        {/* Calendar and Agenda */}
        <CalendarAgenda />

        {/* Member List */}
        <div className="flex-1 overflow-y-auto px-2 py-3">
          {memberGroups.map((group) => {
            const isCollapsed = collapsedGroups.includes(group.id)

            return (
              <div key={group.id} className="mb-3">
                {/* Group Header with Collapse */}
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="group mb-1 flex w-full items-center gap-1 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground"
                >
                  <div className="transition-transform duration-200 ease-out" style={{ transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }}>
                    <ChevronDown className="h-3 w-3" />
                  </div>
                  {group.name} — {group.members.length}
                </button>

                {/* Members with animation */}
                <div className={cn(
                  "flex flex-col gap-0.5 overflow-hidden transition-all duration-200 ease-out",
                  isCollapsed ? "max-h-0 opacity-0" : "max-h-[1000px] opacity-100"
                )}>
                  <div className="flex flex-col gap-0.5">
                    {group.members.map((member) => (
                      <Tooltip key={member.id}>
                        <TooltipTrigger asChild>
                          <button
                            className={cn(
                              "group flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-secondary/50",
                              member.status === "offline" && "opacity-60"
                            )}
                          >
                            {/* Avatar with Status */}
                            <div className="relative shrink-0">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.avatar}`} />
                                <AvatarFallback>{member.name[0]}</AvatarFallback>
                              </Avatar>
                              <div
                                className={cn(
                                  "absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-sidebar",
                                  statusColors[member.status]
                                )}
                              />
                            </div>

                            {/* Name, Role, and Info */}
                            <div className="flex-1 overflow-hidden text-left">
                              <div className="flex items-center gap-1">
                                <span className={cn(
                                  "truncate text-sm font-medium",
                                  roleColors[member.roleColor]
                                )}>
                                  {member.name}
                                </span>
                                {member.isOwner && (
                                  <Crown className="h-3.5 w-3.5 shrink-0 text-yellow-500" />
                                )}
                                {group.id === "moderators" && !member.isOwner && (
                                  <Shield className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                                )}
                              </div>

                              {/* Role */}
                              <div className="truncate text-[10px] text-muted-foreground">
                                {member.role}
                              </div>

                              {/* Activity or Last Seen */}
                              {member.activity && (
                                <div className="flex items-center gap-1 text-[10px] text-muted-foreground/70">
                                  {member.activityIcon && <member.activityIcon className="h-2.5 w-2.5" />}
                                  <span className="truncate">{member.activity}</span>
                                </div>
                              )}
                              {member.status === "offline" && member.lastSeen && (
                                <div className="text-[10px] text-muted-foreground/60">
                                  Visto {member.lastSeen}
                                </div>
                              )}
                            </div>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="p-0">
                          <div className="w-72 overflow-hidden rounded-lg bg-popover">
                            {/* Banner */}
                            <div className={cn(
                              "h-16",
                              member.roleColor === "admin" ? "bg-yellow-500/80" :
                              member.roleColor === "moderator" ? "bg-emerald-500/80" :
                              member.roleColor === "developer" ? "bg-blue-500/80" :
                              member.roleColor === "designer" ? "bg-pink-500/80" :
                              "bg-primary"
                            )} />

                            {/* Avatar */}
                            <div className="relative px-4">
                              <div className="absolute -top-8">
                                <div className="relative">
                                  <Avatar className="h-16 w-16 border-4 border-popover">
                                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.avatar}`} />
                                    <AvatarFallback>{member.name[0]}</AvatarFallback>
                                  </Avatar>
                                  <div
                                    className={cn(
                                      "absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full border-4 border-popover",
                                      statusColors[member.status]
                                    )}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Info */}
                            <div className="mt-10 px-4 pb-4">
                              <div className="flex items-center gap-1">
                                <h4 className={cn("font-bold", roleColors[member.roleColor])}>
                                  {member.name}
                                </h4>
                                {member.isOwner && <Crown className="h-4 w-4 text-yellow-500" />}
                                {group.id === "moderators" && !member.isOwner && (
                                  <Shield className="h-4 w-4 text-emerald-400" />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">@{member.avatar}</p>

                              <div className="mt-3 rounded-md bg-secondary/50 p-2">
                                <p className="text-xs font-semibold uppercase text-muted-foreground">Cargo</p>
                                <p className="text-sm text-foreground">{member.role}</p>

                                <p className="mt-2 text-xs font-semibold uppercase text-muted-foreground">Status</p>
                                <div className="flex items-center gap-2">
                                  <div className={cn(
                                    "h-2.5 w-2.5 rounded-full",
                                    statusColors[member.status]
                                  )} />
                                  <span className="text-sm text-foreground">
                                    {statusLabels[member.status]}
                                  </span>
                                </div>

                                {member.activity && (
                                  <>
                                    <p className="mt-2 text-xs font-semibold uppercase text-muted-foreground">Atividade</p>
                                    <p className="text-sm text-foreground">{member.activity}</p>
                                  </>
                                )}

                                {member.status === "offline" && member.lastSeen && (
                                  <>
                                    <p className="mt-2 text-xs font-semibold uppercase text-muted-foreground">Última vez online</p>
                                    <p className="text-sm text-foreground">{member.lastSeen}</p>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </TooltipProvider>
  )
}
