"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import {
  Plus,
  MoreHorizontal,
  Clock,
  MessageSquare,
  Paperclip,
  X,
  Filter,
  Search,
  LayoutGrid,
  Columns3
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface Card {
  id: string
  title: string
  description?: string
  labels: { name: string; color: string }[]
  assignees: { name: string; avatar: string }[]
  dueDate?: string
  comments: number
  attachments: number
  priority?: "low" | "medium" | "high" | "urgent"
}

interface Column {
  id: string
  title: string
  color: string
  cards: Card[]
  limit?: number
}

const initialColumns: Column[] = [
  {
    id: "backlog",
    title: "Backlog",
    color: "bg-slate-500",
    cards: [
      {
        id: "c1",
        title: "Pesquisa de mercado para nova feature",
        labels: [{ name: "Research", color: "bg-purple-500" }],
        assignees: [{ name: "Diana", avatar: "diana" }],
        comments: 3,
        attachments: 1,
      },
      {
        id: "c2",
        title: "Documentar fluxo de onboarding",
        labels: [{ name: "Docs", color: "bg-blue-500" }],
        assignees: [],
        comments: 0,
        attachments: 0,
      },
    ]
  },
  {
    id: "todo",
    title: "A Fazer",
    color: "bg-yellow-500",
    limit: 5,
    cards: [
      {
        id: "c3",
        title: "Implementar filtros avancados",
        description: "Adicionar filtros por data e status",
        labels: [{ name: "Feature", color: "bg-green-500" }],
        assignees: [{ name: "Ana", avatar: "ana" }],
        dueDate: "2024-03-28",
        comments: 5,
        attachments: 2,
        priority: "high",
      },
      {
        id: "c4",
        title: "Corrigir bug no upload",
        labels: [{ name: "Bug", color: "bg-red-500" }],
        assignees: [{ name: "Bruno", avatar: "bruno" }],
        dueDate: "2024-03-26",
        comments: 8,
        attachments: 0,
        priority: "urgent",
      },
    ]
  },
  {
    id: "doing",
    title: "Em Progresso",
    color: "bg-blue-500",
    limit: 3,
    cards: [
      {
        id: "c5",
        title: "Redesign configuracoes",
        labels: [{ name: "Design", color: "bg-pink-500" }],
        assignees: [{ name: "Carlos", avatar: "carlos" }],
        dueDate: "2024-03-30",
        comments: 12,
        attachments: 5,
        priority: "medium",
      },
    ]
  },
  {
    id: "review",
    title: "Revisao",
    color: "bg-orange-500",
    limit: 3,
    cards: [
      {
        id: "c6",
        title: "API integracao Slack",
        labels: [{ name: "Backend", color: "bg-indigo-500" }],
        assignees: [{ name: "Bruno", avatar: "bruno" }],
        comments: 4,
        attachments: 1,
        priority: "medium",
      },
    ]
  },
  {
    id: "done",
    title: "Concluido",
    color: "bg-green-500",
    cards: [
      {
        id: "c7",
        title: "Setup ambiente staging",
        labels: [{ name: "DevOps", color: "bg-gray-500" }],
        assignees: [{ name: "Diana", avatar: "diana" }],
        comments: 2,
        attachments: 0,
      },
    ]
  },
]

export function KanbanChat() {
  const [columns, setColumns] = useState(initialColumns)
  const [showNewCardModal, setShowNewCardModal] = useState(false)
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [draggedCard, setDraggedCard] = useState<{ cardId: string; fromColumn: string } | null>(null)

  const handleAddCard = (columnId: string) => {
    setSelectedColumn(columnId)
    setShowNewCardModal(true)
  }

  const getPriorityIndicator = (priority?: Card["priority"]) => {
    if (!priority) return null
    const colors = {
      low: "bg-slate-400",
      medium: "bg-yellow-500",
      high: "bg-orange-500",
      urgent: "bg-red-500 animate-pulse",
    }
    return <div className={cn("h-1 w-full rounded-t-xl", colors[priority])} />
  }

  const isOverLimit = (column: Column) => {
    return column.limit ? column.cards.length >= column.limit : false
  }

  const getDueDateStatus = (dueDate?: string) => {
    if (!dueDate) return null
    const today = new Date()
    const due = new Date(dueDate)
    const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    if (diff < 0) return { text: "Atrasado", color: "text-red-500 bg-red-500/20" }
    if (diff === 0) return { text: "Hoje", color: "text-orange-500 bg-orange-500/20" }
    if (diff <= 2) return { text: `${diff}d`, color: "text-yellow-500 bg-yellow-500/20" }
    return { text: `${diff}d`, color: "text-muted-foreground bg-secondary" }
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-1 flex-col bg-background">
        {/* Header */}
        <div className="p-2 pb-0">
          <div className="flex items-center justify-between rounded-2xl bg-card px-4 py-3 shadow-sm ring-1 ring-border/30">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20">
                <Columns3 className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <h1 className="font-semibold text-foreground">Kanban Board</h1>
                <p className="text-xs text-muted-foreground">Visualize e gerencie tarefas</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl bg-secondary/80 px-3 py-1.5">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-32 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <Button variant="outline" size="sm" className="rounded-xl">
                <Filter className="mr-1 h-4 w-4" />
                Filtros
              </Button>
              <div className="flex items-center rounded-xl bg-secondary/50 p-1">
                <button className="rounded-lg bg-card p-1.5 shadow-sm">
                  <Columns3 className="h-4 w-4 text-foreground" />
                </button>
                <button className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground">
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Board */}
        <div className="flex flex-1 gap-3 overflow-x-auto p-4">
          {columns.map((column) => (
            <div
              key={column.id}
              className="flex w-72 shrink-0 flex-col rounded-2xl bg-card/50 ring-1 ring-border/30"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedCard && draggedCard.fromColumn !== column.id) {
                  setColumns(prev => {
                    const newCols = [...prev]
                    const fromCol = newCols.find(c => c.id === draggedCard.fromColumn)
                    const toCol = newCols.find(c => c.id === column.id)
                    if (fromCol && toCol) {
                      const idx = fromCol.cards.findIndex(c => c.id === draggedCard.cardId)
                      if (idx > -1) {
                        const [card] = fromCol.cards.splice(idx, 1)
                        toCol.cards.push(card)
                      }
                    }
                    return newCols
                  })
                  setDraggedCard(null)
                }
              }}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center gap-2">
                  <div className={cn("h-3 w-3 rounded-full", column.color)} />
                  <span className="font-semibold text-foreground">{column.title}</span>
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-medium",
                    isOverLimit(column) ? "bg-red-500/20 text-red-500" : "bg-secondary text-muted-foreground"
                  )}>
                    {column.cards.length}{column.limit ? `/${column.limit}` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleAddCard(column.id)}
                    className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Cards */}
              <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 pb-3">
                {column.cards
                  .filter(card => searchQuery === "" || card.title.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((card) => {
                    const dueStatus = getDueDateStatus(card.dueDate)
                    return (
                      <div
                        key={card.id}
                        draggable
                        onDragStart={() => setDraggedCard({ cardId: card.id, fromColumn: column.id })}
                        onDragEnd={() => setDraggedCard(null)}
                        className={cn(
                          "group cursor-grab rounded-xl bg-card shadow-sm ring-1 ring-border/30 transition-all hover:ring-primary/30 active:cursor-grabbing",
                          draggedCard?.cardId === card.id && "opacity-50"
                        )}
                      >
                        {getPriorityIndicator(card.priority)}
                        <div className="p-3">
                          {card.labels.length > 0 && (
                            <div className="mb-2 flex flex-wrap gap-1">
                              {card.labels.map((label, idx) => (
                                <span key={idx} className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium text-white", label.color)}>
                                  {label.name}
                                </span>
                              ))}
                            </div>
                          )}
                          <h3 className="mb-2 text-sm font-medium text-foreground">{card.title}</h3>
                          {card.description && (
                            <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">{card.description}</p>
                          )}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {dueStatus && (
                                <span className={cn("flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[10px] font-medium", dueStatus.color)}>
                                  <Clock className="h-3 w-3" />
                                  {dueStatus.text}
                                </span>
                              )}
                              {card.comments > 0 && (
                                <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                                  <MessageSquare className="h-3 w-3" />
                                  {card.comments}
                                </span>
                              )}
                              {card.attachments > 0 && (
                                <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                                  <Paperclip className="h-3 w-3" />
                                  {card.attachments}
                                </span>
                              )}
                            </div>
                            {card.assignees.length > 0 && (
                              <div className="flex -space-x-2">
                                {card.assignees.slice(0, 3).map((assignee, idx) => (
                                  <Tooltip key={idx}>
                                    <TooltipTrigger>
                                      <Avatar className="h-6 w-6 ring-2 ring-card">
                                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${assignee.avatar}`} />
                                        <AvatarFallback>{assignee.name[0]}</AvatarFallback>
                                      </Avatar>
                                    </TooltipTrigger>
                                    <TooltipContent>{assignee.name}</TooltipContent>
                                  </Tooltip>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                <button
                  onClick={() => handleAddCard(column.id)}
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border/50 py-4 text-sm text-muted-foreground transition-all hover:border-primary/50 hover:text-foreground"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar
                </button>
              </div>
            </div>
          ))}

          <div className="flex w-72 shrink-0 items-start">
            <button className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border/50 py-4 text-muted-foreground transition-all hover:border-primary/50 hover:bg-card/50 hover:text-foreground">
              <Plus className="h-5 w-5" />
              Adicionar Coluna
            </button>
          </div>
        </div>

        {/* Modal */}
        {showNewCardModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-card p-6 shadow-2xl ring-1 ring-border/30">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Novo Card</h3>
                <button onClick={() => setShowNewCardModal(false)} className="rounded-xl p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Titulo</label>
                  <input type="text" placeholder="Digite o titulo" className="w-full rounded-xl bg-input px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Descricao</label>
                  <textarea placeholder="Descreva a tarefa..." rows={3} className="w-full resize-none rounded-xl bg-input px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Prioridade</label>
                    <select className="w-full rounded-xl bg-input px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                      <option value="">Nenhuma</option>
                      <option value="low">Baixa</option>
                      <option value="medium">Media</option>
                      <option value="high">Alta</option>
                      <option value="urgent">Urgente</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Data Limite</label>
                    <input type="date" className="w-full rounded-xl bg-input px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowNewCardModal(false)}>Cancelar</Button>
                  <Button className="flex-1 rounded-xl">Criar Card</Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}
