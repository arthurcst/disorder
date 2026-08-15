"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { 
  Megaphone, 
  Plus, 
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  MoreHorizontal,
  X,
  Send,
  Image as ImageIcon,
  Video,
  Calendar,
  MapPin,
  ThumbsUp,
  PartyPopper,
  Smile
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

interface PostComment {
  id: string
  authorId: string
  author: string
  avatar: string
  content: string
  timestamp: string
  likes: number
}

interface Post {
  id: string
  authorId: string
  author: string
  avatar: string
  role: string
  content: string
  timestamp: string
  image?: string
  video?: string
  eventDate?: string
  eventLocation?: string
  reactions: { emoji: string; count: number; reacted: boolean }[]
  comments: PostComment[]
  isFavorited: boolean
}

const initialPosts: Post[] = [
  {
    id: "1",
    authorId: "pedro",
    author: "Pedro DevOps",
    avatar: "pedro",
    role: "Admin",
    content: "Atenção time! Semana que vem teremos recesso de Carnaval. A empresa estará fechada de segunda a quarta-feira. Aproveitem o descanso e voltem com energia renovada!",
    timestamp: "há 2 horas",
    eventDate: "24-26 de Fevereiro",
    reactions: [
      { emoji: "🎉", count: 15, reacted: true },
      { emoji: "❤️", count: 8, reacted: false },
      { emoji: "👍", count: 12, reacted: false },
    ],
    comments: [
      {
        id: "c1",
        authorId: "lucas",
        author: "Lucas Dev",
        avatar: "lucas",
        content: "Ótima notícia! Já estava precisando de um descanso.",
        timestamp: "há 1 hora",
        likes: 3
      },
      {
        id: "c2",
        authorId: "ana",
        author: "Ana Designer",
        avatar: "ana",
        content: "Bom carnaval para todos!",
        timestamp: "há 45 minutos",
        likes: 5
      }
    ],
    isFavorited: true
  },
  {
    id: "2",
    authorId: "maria",
    author: "Maria Frontend",
    avatar: "maria",
    role: "Tech Lead",
    content: "Temos o prazer de anunciar que nosso projeto atingiu a marca de 1 milhão de usuários ativos! Isso é mérito de cada um de vocês. Parabéns pelo trabalho incrível!",
    timestamp: "há 1 dia",
    image: "celebration",
    reactions: [
      { emoji: "🚀", count: 32, reacted: false },
      { emoji: "🔥", count: 25, reacted: true },
      { emoji: "👏", count: 28, reacted: false },
      { emoji: "❤️", count: 20, reacted: false },
    ],
    comments: [
      {
        id: "c3",
        authorId: "joao",
        author: "João Backend",
        avatar: "joao",
        content: "Isso é incrível! Muito orgulho de fazer parte dessa equipe.",
        timestamp: "há 20 horas",
        likes: 12
      }
    ],
    isFavorited: true
  },
  {
    id: "3",
    authorId: "pedro",
    author: "Pedro DevOps",
    avatar: "pedro",
    role: "Admin",
    content: "Lembrete: Amanhã teremos nossa reunião mensal de alinhamento às 14h. A participação é obrigatória. Vamos discutir os resultados do trimestre e planos para o próximo.",
    timestamp: "há 3 dias",
    eventDate: "28 de Março, 14:00",
    eventLocation: "Sala de Reuniões Virtual",
    reactions: [
      { emoji: "👍", count: 18, reacted: false },
      { emoji: "📝", count: 5, reacted: false },
    ],
    comments: [],
    isFavorited: false
  }
]

const reactionEmojis = ["👍", "❤️", "🎉", "🚀", "🔥", "👏", "😍", "💯"]

export function PostsView() {
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [showNewPost, setShowNewPost] = useState(false)
  const [newPostContent, setNewPostContent] = useState("")
  const [newPostEventDate, setNewPostEventDate] = useState("")
  const [newPostEventLocation, setNewPostEventLocation] = useState("")
  const [expandedComments, setExpandedComments] = useState<string[]>([])
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({})
  const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null)

  const toggleFavorite = (postId: string) => {
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, isFavorited: !p.isFavorited } : p
    ))
  }

  const toggleComments = (postId: string) => {
    setExpandedComments(prev => 
      prev.includes(postId) 
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    )
  }

  const addReaction = (postId: string, emoji: string) => {
    setPosts(posts.map(p => {
      if (p.id !== postId) return p
      
      const existingReaction = p.reactions.find(r => r.emoji === emoji)
      if (existingReaction) {
        return {
          ...p,
          reactions: p.reactions.map(r => 
            r.emoji === emoji 
              ? { ...r, count: r.reacted ? r.count - 1 : r.count + 1, reacted: !r.reacted }
              : r
          )
        }
      } else {
        return {
          ...p,
          reactions: [...p.reactions, { emoji, count: 1, reacted: true }]
        }
      }
    }))
    setShowReactionPicker(null)
  }

  const addComment = (postId: string) => {
    const content = commentInputs[postId]
    if (!content) return
    
    const newComment: PostComment = {
      id: Date.now().toString(),
      authorId: "current-user",
      author: "DevUser",
      avatar: "currentUser",
      content,
      timestamp: "agora",
      likes: 0
    }
    
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
    ))
    setCommentInputs({ ...commentInputs, [postId]: "" })
  }

  const createPost = () => {
    if (!newPostContent) return
    
    const newPost: Post = {
      id: Date.now().toString(),
      authorId: "current-user",
      author: "DevUser",
      avatar: "currentUser",
      role: "Membro",
      content: newPostContent,
      timestamp: "agora",
      eventDate: newPostEventDate || undefined,
      eventLocation: newPostEventLocation || undefined,
      reactions: [],
      comments: [],
      isFavorited: false
    }
    
    setPosts([newPost, ...posts])
    setNewPostContent("")
    setNewPostEventDate("")
    setNewPostEventLocation("")
    setShowNewPost(false)
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-1 flex-col bg-background">
        {/* Header */}
        <div className="p-2 pb-0">
          <div className="flex items-center justify-between rounded-2xl bg-card px-4 py-2.5 shadow-sm ring-1 ring-border/30">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-nitro/20">
                <Megaphone className="h-4 w-4 text-nitro" />
              </div>
              <span className="font-semibold text-foreground">Posts</span>
              <div className="mx-1 h-5 w-px bg-border/50" />
              <span className="text-sm text-muted-foreground">Comunicados e novidades</span>
            </div>
            
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => setShowNewPost(true)}
                    className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Novo Post</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* New Post Form */}
          {showNewPost && (
            <div className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-border/30">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Novo Post</h3>
                <button 
                  onClick={() => setShowNewPost(false)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3">
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Escreva seu comunicado..."
                  rows={4}
                  className="w-full resize-none rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="flex gap-2">
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      Data do evento (opcional)
                    </div>
                    <input
                      type="text"
                      value={newPostEventDate}
                      onChange={(e) => setNewPostEventDate(e.target.value)}
                      placeholder="Ex: 28 de Março, 14:00"
                      className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      Local (opcional)
                    </div>
                    <input
                      type="text"
                      value={newPostEventLocation}
                      onChange={(e) => setNewPostEventLocation(e.target.value)}
                      placeholder="Ex: Sala de Reuniões"
                      className="w-full rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
                          <ImageIcon className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>Adicionar Imagem</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
                          <Video className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>Adicionar Vídeo</TooltipContent>
                    </Tooltip>
                  </div>
                  <Button onClick={createPost} className="rounded-xl">
                    Publicar
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Posts List */}
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="rounded-2xl bg-card ring-1 ring-border/30 overflow-hidden">
                {/* Post Header */}
                <div className="p-4 pb-0">
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.avatar}`} />
                        <AvatarFallback>{post.author[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{post.author}</span>
                          <span className="rounded-full bg-nitro/20 px-2 py-0.5 text-[10px] font-medium text-nitro">
                            {post.role}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">{post.timestamp}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button 
                            onClick={() => toggleFavorite(post.id)}
                            className={cn(
                              "rounded-lg p-1.5 transition-all",
                              post.isFavorited 
                                ? "text-yellow-500" 
                                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                            )}
                          >
                            <Bookmark className={cn("h-4 w-4", post.isFavorited && "fill-current")} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>{post.isFavorited ? "Remover dos Favoritos" : "Favoritar"}</TooltipContent>
                      </Tooltip>
                      <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Post Content */}
                  <p className="mb-3 text-sm text-foreground whitespace-pre-wrap">{post.content}</p>

                  {/* Event Info */}
                  {(post.eventDate || post.eventLocation) && (
                    <div className="mb-3 flex flex-wrap gap-3 rounded-xl bg-secondary/50 p-3">
                      {post.eventDate && (
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span className="text-foreground">{post.eventDate}</span>
                        </div>
                      )}
                      {post.eventLocation && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-accent" />
                          <span className="text-foreground">{post.eventLocation}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Post Image */}
                  {post.image && (
                    <div className="mb-3 overflow-hidden rounded-xl bg-muted">
                      <div className="flex aspect-video items-center justify-center">
                        <div className="text-center text-muted-foreground">
                          <PartyPopper className="mx-auto mb-2 h-16 w-16" />
                          <p className="text-sm">Imagem de celebração</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Reactions */}
                <div className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    {post.reactions.map((reaction, i) => (
                      <button
                        key={i}
                        onClick={() => addReaction(post.id, reaction.emoji)}
                        className={cn(
                          "flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm transition-all",
                          reaction.reacted 
                            ? "border-primary/50 bg-primary/10" 
                            : "border-border bg-secondary/50 hover:border-primary/30"
                        )}
                      >
                        <span>{reaction.emoji}</span>
                        <span className="text-xs text-muted-foreground">{reaction.count}</span>
                      </button>
                    ))}
                    
                    {/* Add Reaction */}
                    <div className="relative">
                      <button
                        onClick={() => setShowReactionPicker(showReactionPicker === post.id ? null : post.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-secondary/50 text-muted-foreground transition-all hover:border-primary/30 hover:text-foreground"
                      >
                        <Smile className="h-3.5 w-3.5" />
                      </button>
                      
                      {showReactionPicker === post.id && (
                        <div className="absolute bottom-full left-0 mb-2 flex gap-1 rounded-xl bg-card p-2 shadow-lg ring-1 ring-border/30">
                          {reactionEmojis.map((emoji) => (
                            <button
                              key={emoji}
                              onClick={() => addReaction(post.id, emoji)}
                              className="rounded-lg p-1.5 text-lg hover:bg-secondary"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 border-t border-border/30 px-2 py-1">
                  <button 
                    onClick={() => toggleComments(post.id)}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-sm transition-all",
                      expandedComments.includes(post.id) 
                        ? "text-primary" 
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    )}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Comentários ({post.comments.length})
                  </button>
                  <button className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-sm text-muted-foreground transition-all hover:bg-secondary/50 hover:text-foreground">
                    <Share2 className="h-4 w-4" />
                    Compartilhar
                  </button>
                </div>

                {/* Comments Section */}
                {expandedComments.includes(post.id) && (
                  <div className="border-t border-border/30 p-4">
                    {post.comments.length > 0 && (
                      <div className="mb-3 space-y-3">
                        {post.comments.map((comment) => (
                          <div key={comment.id} className="flex gap-2">
                            <Avatar className="h-7 w-7 shrink-0">
                              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.avatar}`} />
                              <AvatarFallback>{comment.author[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 rounded-xl bg-secondary/50 px-3 py-2">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-foreground">{comment.author}</span>
                                <span className="text-[10px] text-muted-foreground">{comment.timestamp}</span>
                              </div>
                              <p className="text-sm text-foreground">{comment.content}</p>
                              <button className="mt-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                                <ThumbsUp className="h-3 w-3" />
                                {comment.likes > 0 && comment.likes}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Comment Input */}
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser" />
                        <AvatarFallback>DU</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-1 items-center gap-2 rounded-xl bg-input px-3 py-1.5">
                        <input
                          type="text"
                          value={commentInputs[post.id] || ""}
                          onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                          placeholder="Escreva um comentário..."
                          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                          onKeyDown={(e) => e.key === "Enter" && addComment(post.id)}
                        />
                        <button 
                          onClick={() => addComment(post.id)}
                          className="text-muted-foreground hover:text-primary"
                          disabled={!commentInputs[post.id]}
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
