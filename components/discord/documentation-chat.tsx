"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { 
  FileText, 
  Plus, 
  MessageSquare,
  Bell,
  BellOff,
  ChevronDown,
  ChevronRight,
  Download,
  Search,
  X,
  Clock,
  Tag,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Send,
  MoreHorizontal
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type ThreadStatus = "open" | "resolved" | "in-progress"

interface ThreadReply {
  id: string
  authorId: string
  author: string
  avatar: string
  content: string
  timestamp: string
}

interface Thread {
  id: string
  title: string
  description: string
  authorId: string
  author: string
  avatar: string
  timestamp: string
  status: ThreadStatus
  tags: string[]
  replies: ThreadReply[]
  subscribed: boolean
}

const initialThreads: Thread[] = [
  {
    id: "1",
    title: "Como configurar autenticação com NextAuth?",
    description: "Estou tentando implementar login social com Google e GitHub no projeto. Qual é a melhor abordagem para configurar o NextAuth.js com múltiplos providers?",
    authorId: "joao",
    author: "João Backend",
    avatar: "joao",
    timestamp: "há 2 dias",
    status: "resolved",
    tags: ["auth", "nextauth", "configuração"],
    subscribed: true,
    replies: [
      {
        id: "r1",
        authorId: "lucas",
        author: "Lucas Dev",
        avatar: "lucas",
        content: "Você precisa primeiro instalar o next-auth e configurar os providers no arquivo [...nextauth].ts. Vou compartilhar um exemplo.",
        timestamp: "há 2 dias"
      },
      {
        id: "r2",
        authorId: "pedro",
        author: "Pedro DevOps",
        avatar: "pedro",
        content: "Lembre de adicionar as variáveis de ambiente GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET no .env.local",
        timestamp: "há 1 dia"
      },
      {
        id: "r3",
        authorId: "joao",
        author: "João Backend",
        avatar: "joao",
        content: "Funcionou! Obrigado pela ajuda. Vou marcar como resolvido.",
        timestamp: "há 1 dia"
      }
    ]
  },
  {
    id: "2",
    title: "Bug: Imagens não carregam em produção",
    description: "As imagens do componente Gallery não estão carregando no ambiente de produção da Vercel, mas funcionam perfeitamente em desenvolvimento. O console mostra erro 404.",
    authorId: "ana",
    author: "Ana Designer",
    avatar: "ana",
    timestamp: "há 1 dia",
    status: "in-progress",
    tags: ["bug", "imagens", "produção"],
    subscribed: true,
    replies: [
      {
        id: "r4",
        authorId: "carlos",
        author: "Carlos Mobile",
        avatar: "carlos",
        content: "Verifica se o next.config.js tem o domínio das imagens configurado em images.domains",
        timestamp: "há 1 dia"
      }
    ]
  },
  {
    id: "3",
    title: "Sugestão: Implementar dark mode automático",
    description: "Seria interessante adicionar a opção de dark mode seguir as preferências do sistema operacional do usuário. Podemos usar prefers-color-scheme.",
    authorId: "rafael",
    author: "Rafael Data",
    avatar: "rafael",
    timestamp: "há 3 dias",
    status: "open",
    tags: ["feature", "dark-mode", "ux"],
    subscribed: false,
    replies: []
  }
]

const statusConfig = {
  open: { label: "Aberto", icon: HelpCircle, color: "text-blue-500", bg: "bg-blue-500/10" },
  "in-progress": { label: "Em Andamento", icon: AlertCircle, color: "text-orange-500", bg: "bg-orange-500/10" },
  resolved: { label: "Resolvido", icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10" }
}

export function DocumentationChat() {
  const [threads, setThreads] = useState(initialThreads)
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null)
  const [showNewThread, setShowNewThread] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<ThreadStatus | "all">("all")
  const [newReply, setNewReply] = useState("")
  const [newThread, setNewThread] = useState({ title: "", description: "", tags: "" })

  const filteredThreads = threads.filter(thread => {
    const matchesSearch = thread.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         thread.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         thread.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = filterStatus === "all" || thread.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const handleCreateThread = () => {
    if (!newThread.title || !newThread.description) return
    
    const thread: Thread = {
      id: Date.now().toString(),
      title: newThread.title,
      description: newThread.description,
      authorId: "current-user",
      author: "Você",
      avatar: "currentUser",
      timestamp: "agora",
      status: "open",
      tags: newThread.tags.split(",").map(t => t.trim()).filter(Boolean),
      subscribed: true,
      replies: []
    }
    
    setThreads(prev => [thread, ...prev])
    setNewThread({ title: "", description: "", tags: "" })
    setShowNewThread(false)
  }

  const handleAddReply = () => {
    if (!selectedThread || !newReply) return
    
    const reply: ThreadReply = {
      id: Date.now().toString(),
      authorId: "current-user",
      author: "Você",
      avatar: "currentUser",
      content: newReply,
      timestamp: "agora"
    }
    
    setThreads(prev => prev.map(thread => {
      if (thread.id === selectedThread.id) {
        return { ...thread, replies: [...thread.replies, reply] }
      }
      return thread
    }))
    
    setSelectedThread(prev => prev ? { ...prev, replies: [...prev.replies, reply] } : null)
    setNewReply("")
  }

  const toggleSubscription = (threadId: string) => {
    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        return { ...thread, subscribed: !thread.subscribed }
      }
      return thread
    }))
    if (selectedThread?.id === threadId) {
      setSelectedThread(prev => prev ? { ...prev, subscribed: !prev.subscribed } : null)
    }
  }

  const updateStatus = (threadId: string, status: ThreadStatus) => {
    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        return { ...thread, status }
      }
      return thread
    }))
    if (selectedThread?.id === threadId) {
      setSelectedThread(prev => prev ? { ...prev, status } : null)
    }
  }

  const exportThread = (thread: Thread) => {
    const exportData = {
      id: thread.id,
      title: thread.title,
      description: thread.description,
      author: thread.author,
      timestamp: thread.timestamp,
      status: thread.status,
      tags: thread.tags,
      replies: thread.replies.map(r => ({
        author: r.author,
        content: r.content,
        timestamp: r.timestamp
      })),
      exportedAt: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `thread-${thread.id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-1 flex-col bg-background">
        {/* Header */}
        <div className="p-2 pb-0">
          <div className="flex items-center justify-between rounded-2xl bg-card px-4 py-2.5 shadow-sm ring-1 ring-border/30">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/20">
                <FileText className="h-4 w-4 text-primary" />
              </div>
              <span className="font-semibold text-foreground">documentação</span>
              <div className="mx-1 h-5 w-px bg-border/50" />
              <span className="text-sm text-muted-foreground">Fórum de problemas e soluções</span>
            </div>
            
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-1.5 rounded-xl bg-secondary/80 px-3 py-1.5">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Buscar threads..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-32 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")}>
                    <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                  </button>
                )}
              </div>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => setShowNewThread(true)}
                    className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Nova Thread</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 px-4 pt-3">
          <span className="text-xs text-muted-foreground">Filtrar:</span>
          {(["all", "open", "in-progress", "resolved"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-medium transition-all",
                filterStatus === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {status === "all" ? "Todos" : statusConfig[status].label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Thread List */}
          <div className={cn(
            "flex flex-col border-r border-border/30 overflow-y-auto transition-all",
            selectedThread ? "w-80" : "flex-1"
          )}>
            {/* New Thread Form */}
            {showNewThread && (
              <div className="border-b border-border/30 p-4">
                <h4 className="mb-3 text-sm font-semibold text-foreground">Nova Thread</h4>
                <input
                  type="text"
                  placeholder="Título..."
                  value={newThread.title}
                  onChange={(e) => setNewThread(prev => ({ ...prev, title: e.target.value }))}
                  className="mb-2 w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <textarea
                  placeholder="Descreva o problema ou sugestão..."
                  value={newThread.description}
                  onChange={(e) => setNewThread(prev => ({ ...prev, description: e.target.value }))}
                  className="mb-2 h-24 w-full resize-none rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <input
                  type="text"
                  placeholder="Tags (separadas por vírgula)..."
                  value={newThread.tags}
                  onChange={(e) => setNewThread(prev => ({ ...prev, tags: e.target.value }))}
                  className="mb-3 w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="flex gap-2">
                  <Button onClick={handleCreateThread} className="rounded-xl">
                    Criar Thread
                  </Button>
                  <Button variant="ghost" onClick={() => setShowNewThread(false)} className="rounded-xl">
                    Cancelar
                  </Button>
                </div>
              </div>
            )}

            {/* Threads */}
            <div className="flex-1 p-2">
              {filteredThreads.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                  Nenhuma thread encontrada
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredThreads.map((thread) => {
                    const StatusIcon = statusConfig[thread.status].icon
                    const isSelected = selectedThread?.id === thread.id

                    return (
                      <button
                        key={thread.id}
                        onClick={() => setSelectedThread(thread)}
                        className={cn(
                          "flex flex-col items-start rounded-2xl p-3 text-left transition-all",
                          isSelected
                            ? "bg-primary/10 ring-1 ring-primary/50"
                            : "bg-card ring-1 ring-border/30 hover:bg-secondary/30"
                        )}
                      >
                        <div className="mb-2 flex w-full items-start justify-between">
                          <div className={cn(
                            "flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-medium",
                            statusConfig[thread.status].bg,
                            statusConfig[thread.status].color
                          )}>
                            <StatusIcon className="h-3 w-3" />
                            {statusConfig[thread.status].label}
                          </div>
                          {thread.subscribed && (
                            <Bell className="h-3.5 w-3.5 text-primary" />
                          )}
                        </div>
                        
                        <h4 className="mb-1 line-clamp-2 text-sm font-medium text-foreground">
                          {thread.title}
                        </h4>
                        
                        <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">
                          {thread.description}
                        </p>
                        
                        <div className="flex w-full items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-5 w-5">
                              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${thread.avatar}`} />
                              <AvatarFallback>{thread.author[0]}</AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-muted-foreground">{thread.author}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MessageSquare className="h-3 w-3" />
                            {thread.replies.length}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Thread Detail */}
          {selectedThread && (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Thread Header */}
              <div className="border-b border-border/30 p-4">
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-2">
                      <div className={cn(
                        "flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-medium",
                        statusConfig[selectedThread.status].bg,
                        statusConfig[selectedThread.status].color
                      )}>
                        {(() => {
                          const StatusIcon = statusConfig[selectedThread.status].icon
                          return <StatusIcon className="h-3 w-3" />
                        })()}
                        {statusConfig[selectedThread.status].label}
                      </div>
                      <span className="text-xs text-muted-foreground">{selectedThread.timestamp}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">{selectedThread.title}</h3>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button 
                          onClick={() => toggleSubscription(selectedThread.id)}
                          className={cn(
                            "rounded-xl p-2 transition-all",
                            selectedThread.subscribed
                              ? "bg-primary/20 text-primary"
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                          )}
                        >
                          {selectedThread.subscribed ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {selectedThread.subscribed ? "Desativar notificações" : "Ativar notificações"}
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button 
                          onClick={() => exportThread(selectedThread)}
                          className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>Exportar JSON</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button 
                          onClick={() => setSelectedThread(null)}
                          className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>Fechar</TooltipContent>
                    </Tooltip>
                  </div>
                </div>

                {/* Author */}
                <div className="mb-3 flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedThread.avatar}`} />
                    <AvatarFallback>{selectedThread.author[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium text-foreground">{selectedThread.author}</span>
                </div>

                {/* Description */}
                <p className="mb-3 text-sm text-foreground">{selectedThread.description}</p>

                {/* Tags */}
                <div className="mb-3 flex flex-wrap gap-1">
                  {selectedThread.tags.map((tag) => (
                    <span 
                      key={tag}
                      className="flex items-center gap-1 rounded-lg bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Status Change */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Alterar status:</span>
                  {(["open", "in-progress", "resolved"] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => updateStatus(selectedThread.id, status)}
                      className={cn(
                        "rounded-lg px-2 py-1 text-xs font-medium transition-all",
                        selectedThread.status === status
                          ? cn(statusConfig[status].bg, statusConfig[status].color)
                          : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      {statusConfig[status].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Replies */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="flex flex-col gap-3">
                  {selectedThread.replies.map((reply) => (
                    <div key={reply.id} className="flex gap-3">
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.avatar}`} />
                        <AvatarFallback>{reply.author[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 rounded-2xl bg-card p-3 ring-1 ring-border/30">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{reply.author}</span>
                          <span className="text-xs text-muted-foreground">{reply.timestamp}</span>
                        </div>
                        <p className="text-sm text-foreground">{reply.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reply Input */}
              <div className="border-t border-border/30 p-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Escreva uma resposta..."
                    value={newReply}
                    onChange={(e) => setNewReply(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddReply()}
                    className="flex-1 rounded-xl bg-input px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <Button onClick={handleAddReply} className="rounded-xl" disabled={!newReply}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
