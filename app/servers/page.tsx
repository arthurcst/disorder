"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { 
  MessageCircle, 
  Plus, 
  ArrowRight, 
  Loader2, 
  Server, 
  Globe,
  Lock,
  Users,
  X,
  Check,
  ChevronRight
} from "lucide-react"

interface ServerItem {
  id: string
  name: string
  ip: string
  members: number
  isOnline: boolean
}

export default function ServersPage() {
  const router = useRouter()
  const [view, setView] = useState<"main" | "join" | "create">("main")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  
  // Join server form
  const [serverIp, setServerIp] = useState("")
  const [serverPassword, setServerPassword] = useState("")
  const [userNickname, setUserNickname] = useState("")
  const [serverFound, setServerFound] = useState<{ name: string; members: number } | null>(null)
  const [checkingServer, setCheckingServer] = useState(false)
  
  // Create server form
  const [newServerName, setNewServerName] = useState("")
  const [newServerPassword, setNewServerPassword] = useState("")
  const [isPrivate, setIsPrivate] = useState(true)
  
  // Mock connected servers
  const [myServers] = useState<ServerItem[]>([
    { id: "1", name: "Amigos do Codigo", ip: "192.168.1.100", members: 24, isOnline: true },
    { id: "2", name: "Equipe Design", ip: "192.168.1.101", members: 8, isOnline: true },
  ])

  const checkServerExists = async () => {
    if (!serverIp) {
      setError("Digite o IP do servidor")
      return
    }
    
    setCheckingServer(true)
    setError("")
    
    // Simula verificacao de servidor
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock: servidor encontrado
    if (serverIp.includes(".")) {
      setServerFound({ name: "Servidor Encontrado", members: Math.floor(Math.random() * 50) + 5 })
    } else {
      setError("Servidor nao encontrado. Verifique o IP e tente novamente.")
      setServerFound(null)
    }
    
    setCheckingServer(false)
  }

  const handleJoinServer = async () => {
    if (!serverFound) return
    if (!userNickname) {
      setError("Defina um apelido para este servidor")
      return
    }
    
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    router.push("/")
  }

  const handleCreateServer = async () => {
    if (!newServerName) {
      setError("Digite o nome do servidor")
      return
    }
    if (isPrivate && !newServerPassword) {
      setError("Servidores privados precisam de senha")
      return
    }
    
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    router.push("/")
  }

  const handleEnterServer = (serverId: string) => {
    router.push("/")
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Background gradient effect */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-1/4 -right-1/4 h-[600px] w-[600px] rounded-full bg-accent/5 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          {/* Logo */}
          <div className="mb-8 flex items-center justify-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/25">
              <MessageCircle className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Nexus</h1>
            </div>
          </div>

          {/* Main View */}
          {view === "main" && (
            <div className="space-y-6">
              {/* My Servers */}
              {myServers.length > 0 && (
                <div className="rounded-3xl bg-card p-6 shadow-xl ring-1 ring-border/50">
                  <h2 className="mb-4 text-lg font-semibold text-foreground">Meus Servidores</h2>
                  <div className="space-y-2">
                    {myServers.map((server) => (
                      <button
                        key={server.id}
                        onClick={() => handleEnterServer(server.id)}
                        className="group flex w-full items-center gap-4 rounded-2xl bg-secondary/30 p-4 transition-all hover:bg-secondary/50"
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <Server className="h-6 w-6" />
                        </div>
                        <div className="flex-1 text-left">
                          <div className="font-semibold text-foreground">{server.name}</div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {server.members} membros
                            </span>
                            <span className="flex items-center gap-1">
                              <div className={cn(
                                "h-2 w-2 rounded-full",
                                server.isOnline ? "bg-green-500" : "bg-gray-500"
                              )} />
                              {server.isOnline ? "Online" : "Offline"}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Join Server */}
                <button
                  onClick={() => setView("join")}
                  className="group flex flex-col items-center gap-4 rounded-3xl bg-card p-8 shadow-xl ring-1 ring-border/50 transition-all hover:ring-primary/50"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                    <Globe className="h-8 w-8 text-primary" />
                  </div>
                  <div className="text-center">
                    <h3 className="font-semibold text-foreground">Entrar em um Servidor</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Conecte-se usando IP e senha
                    </p>
                  </div>
                </button>

                {/* Create Server */}
                <button
                  onClick={() => setView("create")}
                  className="group flex flex-col items-center gap-4 rounded-3xl bg-card p-8 shadow-xl ring-1 ring-border/50 transition-all hover:ring-primary/50"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 transition-colors group-hover:bg-accent/20">
                    <Plus className="h-8 w-8 text-accent" />
                  </div>
                  <div className="text-center">
                    <h3 className="font-semibold text-foreground">Criar Servidor</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Crie seu proprio espaco
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Join Server View */}
          {view === "join" && (
            <div className="rounded-3xl bg-card p-8 shadow-xl ring-1 ring-border/50">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Entrar em um Servidor</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Digite o IP do servidor para conectar
                  </p>
                </div>
                <button
                  onClick={() => { setView("main"); setServerFound(null); setError("") }}
                  className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {error && (
                  <div className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {error}
                  </div>
                )}

                {/* Server IP */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    IP do Servidor
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={serverIp}
                      onChange={(e) => { setServerIp(e.target.value); setServerFound(null) }}
                      className="flex-1 rounded-xl bg-input px-4 py-3 font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="192.168.1.100"
                    />
                    <Button
                      onClick={checkServerExists}
                      disabled={checkingServer}
                      variant="outline"
                      className="rounded-xl px-4"
                    >
                      {checkingServer ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verificar"}
                    </Button>
                  </div>
                </div>

                {/* Server Found */}
                {serverFound && (
                  <div className="rounded-xl bg-green-500/10 p-4 ring-1 ring-green-500/20">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/20">
                        <Check className="h-5 w-5 text-green-500" />
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">{serverFound.name}</div>
                        <div className="text-xs text-muted-foreground">{serverFound.members} membros online</div>
                      </div>
                    </div>
                  </div>
                )}

                {serverFound && (
                  <>
                    {/* Server Password */}
                    <div>
                      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Senha do Servidor (se necessario)
                      </label>
                      <input
                        type="password"
                        value={serverPassword}
                        onChange={(e) => setServerPassword(e.target.value)}
                        className="w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="Senha do servidor"
                      />
                    </div>

                    {/* User Nickname */}
                    <div>
                      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Seu Apelido neste Servidor
                      </label>
                      <input
                        type="text"
                        value={userNickname}
                        onChange={(e) => setUserNickname(e.target.value)}
                        className="w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="Como voce quer ser chamado?"
                      />
                      <p className="mt-1 text-xs text-muted-foreground">
                        Este apelido sera visivel apenas neste servidor
                      </p>
                    </div>

                    <Button
                      onClick={handleJoinServer}
                      disabled={isLoading}
                      className="w-full gap-2 rounded-xl py-6 text-base font-medium"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Conectando...
                        </>
                      ) : (
                        <>
                          Entrar no Servidor
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Create Server View */}
          {view === "create" && (
            <div className="rounded-3xl bg-card p-8 shadow-xl ring-1 ring-border/50">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Criar Servidor</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Configure seu novo servidor
                  </p>
                </div>
                <button
                  onClick={() => { setView("main"); setError("") }}
                  className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {error && (
                  <div className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {error}
                  </div>
                )}

                {/* Server Name */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Nome do Servidor
                  </label>
                  <input
                    type="text"
                    value={newServerName}
                    onChange={(e) => setNewServerName(e.target.value)}
                    className="w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="Meu Servidor Incrivel"
                  />
                </div>

                {/* Privacy Toggle */}
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Privacidade
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsPrivate(true)}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                        isPrivate 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Lock className="h-4 w-4" />
                      Privado
                    </button>
                    <button
                      onClick={() => setIsPrivate(false)}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                        !isPrivate 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Globe className="h-4 w-4" />
                      Publico
                    </button>
                  </div>
                </div>

                {/* Server Password */}
                {isPrivate && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Senha do Servidor
                    </label>
                    <input
                      type="password"
                      value={newServerPassword}
                      onChange={(e) => setNewServerPassword(e.target.value)}
                      className="w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="Crie uma senha para o servidor"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Compartilhe esta senha com quem voce quer convidar
                    </p>
                  </div>
                )}

                {/* Info Box */}
                <div className="rounded-xl bg-secondary/30 p-4">
                  <p className="text-sm text-muted-foreground">
                    Apos criar o servidor, voce recebera um IP unico para compartilhar com sua equipe.
                    {isPrivate && " Apenas pessoas com a senha poderao entrar."}
                  </p>
                </div>

                <Button
                  onClick={handleCreateServer}
                  disabled={isLoading}
                  className="w-full gap-2 rounded-xl py-6 text-base font-medium"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Criando servidor...
                    </>
                  ) : (
                    <>
                      Criar Servidor
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
