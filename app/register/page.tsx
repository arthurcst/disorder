"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { MessageCircle, Eye, EyeOff, ArrowRight, Loader2, Check, X } from "lucide-react"
import { useChatStore } from "@/lib/store/chat-store"

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const setNicknameInStore = useChatStore((s) => s.setNickname)
  
  // Form fields
  const [nickname, setNickname] = useState("")
  const [tag, setTag] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [age, setAge] = useState("")
  const [phone, setPhone] = useState("")
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Password validation
  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    match: password === confirmPassword && password.length > 0,
  }

  const isPasswordValid = Object.values(passwordChecks).every(Boolean)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (step === 1) {
      if (!nickname || !tag) {
        setError("Preencha seu nickname e tag")
        return
      }
      if (tag.length !== 4 || !/^\d+$/.test(tag)) {
        setError("A tag deve ter exatamente 4 numeros")
        return
      }
      setStep(2)
      return
    }

    if (step === 2) {
      if (!email || !password || !confirmPassword) {
        setError("Preencha todos os campos")
        return
      }
      if (!isPasswordValid) {
        setError("A senha nao atende aos requisitos")
        return
      }
      setStep(3)
      return
    }

    if (step === 3) {
      if (!age || parseInt(age) < 13) {
        setError("Voce precisa ter pelo menos 13 anos")
        return
      }
      if (!acceptTerms) {
        setError("Voce precisa aceitar os termos de servico")
        return
      }

      setIsLoading(true)
      await new Promise(resolve => setTimeout(resolve, 1500))
      setNicknameInStore(nickname.trim())
      router.push("/servers")
    }
  }

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 2) return numbers
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Background gradient effect */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-1/4 -right-1/4 h-[600px] w-[600px] rounded-full bg-accent/5 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/25">
              <MessageCircle className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Nexus</h1>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="mb-6 flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all",
                  step >= s 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-secondary text-muted-foreground"
                )}>
                  {step > s ? <Check className="h-4 w-4" /> : s}
                </div>
                {s < 3 && (
                  <div className={cn(
                    "h-0.5 w-8 transition-colors",
                    step > s ? "bg-primary" : "bg-secondary"
                  )} />
                )}
              </div>
            ))}
          </div>

          {/* Form Card */}
          <div className="rounded-3xl bg-card p-8 shadow-xl ring-1 ring-border/50">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-foreground">
                {step === 1 && "Crie sua identidade"}
                {step === 2 && "Seguranca da conta"}
                {step === 3 && "Informacoes finais"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {step === 1 && "Escolha como os outros vao te ver"}
                {step === 2 && "Proteja sua conta com uma senha forte"}
                {step === 3 && "So mais alguns detalhes"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              {/* Step 1: Nickname and Tag */}
              {step === 1 && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Nickname
                    </label>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      className="w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="SeuNome"
                      maxLength={20}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      {nickname.length}/20 caracteres
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Tag (4 numeros)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-semibold text-muted-foreground">#</span>
                      <input
                        type="text"
                        value={tag}
                        onChange={(e) => setTag(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        className="w-24 rounded-xl bg-input px-4 py-3 text-center font-mono text-lg tracking-widest text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="0000"
                        maxLength={4}
                      />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Seu identificador completo sera: <span className="font-medium text-foreground">{nickname || "Nickname"}#{tag || "0000"}</span>
                    </p>
                  </div>
                </>
              )}

              {/* Step 2: Email and Password */}
              {step === 2 && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="seu@email.com"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Senha
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl bg-input px-4 py-3 pr-12 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="Crie uma senha forte"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    
                    {/* Password Requirements */}
                    <div className="mt-3 space-y-1">
                      {[
                        { key: "length", label: "Minimo 8 caracteres" },
                        { key: "uppercase", label: "Uma letra maiuscula" },
                        { key: "lowercase", label: "Uma letra minuscula" },
                        { key: "number", label: "Um numero" },
                      ].map(({ key, label }) => (
                        <div key={key} className="flex items-center gap-2 text-xs">
                          <div className={cn(
                            "flex h-4 w-4 items-center justify-center rounded-full",
                            passwordChecks[key as keyof typeof passwordChecks] 
                              ? "bg-green-500/20 text-green-500" 
                              : "bg-secondary text-muted-foreground"
                          )}>
                            {passwordChecks[key as keyof typeof passwordChecks] 
                              ? <Check className="h-2.5 w-2.5" /> 
                              : <X className="h-2.5 w-2.5" />}
                          </div>
                          <span className={cn(
                            passwordChecks[key as keyof typeof passwordChecks] 
                              ? "text-green-500" 
                              : "text-muted-foreground"
                          )}>{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Confirmar Senha
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={cn(
                        "w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2",
                        confirmPassword && (passwordChecks.match ? "ring-2 ring-green-500/50" : "ring-2 ring-destructive/50")
                      )}
                      placeholder="Confirme sua senha"
                    />
                    {confirmPassword && !passwordChecks.match && (
                      <p className="mt-1 text-xs text-destructive">As senhas nao coincidem</p>
                    )}
                  </div>
                </>
              )}

              {/* Step 3: Age, Phone, Terms */}
              {step === 3 && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Idade
                    </label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="Sua idade"
                      min={13}
                      max={120}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Voce precisa ter pelo menos 13 anos
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Telefone (opcional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(formatPhone(e.target.value))}
                      className="w-full rounded-xl bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="(00) 00000-0000"
                      maxLength={15}
                    />
                  </div>

                  <div className="rounded-xl bg-secondary/30 p-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <div className="pt-0.5">
                        <input
                          type="checkbox"
                          checked={acceptTerms}
                          onChange={(e) => setAcceptTerms(e.target.checked)}
                          className="hidden"
                        />
                        <div className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-md border-2 transition-colors",
                          acceptTerms 
                            ? "border-primary bg-primary text-primary-foreground" 
                            : "border-muted-foreground"
                        )}>
                          {acceptTerms && <Check className="h-3 w-3" />}
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        Li e aceito os{" "}
                        <Link href="/terms" className="font-medium text-primary hover:underline">
                          Termos de Servico
                        </Link>{" "}
                        e a{" "}
                        <Link href="/privacy" className="font-medium text-primary hover:underline">
                          Politica de Privacidade
                        </Link>
                      </span>
                    </label>
                  </div>
                </>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-2">
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(step - 1)}
                    className="flex-1 rounded-xl py-6"
                  >
                    Voltar
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className={cn(
                    "gap-2 rounded-xl py-6 text-base font-medium",
                    step === 1 ? "w-full" : "flex-1"
                  )}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Criando conta...
                    </>
                  ) : step === 3 ? (
                    <>
                      Criar conta
                      <ArrowRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Continuar
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </form>

            {/* Login Link */}
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Ja tem uma conta?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Entrar
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
