"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { MessageCircle, Zap, Users, Shield } from "lucide-react"

export default function SplashPage() {
  const router = useRouter()
  const [phase, setPhase] = useState(0)
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    // Animation sequence
    const timers = [
      setTimeout(() => setPhase(1), 300),   // Logo appears
      setTimeout(() => setPhase(2), 800),   // Tagline appears
      setTimeout(() => setPhase(3), 1500),  // Features appear
      setTimeout(() => setPhase(4), 2800),  // All visible
      setTimeout(() => setFadeOut(true), 4000), // Start fade out
      setTimeout(() => router.push("/login"), 4500), // Navigate
    ]

    return () => timers.forEach(clearTimeout)
  }, [router])

  return (
    <div className={cn(
      "flex min-h-screen flex-col items-center justify-center bg-background transition-opacity duration-500",
      fadeOut && "opacity-0"
    )}>
      {/* Background gradient effect */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-1/4 -right-1/4 h-[600px] w-[600px] rounded-full bg-accent/5 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center px-4">
        {/* Logo */}
        <div className={cn(
          "mb-8 flex items-center gap-3 transition-all duration-700",
          phase >= 1 ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        )}>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/25">
            <MessageCircle className="h-8 w-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Nexus</h1>
            <p className="text-sm text-muted-foreground">Comunicacao sem limites</p>
          </div>
        </div>

        {/* Tagline */}
        <div className={cn(
          "mb-12 max-w-md text-center transition-all delay-100 duration-700",
          phase >= 2 ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        )}>
          <h2 className="text-xl font-medium text-foreground">
            A nova forma de conectar equipes
          </h2>
          <p className="mt-2 text-muted-foreground">
            Chat, voz, gestao de projetos e muito mais em um so lugar
          </p>
        </div>

        {/* Features */}
        <div className={cn(
          "grid grid-cols-3 gap-6 transition-all duration-700",
          phase >= 3 ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        )}>
          {[
            { icon: Users, label: "Colaboracao", delay: "delay-0" },
            { icon: Zap, label: "Velocidade", delay: "delay-100" },
            { icon: Shield, label: "Seguranca", delay: "delay-200" },
          ].map((feature, i) => (
            <div
              key={i}
              className={cn(
                "flex flex-col items-center gap-2 transition-all duration-500",
                feature.delay,
                phase >= 3 ? "scale-100 opacity-100" : "scale-90 opacity-0"
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-card ring-1 ring-border/50">
                <feature.icon className="h-5 w-5 text-primary" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">{feature.label}</span>
            </div>
          ))}
        </div>

        {/* Loading indicator */}
        <div className={cn(
          "mt-12 flex flex-col items-center gap-3 transition-all duration-500",
          phase >= 4 ? "opacity-100" : "opacity-0"
        )}>
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-2 w-2 animate-pulse rounded-full bg-primary"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">Carregando...</span>
        </div>
      </div>
    </div>
  )
}
