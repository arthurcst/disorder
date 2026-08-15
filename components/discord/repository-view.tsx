"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { 
  FolderGit2, 
  Link2, 
  Plus, 
  ChevronDown, 
  ChevronRight,
  ExternalLink,
  Pencil,
  Trash2,
  FolderPlus,
  Globe,
  X,
  GripVertical
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
  favicon?: string
}

interface Folder {
  id: string
  name: string
  links: LinkItem[]
  isExpanded: boolean
}

const initialFolders: Folder[] = [
  {
    id: "docs",
    name: "Documentação",
    isExpanded: true,
    links: [
      { id: "1", title: "Next.js Documentation", url: "https://nextjs.org/docs", description: "Documentação oficial do Next.js" },
      { id: "2", title: "Tailwind CSS", url: "https://tailwindcss.com", description: "Framework CSS utility-first" },
      { id: "3", title: "React Reference", url: "https://react.dev/reference", description: "Referência da API do React" },
    ]
  },
  {
    id: "tools",
    name: "Ferramentas",
    isExpanded: true,
    links: [
      { id: "4", title: "Vercel Dashboard", url: "https://vercel.com/dashboard", description: "Deploy e hosting" },
      { id: "5", title: "GitHub Repository", url: "https://github.com/vercel/next.js", description: "Repositório do projeto" },
      { id: "6", title: "Figma Design System", url: "https://figma.com", description: "Design system do projeto" },
    ]
  },
  {
    id: "apis",
    name: "APIs",
    isExpanded: false,
    links: [
      { id: "7", title: "API Interna", url: "https://api.internal.com/docs", description: "Documentação da API interna" },
      { id: "8", title: "Stripe API", url: "https://stripe.com/docs/api", description: "API de pagamentos" },
    ]
  }
]

export function RepositoryView() {
  const [folders, setFolders] = useState<Folder[]>(initialFolders)
  const [showAddLink, setShowAddLink] = useState(false)
  const [showAddFolder, setShowAddFolder] = useState(false)
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null)
  const [newLinkTitle, setNewLinkTitle] = useState("")
  const [newLinkUrl, setNewLinkUrl] = useState("")
  const [newLinkDescription, setNewLinkDescription] = useState("")
  const [newFolderName, setNewFolderName] = useState("")

  const toggleFolder = (folderId: string) => {
    setFolders(folders.map(f => 
      f.id === folderId ? { ...f, isExpanded: !f.isExpanded } : f
    ))
  }

  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    } catch {
      return null
    }
  }

  const addLink = () => {
    if (!selectedFolder || !newLinkTitle || !newLinkUrl) return
    
    setFolders(folders.map(f => {
      if (f.id === selectedFolder) {
        return {
          ...f,
          links: [...f.links, {
            id: Date.now().toString(),
            title: newLinkTitle,
            url: newLinkUrl,
            description: newLinkDescription
          }]
        }
      }
      return f
    }))
    
    setNewLinkTitle("")
    setNewLinkUrl("")
    setNewLinkDescription("")
    setShowAddLink(false)
  }

  const addFolder = () => {
    if (!newFolderName) return
    
    setFolders([...folders, {
      id: Date.now().toString(),
      name: newFolderName,
      links: [],
      isExpanded: true
    }])
    
    setNewFolderName("")
    setShowAddFolder(false)
  }

  const deleteLink = (folderId: string, linkId: string) => {
    setFolders(folders.map(f => {
      if (f.id === folderId) {
        return {
          ...f,
          links: f.links.filter(l => l.id !== linkId)
        }
      }
      return f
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
              <span className="font-semibold text-foreground">Repositório</span>
              <div className="mx-1 h-5 w-px bg-border/50" />
              <span className="text-sm text-muted-foreground">Links importantes do projeto</span>
            </div>
            
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => setShowAddFolder(true)}
                    className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                  >
                    <FolderPlus className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Nova Pasta</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => setShowAddLink(true)}
                    className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Novo Link</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Add Link Modal */}
          {showAddLink && (
            <div className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-border/30">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Adicionar Link</h3>
                <button 
                  onClick={() => setShowAddLink(false)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Pasta</label>
                  <select
                    value={selectedFolder || ""}
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Selecione uma pasta</option>
                    {folders.map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Título</label>
                  <input
                    type="text"
                    value={newLinkTitle}
                    onChange={(e) => setNewLinkTitle(e.target.value)}
                    placeholder="Nome do link"
                    className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">URL</label>
                  <input
                    type="url"
                    value={newLinkUrl}
                    onChange={(e) => setNewLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Descrição (opcional)</label>
                  <input
                    type="text"
                    value={newLinkDescription}
                    onChange={(e) => setNewLinkDescription(e.target.value)}
                    placeholder="Breve descrição"
                    className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <Button onClick={addLink} className="w-full rounded-xl">
                  Adicionar Link
                </Button>
              </div>
            </div>
          )}

          {/* Add Folder Modal */}
          {showAddFolder && (
            <div className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-border/30">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Nova Pasta</h3>
                <button 
                  onClick={() => setShowAddFolder(false)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Nome da pasta"
                  className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <Button onClick={addFolder} className="w-full rounded-xl">
                  Criar Pasta
                </Button>
              </div>
            </div>
          )}

          {/* Folders and Links */}
          <div className="space-y-3">
            {folders.map((folder) => (
              <div 
                key={folder.id} 
                className="overflow-hidden rounded-2xl bg-card ring-1 ring-border/30"
              >
                {/* Folder Header */}
                <button
                  onClick={() => toggleFolder(folder.id)}
                  className="flex w-full items-center gap-2 px-4 py-3 transition-colors hover:bg-secondary/30"
                >
                  <div className="transition-transform duration-200" style={{ transform: folder.isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <FolderGit2 className="h-4 w-4 text-accent" />
                  <span className="flex-1 text-left font-medium text-foreground">{folder.name}</span>
                  <span className="text-xs text-muted-foreground">{folder.links.length} links</span>
                </button>

                {/* Links */}
                <div className={cn(
                  "overflow-hidden transition-all duration-200",
                  folder.isExpanded ? "max-h-[1000px]" : "max-h-0"
                )}>
                  <div className="border-t border-border/30 p-2">
                    {folder.links.length === 0 ? (
                      <p className="px-3 py-4 text-center text-sm text-muted-foreground">
                        Nenhum link nesta pasta
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {folder.links.map((link) => (
                          <div 
                            key={link.id}
                            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all hover:bg-secondary/50"
                          >
                            {/* Favicon */}
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary">
                              {getFaviconUrl(link.url) ? (
                                <img 
                                  src={getFaviconUrl(link.url)!} 
                                  alt="" 
                                  className="h-5 w-5"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none'
                                    e.currentTarget.nextElementSibling?.classList.remove('hidden')
                                  }}
                                />
                              ) : null}
                              <Globe className={cn("h-4 w-4 text-muted-foreground", getFaviconUrl(link.url) && "hidden")} />
                            </div>

                            {/* Link Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-medium text-foreground">{link.title}</span>
                              </div>
                              {link.description && (
                                <p className="truncate text-xs text-muted-foreground">{link.description}</p>
                              )}
                              <p className="truncate text-[10px] text-muted-foreground/70">{link.url}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <a 
                                    href={link.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                </TooltipTrigger>
                                <TooltipContent>Abrir Link</TooltipContent>
                              </Tooltip>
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
                                    onClick={() => deleteLink(folder.id, link.id)}
                                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>Excluir</TooltipContent>
                              </Tooltip>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
