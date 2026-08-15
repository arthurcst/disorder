"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Calendar,
  Users,
  Target,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  MoreHorizontal,
  Play,
  Pause,
  RotateCcw,
  MessageSquare,
  Flag,
  Zap,
  TrendingUp,
  X
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface Task {
  id: string
  title: string
  description?: string
  assignee?: { name: string; avatar: string }
  points: number
  status: "todo" | "in-progress" | "review" | "done"
  priority: "low" | "medium" | "high"
  comments: number
}

interface Sprint {
  id: string
  name: string
  startDate: string
  endDate: string
  goal: string
  tasks: Task[]
  status: "planning" | "active" | "completed"
}

interface DailyStandup {
  id: string
  date: string
  participants: { name: string; avatar: string; yesterday: string; today: string; blockers: string }[]
}

const mockSprints: Sprint[] = [
  {
    id: "1",
    name: "Sprint 24",
    startDate: "2024-03-18",
    endDate: "2024-04-01",
    goal: "Implementar sistema de autenticacao e dashboard inicial",
    status: "active",
    tasks: [
      { id: "t1", title: "Setup do projeto", points: 3, status: "done", priority: "high", comments: 2, assignee: { name: "Ana", avatar: "ana" } },
      { id: "t2", title: "Tela de login", points: 5, status: "done", priority: "high", comments: 5, assignee: { name: "Carlos", avatar: "carlos" } },
      { id: "t3", title: "API de autenticacao", points: 8, status: "in-progress", priority: "high", comments: 3, assignee: { name: "Bruno", avatar: "bruno" } },
      { id: "t4", title: "Dashboard layout", points: 5, status: "in-progress", priority: "medium", comments: 1, assignee: { name: "Ana", avatar: "ana" } },
      { id: "t5", title: "Testes unitarios", points: 3, status: "todo", priority: "medium", comments: 0 },
      { id: "t6", title: "Documentacao API", points: 2, status: "todo", priority: "low", comments: 0 },
    ]
  },
  {
    id: "2",
    name: "Sprint 23",
    startDate: "2024-03-04",
    endDate: "2024-03-17",
    goal: "Refatoracao do sistema de notificacoes",
    status: "completed",
    tasks: [
      { id: "t7", title: "Analise de requisitos", points: 2, status: "done", priority: "high", comments: 4, assignee: { name: "Diana", avatar: "diana" } },
      { id: "t8", title: "Redesign das notificacoes", points: 5, status: "done", priority: "high", comments: 8, assignee: { name: "Ana", avatar: "ana" } },
    ]
  }
]

const mockStandups: DailyStandup[] = [
  {
    id: "1",
    date: "2024-03-25",
    participants: [
      { name: "Ana", avatar: "ana", yesterday: "Finalizei o layout do dashboard", today: "Vou comecar os componentes de graficos", blockers: "Nenhum" },
      { name: "Bruno", avatar: "bruno", yesterday: "Trabalhei na API de auth", today: "Continuar implementacao do JWT", blockers: "Aguardando definicao de tokens" },
      { name: "Carlos", avatar: "carlos", yesterday: "Code review da tela de login", today: "Iniciar testes de integracao", blockers: "Nenhum" },
    ]
  }
]

export function ScrumChat() {
  const [activeTab, setActiveTab] = useState<"sprints" | "daily" | "backlog">("sprints")
  const [expandedSprints, setExpandedSprints] = useState<string[]>(["1"])
  const [showNewTaskModal, setShowNewTaskModal] = useState(false)
  const [selectedSprint, setSelectedSprint] = useState<string | null>(null)

  const toggleSprint = (sprintId: string) => {
    setExpandedSprints(prev =>
      prev.includes(sprintId)
        ? prev.filter(id => id !== sprintId)
        : [...prev, sprintId]
    )
  }

  const getStatusIcon = (status: Task["status"]) => {
    switch (status) {
      case "done": return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case "in-progress": return <Clock className="h-4 w-4 text-blue-500" />
      case "review": return <AlertCircle className="h-4 w-4 text-orange-500" />
      default: return <Circle className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getPriorityColor = (priority: Task["priority"]) => {
    switch (priority) {
      case "high": return "text-red-500"
      case "medium": return "text-orange-500"
      default: return "text-muted-foreground"
    }
  }

  const getSprintProgress = (sprint: Sprint) => {
    const done = sprint.tasks.filter(t => t.status === "done").length
    return Math.round((done / sprint.tasks.length) * 100)
  }

  const getSprintPoints = (sprint: Sprint) => {
    const total = sprint.tasks.reduce((acc, t) => acc + t.points, 0)
    const done = sprint.tasks.filter(t => t.status === "done").reduce((acc, t) => acc + t.points, 0)
    return { total, done }
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-1 flex-col bg-background">
        {/* Header */}
        <div className="p-2 pb-0">
          <div className="flex items-center justify-between rounded-2xl bg-card px-4 py-3 shadow-sm ring-1 ring-border/30">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/20">
                <Zap className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <h1 className="font-semibold text-foreground">Scrum Board</h1>
                <p className="text-xs text-muted-foreground">Gerenciamento agil do projeto</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 rounded-xl bg-secondary/50 p-1">
              {[
                { id: "sprints", label: "Sprints", icon: Target },
                { id: "daily", label: "Daily", icon: Users },
                { id: "backlog", label: "Backlog", icon: Flag },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-all",
                    activeTab === tab.id
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <Button
              size="sm"
              className="rounded-xl"
              onClick={() => setShowNewTaskModal(true)}
            >
              <Plus className="mr-1 h-4 w-4" />
              Nova Task
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === "sprints" && (
            <div className="space-y-4">
              {mockSprints.map((sprint) => {
                const isExpanded = expandedSprints.includes(sprint.id)
                const progress = getSprintProgress(sprint)
                const points = getSprintPoints(sprint)

                return (
                  <div
                    key={sprint.id}
                    className="rounded-2xl bg-card ring-1 ring-border/30 overflow-hidden"
                  >
                    {/* Sprint Header */}
                    <button
                      onClick={() => toggleSprint(sprint.id)}
                      className="flex w-full items-center gap-3 p-4 transition-colors hover:bg-secondary/30"
                    >
                      <div
                        className="transition-transform duration-200"
                        style={{ transform: isExpanded ? "rotate(0deg)" : "rotate(-90deg)" }}
                      >
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      </div>

                      <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        sprint.status === "active" ? "bg-green-500/20" : "bg-secondary"
                      )}>
                        {sprint.status === "active" ? (
                          <Play className="h-5 w-5 text-green-500" />
                        ) : sprint.status === "completed" ? (
                          <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <Pause className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>

                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{sprint.name}</span>
                          {sprint.status === "active" && (
                            <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-xs font-medium text-green-500">
                              Ativo
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{sprint.goal}</p>
                      </div>

                      {/* Sprint Stats */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {new Date(sprint.startDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} - {new Date(sprint.endDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <TrendingUp className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">{points.done}/{points.total} pts</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full bg-green-500 transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-muted-foreground">{progress}%</span>
                        </div>
                      </div>
                    </button>

                    {/* Sprint Tasks */}
                    <div
                      className={cn(
                        "overflow-hidden transition-all duration-200 ease-out",
                        isExpanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
                      )}
                    >
                      <div className="border-t border-border/50 p-4">
                        {/* Task Status Columns */}
                        <div className="grid grid-cols-4 gap-3">
                          {(["todo", "in-progress", "review", "done"] as const).map((status) => {
                            const statusTasks = sprint.tasks.filter(t => t.status === status)
                            const statusLabels = {
                              todo: "A Fazer",
                              "in-progress": "Em Progresso",
                              review: "Revisao",
                              done: "Concluido"
                            }
                            const statusColors = {
                              todo: "text-muted-foreground",
                              "in-progress": "text-blue-500",
                              review: "text-orange-500",
                              done: "text-green-500"
                            }

                            return (
                              <div key={status} className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className={cn("text-xs font-semibold uppercase tracking-wide", statusColors[status])}>
                                    {statusLabels[status]}
                                  </span>
                                  <span className="text-xs text-muted-foreground">{statusTasks.length}</span>
                                </div>
                                <div className="space-y-2">
                                  {statusTasks.map((task) => (
                                    <div
                                      key={task.id}
                                      className="group rounded-xl bg-secondary/50 p-3 transition-all hover:bg-secondary hover:ring-1 hover:ring-primary/30"
                                    >
                                      <div className="mb-2 flex items-start justify-between">
                                        <div className="flex items-center gap-2">
                                          {getStatusIcon(task.status)}
                                          <span className="text-sm font-medium text-foreground">{task.title}</span>
                                        </div>
                                        <button className="rounded p-1 opacity-0 transition-opacity hover:bg-card group-hover:opacity-100">
                                          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                                        </button>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <Flag className={cn("h-3 w-3", getPriorityColor(task.priority))} />
                                          <span className="rounded bg-card px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                                            {task.points} pts
                                          </span>
                                          {task.comments > 0 && (
                                            <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                                              <MessageSquare className="h-3 w-3" />
                                              {task.comments}
                                            </span>
                                          )}
                                        </div>
                                        {task.assignee && (
                                          <Tooltip>
                                            <TooltipTrigger>
                                              <Avatar className="h-6 w-6 ring-2 ring-card">
                                                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignee.avatar}`} />
                                                <AvatarFallback>{task.assignee.name[0]}</AvatarFallback>
                                              </Avatar>
                                            </TooltipTrigger>
                                            <TooltipContent>{task.assignee.name}</TooltipContent>
                                          </Tooltip>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {activeTab === "daily" && (
            <div className="space-y-4">
              {/* Daily Standup Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Daily Standup</h2>
                  <p className="text-sm text-muted-foreground">
                    {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
                  </p>
                </div>
                <Button variant="outline" className="rounded-xl">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Historico
                </Button>
              </div>

              {/* Participants */}
              <div className="grid gap-4">
                {mockStandups[0].participants.map((participant, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-card p-4 ring-1 ring-border/30"
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${participant.avatar}`} />
                        <AvatarFallback>{participant.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <span className="font-semibold text-foreground">{participant.name}</span>
                        <p className="text-xs text-muted-foreground">Atualizado as 09:30</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="rounded-xl bg-secondary/30 p-3">
                        <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <CheckCircle2 className="h-3 w-3 text-green-500" />
                          Ontem
                        </div>
                        <p className="text-sm text-foreground">{participant.yesterday}</p>
                      </div>
                      <div className="rounded-xl bg-secondary/30 p-3">
                        <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <Target className="h-3 w-3 text-blue-500" />
                          Hoje
                        </div>
                        <p className="text-sm text-foreground">{participant.today}</p>
                      </div>
                      <div className="rounded-xl bg-secondary/30 p-3">
                        <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <AlertCircle className="h-3 w-3 text-orange-500" />
                          Bloqueios
                        </div>
                        <p className={cn(
                          "text-sm",
                          participant.blockers === "Nenhum" ? "text-muted-foreground" : "text-foreground"
                        )}>
                          {participant.blockers}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Update Button */}
              <button className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border/50 py-8 text-muted-foreground transition-all hover:border-primary/50 hover:text-foreground">
                <Plus className="h-5 w-5" />
                Adicionar minha atualizacao
              </button>
            </div>
          )}

          {activeTab === "backlog" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Product Backlog</h2>
                  <p className="text-sm text-muted-foreground">Itens priorizados para proximas sprints</p>
                </div>
                <Button className="rounded-xl">
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Item
                </Button>
              </div>

              <div className="space-y-2">
                {[
                  { title: "Sistema de notificacoes push", points: 8, priority: "high" },
                  { title: "Integracao com calendario Google", points: 5, priority: "medium" },
                  { title: "Exportacao de relatorios em PDF", points: 3, priority: "medium" },
                  { title: "Dark mode automatico", points: 2, priority: "low" },
                  { title: "Suporte a multiplos idiomas", points: 13, priority: "low" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-border/30 transition-all hover:ring-primary/30"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-sm font-semibold text-muted-foreground">
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      <span className="font-medium text-foreground">{item.title}</span>
                    </div>
                    <Flag className={cn("h-4 w-4", getPriorityColor(item.priority as Task["priority"]))} />
                    <span className="rounded-lg bg-secondary px-2 py-1 text-xs font-medium text-muted-foreground">
                      {item.points} pts
                    </span>
                    <button className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* New Task Modal */}
        {showNewTaskModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl ring-1 ring-border/30">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Nova Task</h3>
                <button
                  onClick={() => setShowNewTaskModal(false)}
                  className="rounded-xl p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Titulo
                  </label>
                  <input
                    type="text"
                    placeholder="Descricao da task"
                    className="w-full rounded-xl bg-input px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Story Points
                    </label>
                    <select className="w-full rounded-xl bg-input px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>1</option>
                      <option>2</option>
                      <option>3</option>
                      <option>5</option>
                      <option>8</option>
                      <option>13</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Prioridade
                    </label>
                    <select className="w-full rounded-xl bg-input px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>Alta</option>
                      <option>Media</option>
                      <option>Baixa</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={() => setShowNewTaskModal(false)}
                  >
                    Cancelar
                  </Button>
                  <Button className="flex-1 rounded-xl">
                    Criar Task
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}
