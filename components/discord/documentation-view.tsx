"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { 
  FileText, 
  Plus, 
  MessageSquare,
  Bell,
  BellOff,
  Download,
  ChevronRight,
  Clock,
  User,
  X,
  Send,
  Tag,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowLeft
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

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
  status: "open" | "resolved" | "in-progress"
  tags: string[]
  replies: ThreadReply[]
  isSubscribed: boolean
}

const statusConfig = {
  open: { label: "Aberto", color: "bg-orange-500", icon: AlertCircle },
  "in-progress": { label: "Em Andamento", color: "bg-blue-500", icon: HelpCircle },
  resolved: { label: "Resolvido", color: "bg-green-500", icon: CheckCircle2 }
}

const initialThreads: Thread[] = [
  {
    id: "1",
    title: "Como configurar variáveis de ambiente no Vercel?",
    description: "Estou tendo dificuldades para configurar as variáveis de ambiente no projeto. Quando faço deploy, as variáveis não são reconhecidas.",
    authorId: "joao",
    author: "João Backend",
    avatar: "joao",
    timestamp: "há 2 horas",
    status: "resolved",
    tags: ["Vercel", "Deploy", "Environment"],
    isSubscribed: true,
    replies: [
      {
        id: "r1",
        authorId: "lucas",
        author: "Lucas Dev",
        avatar: "lucas",
        content: "Você precisa adicionar as variáveis no painel do Vercel em Settings > Environment Variables. Lembre-se de fazer redeploy depois!",
        timestamp: "há 1 hora"
      },
      {
        id: "r2",
        authorId: "joao",
        author: "João Backend",
        avatar: "joao",
        content: "Funcionou! Obrigado pela ajuda.",
        timestamp: "há 45 minutos"
      }
    ]
  },
  {
    id: "2",
    title: "Erro de CORS ao chamar API externa",
    description: "Ao tentar fazer uma requisição para uma API externa, recebo erro de CORS. Já tentei adicionar headers mas não funcionou.",
    authorId: "maria",
    author: "Maria Frontend",
    avatar: "maria",
    timestamp: "há 5 horas",
    status: "in-progress",
    tags: ["API", "CORS", "Frontend"],
    isSubscribed: false,
    replies: [
      {
        id: "r3",
        authorId: "pedro",
        author: "Pedro DevOps",
        avatar: "pedro",
        content: "Tente usar uma API Route do Next.js como proxy. Assim você contorna o CORS fazendo a requisição server-side.",
        timestamp: "há 3 horas"
      }
    ]
  },
  {
    id: "3",
    title: "Melhor prática para autenticação com Next.js 15",
    description: "Qual é a melhor abordagem para implementar autenticação no Next.js 15? Devo usar NextAuth, Clerk ou implementar do zero?",
    authorId: "ana",
    author: "Ana Designer",
    avatar: "ana",
    timestamp: "há 1 dia",
    status: "open",
    tags: ["Auth", "Next.js", "Security"],
    isSubscribed: true,
    replies: []
  }
]

export function DocumentationView() {
  const [threads, setThreads] = useState<Thread[]>(initialThreads)
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null)
  const [showNewThread, setShowNewThread] = useState(false)
  const [newThreadTitle, setNewThreadTitle] = useState("")
  const [newThreadDescription, setNewThreadDescription] = useState("")
  const [newThreadTags, setNewThreadTags] = useState("")
  const [replyContent, setReplyContent] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")

  const toggleSubscription = (threadId: string) => {
    setThreads(threads.map(t => 
      t.id === threadId ? { ...t, isSubscribed: !t.isSubscribed } : t
    ))
    if (selectedThread?.id === threadId) {
      setSelectedThread({ ...selectedThread, isSubscribed: !selectedThread.isSubscribed })
    }
  }

  const createThread = () => {
    if (!newThreadTitle || !newThreadDescription) return
    
    const newThread: Thread = {
      id: Date.now().toString(),
      title: newThreadTitle,
      description: newThreadDescription,
      authorId: "current-user",
      author: "DevUser",
      avatar: "currentUser",
      timestamp: "agora",
      status: "open",
      tags: newThreadTags.split(",").map(t => t.trim()).filter(Boolean),
      isSubscribed: true,
      replies: []
    }
    
    setThreads([newThread, ...threads])
    setNewThreadTitle("")
    setNewThreadDescription("")
    setNewThreadTags("")
    setShowNewThread(false)
  }

  const addReply = () => {
    if (!selectedThread || !replyContent) return
    
    const newReply: ThreadReply = {
      id: Date.now().toString(),
      authorId: "current-user",
      author: "DevUser",
      avatar: "currentUser",
      content: replyContent,
      timestamp: "agora"
    }
    
    const updatedThread = {
      ...selectedThread,
      replies: [...selectedThread.replies, newReply]
    }
    
    setThreads(threads.map(t => t.id === selectedThread.id ? updatedThread : t))
    setSelectedThread(updatedThread)
    setReplyContent("")
  }

  const exportThread = (thread: Thread) => {
    const exportData = {
      title: thread.title,
      description: thread.description,
      author: thread.author,
      status: thread.status,
      tags: thread.tags,
      createdAt: thread.timestamp,
      replies: thread.replies.map(r => ({
        author: r.author,
        content: r.content,
        timestamp: r.timestamp
      }))
    }
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `thread-${thread.id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filteredThreads = filterStatus === "all" 
    ? threads 
    : threads.filter(t => t.status === filterStatus)

  const updateThreadStatus = (threadId: string, status: "open" | "resolved" | "in-progress") => {
    setThreads(threads.map(t => t.id === threadId ? { ...t, status } : t))
    if (selectedThread?.id === threadId) {
      setSelectedThread({ ...selectedThread, status })
    }
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-1 flex-col bg-background">
        {/* Header */}
        <div className="p-2 pb-0">
          <div className="flex items-center justify-between rounded-2xl bg-card px-4 py-2.5 shadow-sm ring-1 ring-border/30">
            <div className="flex items-center gap-2">
              {selectedThread ? (
                <>
                  <button 
                    onClick={() => setSelectedThread(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <span className="font-semibold text-foreground">Thread</span>
                </>
              ) : (
                <>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/20">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-semibold text-foreground">Documentação</span>
                  <div className="mx-1 h-5 w-px bg-border/50" />
                  <span className="text-sm text-muted-foreground">Fórum de problemas e soluções</span>
                </>
              )}
            </div>
            
            <div className="flex items-center gap-1">
              {!selectedThread && (
                <>
                  {/* Filter */}
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="rounded-xl bg-secondary px-3 py-1.5 text-xs text-foreground focus:outline-none"
                  >
                    <option value="all">Todos</option>
                    <option value="open">Abertos</option>
                    <option value="in-progress">Em Andamento</option>
                    <option value="resolved">Resolvidos</option>
                  </select>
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
                </>
              )}
              {selectedThread && (
                <>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button 
                        onClick={() => toggleSubscription(selectedThread.id)}
                        className={cn(
                          "rounded-xl p-2 transition-all hover:bg-secondary",
                          selectedThread.isSubscribed ? "text-primary" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {selectedThread.isSubscribed ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>{selectedThread.isSubscribed ? "Cancelar Alerta" : "Ativar Alerta"}</TooltipContent>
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
                </>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* New Thread Form */}
          {showNewThread && !selectedThread && (
            <div className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-border/30">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Nova Thread</h3>
                <button 
                  onClick={() => setShowNewThread(false)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  value={newThreadTitle}
                  onChange={(e) => setNewThreadTitle(e.target.value)}
                  placeholder="Título do problema ou pergunta"
                  className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <textarea
                  value={newThreadDescription}
                  onChange={(e) => setNewThreadDescription(e.target.value)}
                  placeholder="Descreva o problema em detalhes..."
                  rows={4}
                  className="w-full resize-none rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <input
                  type="text"
                  value={newThreadTags}
                  onChange={(e) => setNewThreadTags(e.target.value)}
                  placeholder="Tags (separadas por vírgula)"
                  className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <Button onClick={createThread} className="w-full rounded-xl">
                  Criar Thread
                </Button>
              </div>
            </div>
          )}

          {/* Thread List */}
          {!selectedThread && (
            <div className="space-y-2">
              {filteredThreads.map((thread) => {
                const StatusIcon = statusConfig[thread.status].icon
                
                return (
                  <button
                    key={thread.id}
                    onClick={() => setSelectedThread(thread)}
                    className="group w-full rounded-2xl bg-card p-4 text-left ring-1 ring-border/30 transition-all hover:ring-primary/30"
                  >
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-full",
                          statusConfig[thread.status].color
                        )}>
                          <StatusIcon className="h-3.5 w-3.5 text-white" />
                        </div>
                        <h4 className="font-semibold text-foreground line-clamp-1">{thread.title}</h4>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </div>
                    
                    <p className="mb-3 text-sm text-muted-foreground line-clamp-2">{thread.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${thread.avatar}`} />
                          <AvatarFallback>{thread.author[0]}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-muted-foreground">{thread.author}</span>
                        <span className="text-xs text-muted-foreground/60">{thread.timestamp}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {thread.replies.length}
                        </div>
                        {thread.isSubscribed && (
                          <Bell className="h-3.5 w-3.5 text-primary" />
                        )}
                      </div>
                    </div>
                    
                    {thread.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {thread.tags.map((tag) => (
                          <span 
                            key={tag} 
                            className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}

          {/* Thread Detail */}
          {selectedThread && (
            <div className="space-y-4">
              {/* Thread Header */}
              <div className="rounded-2xl bg-card p-4 ring-1 ring-border/30">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-foreground">{selectedThread.title}</h2>
                  <select
                    value={selectedThread.status}
                    onChange={(e) => updateThreadStatus(selectedThread.id, e.target.value as any)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium text-white",
                      statusConfig[selectedThread.status].color
                    )}
                  >
                    <option value="open">Aberto</option>
                    <option value="in-progress">Em Andamento</option>
                    <option value="resolved">Resolvido</option>
                  </select>
                </div>
                
                <p className="mb-4 text-sm text-foreground">{selectedThread.description}</p>
                
                <div className="flex items-center gap-3">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedThread.avatar}`} />
                    <AvatarFallback>{selectedThread.author[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-foreground">{selectedThread.author}</span>
                  <span className="text-xs text-muted-foreground">{selectedThread.timestamp}</span>
                </div>
                
                {selectedThread.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {selectedThread.tags.map((tag) => (
                      <span 
                        key={tag} 
                        className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        <Tag className="h-3 w-3" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Replies */}
              <div className="space-y-2">
                <h3 className="px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Respostas ({selectedThread.replies.length})
                </h3>
                
                {selectedThread.replies.length === 0 ? (
                  <div className="rounded-2xl bg-card/50 p-6 text-center">
                    <MessageSquare className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">Nenhuma resposta ainda. Seja o primeiro a ajudar!</p>
                  </div>
                ) : (
                  selectedThread.replies.map((reply) => (
                    <div key={reply.id} className="rounded-2xl bg-card p-4 ring-1 ring-border/30">
                      <div className="mb-2 flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.avatar}`} />
                          <AvatarFallback>{reply.author[0]}</AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium text-foreground">{reply.author}</span>
                        <span className="text-xs text-muted-foreground">{reply.timestamp}</span>
                      </div>
                      <p className="text-sm text-foreground">{reply.content}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Reply Input */}
              <div className="rounded-2xl bg-card p-3 ring-1 ring-border/30">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Escreva uma resposta..."
                    className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                    onKeyDown={(e) => e.key === "Enter" && addReply()}
                  />
                  <Button 
                    size="sm" 
                    className="h-8 rounded-xl"
                    onClick={addReply}
                    disabled={!replyContent}
                  >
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
