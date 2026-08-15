"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { 
  FolderGit2, 
  Folder, 
  FolderOpen,
  Link2, 
  Plus, 
  ExternalLink,
  ChevronDown,
  Pencil,
  Trash2,
  GripVertical,
  Search,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
  favicon?: string
}

interface LinkFolder {
  id: string
  name: string
  color: string
  links: LinkItem[]
}

const initialFolders: LinkFolder[] = [
  {
    id: "docs",
    name: "Documentação",
    color: "bg-blue-500",
    links: [
      { id: "1", title: "Next.js Docs", url: "https://nextjs.org/docs", description: "Documentação oficial do Next.js" },
      { id: "2", title: "React Docs", url: "https://react.dev", description: "Documentação oficial do React" },
      { id: "3", title: "Tailwind CSS", url: "https://tailwindcss.com/docs", description: "Utilitários CSS" },
    ]
  },
  {
    id: "tools",
    name: "Ferramentas",
    color: "bg-emerald-500",
    links: [
      { id: "4", title: "Figma", url: "https://figma.com", description: "Design colaborativo" },
      { id: "5", title: "Linear", url: "https://linear.app", description: "Gerenciamento de projetos" },
      { id: "6", title: "Vercel", url: "https://vercel.com", description: "Deploy e hosting" },
    ]
  },
  {
    id: "repos",
    name: "Repositórios",
    color: "bg-purple-500",
    links: [
      { id: "7", title: "Projeto Principal", url: "https://github.com/team/main-project", description: "Repositório principal do projeto" },
      { id: "8", title: "Design System", url: "https://github.com/team/design-system", description: "Componentes compartilhados" },
    ]
  },
  {
    id: "apis",
    name: "APIs & Serviços",
    color: "bg-orange-500",
    links: [
      { id: "9", title: "API Docs", url: "https://api.example.com/docs", description: "Documentação da API interna" },
      { id: "10", title: "Postman Collection", url: "https://postman.com/collection/xyz", description: "Coleção de endpoints" },
    ]
  }
]

export function RepositoryChat() {
  const [folders, setFolders] = useState(initialFolders)
  const [expandedFolders, setExpandedFolders] = useState<string[]>(["docs", "tools"])
  const [showNewLink, setShowNewLink] = useState<string | null>(null)
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [newLink, setNewLink] = useState({ title: "", url: "", description: "" })
  const [newFolderName, setNewFolderName] = useState("")

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev =>
      prev.includes(folderId)
        ? prev.filter(id => id !== folderId)
        : [...prev, folderId]
    )
  }

  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    } catch {
      return null
    }
  }

  const filteredFolders = folders.map(folder => ({
    ...folder,
    links: folder.links.filter(link =>
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(folder => folder.links.length > 0 || !searchQuery)

  const handleAddLink = (folderId: string) => {
    if (!newLink.title || !newLink.url) return
    
    setFolders(prev => prev.map(folder => {
      if (folder.id === folderId) {
        return {
          ...folder,
          links: [...folder.links, {
            id: Date.now().toString(),
            ...newLink,
            favicon: getFaviconUrl(newLink.url) || undefined
          }]
        }
      }
      return folder
    }))
    setNewLink({ title: "", url: "", description: "" })
    setShowNewLink(null)
  }

  const handleAddFolder = () => {
    if (!newFolderName) return
    
    const colors = ["bg-blue-500", "bg-emerald-500", "bg-purple-500", "bg-orange-500", "bg-pink-500", "bg-cyan-500"]
    const randomColor = colors[Math.floor(Math.random() * colors.length)]
    
    setFolders(prev => [...prev, {
      id: Date.now().toString(),
      name: newFolderName,
      color: randomColor,
      links: []
    }])
    setNewFolderName("")
    setShowNewFolder(false)
  }

  const handleDeleteLink = (folderId: string, linkId: string) => {
    setFolders(prev => prev.map(folder => {
      if (folder.id === folderId) {
        return {
          ...folder,
          links: folder.links.filter(link => link.id !== linkId)
        }
      }
      return folder
    }))
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-1 flex-col bg-background">
        {/* Header */}
        <div className="p-2 pb-0">
          <div className="flex items-center justify-between rounded-2xl bg-card px-4 py-2.5 shadow-sm ring-1 ring-border/30">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/20">
                <FolderGit2 className="h-4 w-4 text-accent" />
              </div>
              <span className="font-semibold text-foreground">repositório</span>
              <div className="mx-1 h-5 w-px bg-border/50" />
              <span className="text-sm text-muted-foreground">Links importantes do projeto</span>
            </div>
            
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-1.5 rounded-xl bg-secondary/80 px-3 py-1.5">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Buscar links..."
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
                    onClick={() => setShowNewFolder(true)}
                    className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Nova Pasta</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* New Folder Form */}
          {showNewFolder && (
            <div className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-border/30">
              <h4 className="mb-3 text-sm font-semibold text-foreground">Nova Pasta</h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nome da pasta..."
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="flex-1 rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <Button onClick={handleAddFolder} className="rounded-xl">
                  Criar
                </Button>
                <Button variant="ghost" onClick={() => setShowNewFolder(false)} className="rounded-xl">
                  Cancelar
                </Button>
              </div>
            </div>
          )}

          {/* Folders */}
          <div className="flex flex-col gap-3">
            {filteredFolders.map((folder) => {
              const isExpanded = expandedFolders.includes(folder.id)

              return (
                <div 
                  key={folder.id} 
                  className="rounded-2xl bg-card ring-1 ring-border/30 overflow-hidden"
                >
                  {/* Folder Header */}
                  <button
                    onClick={() => toggleFolder(folder.id)}
                    className="flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/30"
                  >
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-xl", folder.color)}>
                      {isExpanded ? (
                        <FolderOpen className="h-4 w-4 text-white" />
                      ) : (
                        <Folder className="h-4 w-4 text-white" />
                      )}
                    </div>
                    <div className="flex-1 text-left">
                      <span className="font-medium text-foreground">{folder.name}</span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {folder.links.length} {folder.links.length === 1 ? "link" : "links"}
                      </span>
                    </div>
                    <div 
                      className="transition-transform duration-200" 
                      style={{ transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}
                    >
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </button>

                  {/* Links */}
                  <div className={cn(
                    "overflow-hidden transition-all duration-200 ease-out",
                    isExpanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
                  )}>
                    <div className="border-t border-border/30 px-2 py-2">
                      {folder.links.map((link) => (
                        <div
                          key={link.id}
                          className="group flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-secondary/30"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary">
                            {getFaviconUrl(link.url) ? (
                              <img 
                                src={getFaviconUrl(link.url)!} 
                                alt="" 
                                className="h-4 w-4"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none'
                                }}
                              />
                            ) : (
                              <Link2 className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <a 
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
                            >
                              {link.title}
                              <ExternalLink className="h-3 w-3 opacity-50" />
                            </a>
                            <p className="truncate text-xs text-muted-foreground">{link.url}</p>
                            {link.description && (
                              <p className="mt-0.5 text-xs text-muted-foreground/70">{link.description}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground">
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>Editar</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button 
                                  onClick={() => handleDeleteLink(folder.id, link.id)}
                                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>Remover</TooltipContent>
                            </Tooltip>
                          </div>
                        </div>
                      ))}

                      {/* Add Link Button */}
                      {showNewLink === folder.id ? (
                        <div className="mt-2 rounded-xl bg-secondary/30 p-3">
                          <input
                            type="text"
                            placeholder="Título do link..."
                            value={newLink.title}
                            onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))}
                            className="mb-2 w-full rounded-lg bg-input px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                          <input
                            type="url"
                            placeholder="https://..."
                            value={newLink.url}
                            onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))}
                            className="mb-2 w-full rounded-lg bg-input px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                          <input
                            type="text"
                            placeholder="Descrição (opcional)..."
                            value={newLink.description}
                            onChange={(e) => setNewLink(prev => ({ ...prev, description: e.target.value }))}
                            className="mb-2 w-full rounded-lg bg-input px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleAddLink(folder.id)} className="rounded-lg">
                              Adicionar
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setShowNewLink(null)} className="rounded-lg">
                              Cancelar
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowNewLink(folder.id)}
                          className="mt-1 flex w-full items-center gap-2 rounded-xl p-2 text-sm text-muted-foreground transition-colors hover:bg-secondary/30 hover:text-foreground"
                        >
                          <Plus className="h-4 w-4" />
                          Adicionar link
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
