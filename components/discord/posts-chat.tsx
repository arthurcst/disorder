"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { 
  Megaphone, 
  Plus, 
  Heart,
  MessageCircle,
  Bookmark,
  BookmarkCheck,
  MoreHorizontal,
  Image as ImageIcon,
  Video,
  X,
  Send,
  ChevronDown,
  Calendar,
  Pin
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface PostComment {
  id: string
  authorId: string
  author: string
  avatar: string
  content: string
  timestamp: string
  likes: number
  liked: boolean
}

interface Post {
  id: string
  authorId: string
  author: string
  avatar: string
  role: string
  content: string
  image?: string
  video?: string
  timestamp: string
  likes: number
  liked: boolean
  favorited: boolean
  pinned: boolean
  comments: PostComment[]
}

const initialPosts: Post[] = [
  {
    id: "1",
    authorId: "pedro",
    author: "Pedro DevOps",
    avatar: "pedro",
    role: "Administrador",
    content: "Comunicado importante: A empresa estará em recesso de fim de ano do dia 23/12 ao dia 02/01. Desejamos a todos boas festas!",
    image: "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?w=800&h=400&fit=crop",
    timestamp: "há 1 dia",
    likes: 24,
    liked: true,
    favorited: true,
    pinned: true,
    comments: [
      {
        id: "c1",
        authorId: "maria",
        author: "Maria Frontend",
        avatar: "maria",
        content: "Boas festas para todos!",
        timestamp: "há 1 dia",
        likes: 5,
        liked: false
      },
      {
        id: "c2",
        authorId: "lucas",
        author: "Lucas Dev",
        avatar: "lucas",
        content: "Finalmente umas férias merecidas!",
        timestamp: "há 23 horas",
        likes: 3,
        liked: true
      }
    ]
  },
  {
    id: "2",
    authorId: "ana",
    author: "Ana Designer",
    avatar: "ana",
    role: "Designer UI/UX",
    content: "Novo design system da empresa está pronto! Depois de 3 meses de trabalho, finalmente temos uma biblioteca de componentes consistente. Confiram o link na bio do projeto.",
    timestamp: "há 3 dias",
    likes: 42,
    liked: false,
    favorited: false,
    pinned: false,
    comments: [
      {
        id: "c3",
        authorId: "joao",
        author: "João Backend",
        avatar: "joao",
        content: "Ficou incrível! Parabéns pelo trabalho.",
        timestamp: "há 3 dias",
        likes: 8,
        liked: true
      }
    ]
  },
  {
    id: "3",
    authorId: "fernanda",
    author: "Fernanda PM",
    avatar: "fernanda",
    role: "Product Manager",
    content: "Lembrete: Amanhã teremos a retrospectiva da sprint às 14h. Por favor, preparem seus feedbacks sobre o que funcionou e o que pode melhorar. Será uma reunião importante para alinharmos os próximos passos.",
    timestamp: "há 5 dias",
    likes: 12,
    liked: false,
    favorited: false,
    pinned: false,
    comments: []
  },
  {
    id: "4",
    authorId: "carlos",
    author: "Carlos Mobile",
    avatar: "carlos",
    role: "Desenvolvedor Mobile",
    content: "Conseguimos! App mobile atingiu 100k downloads na Play Store! Obrigado a todos que contribuíram para esse marco.",
    video: "celebration",
    timestamp: "há 1 semana",
    likes: 87,
    liked: true,
    favorited: true,
    pinned: false,
    comments: [
      {
        id: "c4",
        authorId: "pedro",
        author: "Pedro DevOps",
        avatar: "pedro",
        content: "Parabéns ao time todo! Esse é só o começo.",
        timestamp: "há 1 semana",
        likes: 12,
        liked: false
      },
      {
        id: "c5",
        authorId: "beatriz",
        author: "Beatriz QA",
        avatar: "beatriz",
        content: "O trabalho de qualidade está dando resultado!",
        timestamp: "há 1 semana",
        likes: 6,
        liked: false
      },
      {
        id: "c6",
        authorId: "rafael",
        author: "Rafael Data",
        avatar: "rafael",
        content: "Os números de engajamento estão impressionantes também!",
        timestamp: "há 6 dias",
        likes: 4,
        liked: false
      }
    ]
  }
]

export function PostsChat() {
  const [posts, setPosts] = useState(initialPosts)
  const [showNewPost, setShowNewPost] = useState(false)
  const [newPostContent, setNewPostContent] = useState("")
  const [selectedPostComments, setSelectedPostComments] = useState<string | null>(null)
  const [newComment, setNewComment] = useState("")
  const [filterFavorites, setFilterFavorites] = useState(false)

  const displayedPosts = filterFavorites 
    ? posts.filter(p => p.favorited)
    : posts

  const pinnedPosts = displayedPosts.filter(p => p.pinned)
  const regularPosts = displayedPosts.filter(p => !p.pinned)

  const handleLikePost = (postId: string) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          liked: !post.liked,
          likes: post.liked ? post.likes - 1 : post.likes + 1
        }
      }
      return post
    }))
  }

  const handleFavoritePost = (postId: string) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return { ...post, favorited: !post.favorited }
      }
      return post
    }))
  }

  const handleLikeComment = (postId: string, commentId: string) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: post.comments.map(comment => {
            if (comment.id === commentId) {
              return {
                ...comment,
                liked: !comment.liked,
                likes: comment.liked ? comment.likes - 1 : comment.likes + 1
              }
            }
            return comment
          })
        }
      }
      return post
    }))
  }

  const handleAddComment = (postId: string) => {
    if (!newComment) return
    
    const comment: PostComment = {
      id: Date.now().toString(),
      authorId: "current-user",
      author: "Você",
      avatar: "currentUser",
      content: newComment,
      timestamp: "agora",
      likes: 0,
      liked: false
    }
    
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return { ...post, comments: [...post.comments, comment] }
      }
      return post
    }))
    
    setNewComment("")
  }

  const handleCreatePost = () => {
    if (!newPostContent) return
    
    const post: Post = {
      id: Date.now().toString(),
      authorId: "current-user",
      author: "Você",
      avatar: "currentUser",
      role: "Membro",
      content: newPostContent,
      timestamp: "agora",
      likes: 0,
      liked: false,
      favorited: false,
      pinned: false,
      comments: []
    }
    
    setPosts(prev => [post, ...prev])
    setNewPostContent("")
    setShowNewPost(false)
  }

  const renderPost = (post: Post) => (
    <div 
      key={post.id} 
      className={cn(
        "rounded-2xl bg-card ring-1 ring-border/30 overflow-hidden",
        post.pinned && "ring-primary/50"
      )}
    >
      {/* Post Header */}
      <div className="flex items-start justify-between p-4 pb-0">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-background">
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.avatar}`} />
            <AvatarFallback>{post.author[0]}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">{post.author}</span>
              {post.pinned && (
                <span className="flex items-center gap-1 rounded-md bg-primary/20 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                  <Pin className="h-2.5 w-2.5" />
                  Fixado
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{post.role}</span>
              <span>·</span>
              <span>{post.timestamp}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                onClick={() => handleFavoritePost(post.id)}
                className={cn(
                  "rounded-xl p-2 transition-all",
                  post.favorited
                    ? "text-yellow-500"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {post.favorited ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              </button>
            </TooltipTrigger>
            <TooltipContent>{post.favorited ? "Remover dos favoritos" : "Favoritar"}</TooltipContent>
          </Tooltip>
          <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Post Content */}
      <div className="p-4">
        <p className="whitespace-pre-wrap text-foreground">{post.content}</p>
        
        {/* Image */}
        {post.image && (
          <div className="mt-3 overflow-hidden rounded-xl">
            <img 
              src={post.image} 
              alt="Post image"
              className="h-auto w-full object-cover"
            />
          </div>
        )}
        
        {/* Video placeholder */}
        {post.video && (
          <div className="mt-3 flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-secondary">
            <div className="text-center text-muted-foreground">
              <Video className="mx-auto h-12 w-12 mb-2" />
              <p className="text-sm">Vídeo: {post.video}</p>
            </div>
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="flex items-center justify-between border-t border-border/30 px-4 py-2">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => handleLikePost(post.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm transition-all",
              post.liked
                ? "bg-red-500/10 text-red-500"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Heart className={cn("h-4 w-4", post.liked && "fill-current")} />
            {post.likes}
          </button>
          
          <button 
            onClick={() => setSelectedPostComments(selectedPostComments === post.id ? null : post.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm transition-all",
              selectedPostComments === post.id
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <MessageCircle className="h-4 w-4" />
            {post.comments.length}
          </button>
        </div>
      </div>

      {/* Comments Section */}
      <div className={cn(
        "overflow-hidden transition-all duration-200 ease-out",
        selectedPostComments === post.id ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
      )}>
        <div className="border-t border-border/30 p-4">
          {/* Comments List */}
          {post.comments.length > 0 && (
            <div className="mb-4 flex flex-col gap-3">
              {post.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-7 w-7 shrink-0">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.avatar}`} />
                    <AvatarFallback>{comment.author[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="rounded-xl bg-secondary/50 px-3 py-2">
                      <div className="mb-0.5 flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">{comment.author}</span>
                        <span className="text-[10px] text-muted-foreground">{comment.timestamp}</span>
                      </div>
                      <p className="text-sm text-foreground">{comment.content}</p>
                    </div>
                    <button 
                      onClick={() => handleLikeComment(post.id, comment.id)}
                      className={cn(
                        "mt-1 flex items-center gap-1 text-xs transition-colors",
                        comment.liked
                          ? "text-red-500"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Heart className={cn("h-3 w-3", comment.liked && "fill-current")} />
                      {comment.likes > 0 && comment.likes}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Comment Input */}
          <div className="flex gap-2">
            <Avatar className="h-7 w-7 shrink-0">
              <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser" />
              <AvatarFallback>EU</AvatarFallback>
            </Avatar>
            <div className="flex flex-1 gap-2">
              <input
                type="text"
                placeholder="Escreva um comentário..."
                value={selectedPostComments === post.id ? newComment : ""}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddComment(post.id)}
                className="flex-1 rounded-xl bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <Button 
                size="sm" 
                onClick={() => handleAddComment(post.id)} 
                disabled={!newComment}
                className="rounded-xl"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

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
              <span className="font-semibold text-foreground">posts</span>
              <div className="mx-1 h-5 w-px bg-border/50" />
              <span className="text-sm text-muted-foreground">Comunicados e atualizações</span>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFilterFavorites(!filterFavorites)}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm transition-all",
                  filterFavorites
                    ? "bg-yellow-500/20 text-yellow-500"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Bookmark className="h-4 w-4" />
                Favoritos
              </button>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => setShowNewPost(!showNewPost)}
                    className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground"
                  >
                    {showNewPost ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </button>
                </TooltipTrigger>
                <TooltipContent>{showNewPost ? "Cancelar" : "Novo Post"}</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* New Post Form */}
          {showNewPost && (
            <div className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-border/30">
              <div className="mb-3 flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser" />
                  <AvatarFallback>EU</AvatarFallback>
                </Avatar>
                <div>
                  <span className="font-semibold text-foreground">Você</span>
                  <p className="text-xs text-muted-foreground">Criando um novo post...</p>
                </div>
              </div>
              
              <textarea
                placeholder="O que você quer compartilhar?"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                className="mb-3 h-24 w-full resize-none rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                        <ImageIcon className="h-5 w-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Adicionar imagem</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground">
                        <Video className="h-5 w-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Adicionar vídeo</TooltipContent>
                  </Tooltip>
                </div>
                
                <Button onClick={handleCreatePost} disabled={!newPostContent} className="rounded-xl">
                  Publicar
                </Button>
              </div>
            </div>
          )}

          {/* Pinned Posts */}
          {pinnedPosts.length > 0 && (
            <div className="mb-4">
              <h3 className="mb-2 flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Pin className="h-3 w-3" />
                Fixados
              </h3>
              <div className="flex flex-col gap-4">
                {pinnedPosts.map(renderPost)}
              </div>
            </div>
          )}

          {/* Regular Posts */}
          {regularPosts.length > 0 && (
            <div>
              {pinnedPosts.length > 0 && (
                <h3 className="mb-2 flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  Recentes
                </h3>
              )}
              <div className="flex flex-col gap-4">
                {regularPosts.map(renderPost)}
              </div>
            </div>
          )}

          {displayedPosts.length === 0 && (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              {filterFavorites ? "Nenhum post favorito" : "Nenhum post ainda"}
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
