"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { 
  ChevronLeft, 
  ChevronRight,
  ChevronDown, 
  Plus, 
  Clock,
  Users,
  X
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
]

interface AgendaEvent {
  id: string
  title: string
  date: Date
  time: string
  participants: { id: string; name: string; avatar: string }[]
  color: string
}

const mockEvents: AgendaEvent[] = [
  {
    id: "1",
    title: "Daily Standup",
    date: new Date(2026, 2, 23),
    time: "09:00",
    participants: [
      { id: "1", name: "Pedro DevOps", avatar: "pedro" },
      { id: "2", name: "Lucas Dev", avatar: "lucas" },
      { id: "3", name: "Maria Frontend", avatar: "maria" },
    ],
    color: "bg-primary"
  },
  {
    id: "2",
    title: "Code Review",
    date: new Date(2026, 2, 23),
    time: "14:00",
    participants: [
      { id: "1", name: "Pedro DevOps", avatar: "pedro" },
      { id: "4", name: "João Backend", avatar: "joao" },
    ],
    color: "bg-accent"
  },
  {
    id: "3",
    title: "Sprint Planning",
    date: new Date(2026, 2, 25),
    time: "10:00",
    participants: [
      { id: "1", name: "Pedro DevOps", avatar: "pedro" },
      { id: "2", name: "Lucas Dev", avatar: "lucas" },
      { id: "5", name: "Ana Designer", avatar: "ana" },
    ],
    color: "bg-nitro"
  },
]

const allMembers = [
  { id: "1", name: "Pedro DevOps", avatar: "pedro" },
  { id: "2", name: "Lucas Dev", avatar: "lucas" },
  { id: "3", name: "Maria Frontend", avatar: "maria" },
  { id: "4", name: "João Backend", avatar: "joao" },
  { id: "5", name: "Ana Designer", avatar: "ana" },
  { id: "6", name: "Carlos Mobile", avatar: "carlos" },
  { id: "7", name: "Beatriz QA", avatar: "beatriz" },
  { id: "8", name: "Rafael Data", avatar: "rafael" },
]

export function CalendarAgenda() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 1))
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date(2026, 2, 23))
  const [showNewEvent, setShowNewEvent] = useState(false)
  const [newEventTitle, setNewEventTitle] = useState("")
  const [newEventTime, setNewEventTime] = useState("10:00")
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([])
  const [isCalendarCollapsed, setIsCalendarCollapsed] = useState(false)
  const [isAgendaCollapsed, setIsAgendaCollapsed] = useState(false)

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    return { firstDay, daysInMonth }
  }

  const { firstDay, daysInMonth } = getDaysInMonth(currentDate)

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const getEventsForDate = (day: number) => {
    return mockEvents.filter(event => {
      return event.date.getDate() === day &&
             event.date.getMonth() === currentDate.getMonth() &&
             event.date.getFullYear() === currentDate.getFullYear()
    })
  }

  const selectedDateEvents = selectedDate 
    ? mockEvents.filter(event => 
        event.date.getDate() === selectedDate.getDate() &&
        event.date.getMonth() === selectedDate.getMonth() &&
        event.date.getFullYear() === selectedDate.getFullYear()
      )
    : []

  const toggleParticipant = (id: string) => {
    setSelectedParticipants(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  const isToday = (day: number) => {
    const today = new Date()
    return day === today.getDate() && 
           currentDate.getMonth() === today.getMonth() && 
           currentDate.getFullYear() === today.getFullYear()
  }

  const isSelected = (day: number) => {
    return selectedDate &&
           day === selectedDate.getDate() &&
           currentDate.getMonth() === selectedDate.getMonth() &&
           currentDate.getFullYear() === selectedDate.getFullYear()
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-col border-b border-border/50 bg-member-bar">
        {/* Calendar Header */}
        <button 
          onClick={() => setIsCalendarCollapsed(!isCalendarCollapsed)}
          className="flex w-full items-center justify-between border-b border-border/30 px-3 py-2 transition-colors hover:bg-secondary/30"
        >
          <div className="flex items-center gap-1">
            <div className="transition-transform duration-200 ease-out" style={{ transform: isCalendarCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }}>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Calendário
            </h3>
          </div>
          {!isCalendarCollapsed && (
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={prevMonth}
                className="rounded p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[100px] text-center text-xs font-medium text-foreground">
                {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
              </span>
              <button
                onClick={nextMonth}
                className="rounded p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </button>

        {/* Calendar Grid with animation */}
        <div className={cn(
          "overflow-hidden transition-all duration-200 ease-out",
          isCalendarCollapsed ? "max-h-0 opacity-0" : "max-h-[300px] opacity-100"
        )}>
        <div className="px-2 py-2">
          {/* Day Headers */}
          <div className="mb-1 grid grid-cols-7 gap-0.5">
            {DAYS.map(day => (
              <div key={day} className="text-center text-[10px] font-medium text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-7" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const events = getEventsForDate(day)
              const hasEvents = events.length > 0

              return (
                <Tooltip key={day}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                      className={cn(
                        "relative flex h-7 w-full items-center justify-center rounded text-xs transition-colors",
                        isToday(day) && "bg-primary text-primary-foreground",
                        isSelected(day) && !isToday(day) && "bg-secondary text-foreground",
                        !isToday(day) && !isSelected(day) && "text-foreground hover:bg-secondary/50",
                      )}
                    >
                      {day}
                      {hasEvents && (
                        <div className="absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5">
                          {events.slice(0, 3).map((event, idx) => (
                            <div
                              key={idx}
                              className={cn("h-1 w-1 rounded-full", event.color)}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  </TooltipTrigger>
                  {hasEvents && (
                    <TooltipContent side="left" className="max-w-[200px]">
                      <div className="flex flex-col gap-1">
                        {events.map(event => (
                          <div key={event.id} className="text-xs">
                            <span className="font-semibold">{event.time}</span> - {event.title}
                          </div>
))}
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>
              )
            })}
          </div>
        </div>
        </div>

        {/* Agenda Section */}
        <div className="border-t border-border/30">
          <div className="flex items-center justify-between px-3 py-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Agenda {selectedDate && `- ${selectedDate.getDate()}/${selectedDate.getMonth() + 1}`}
            </h3>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setShowNewEvent(!showNewEvent)}
                  className="rounded p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {showNewEvent ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </button>
              </TooltipTrigger>
              <TooltipContent side="left" className="text-xs">
                {showNewEvent ? "Cancelar" : "Novo Evento"}
              </TooltipContent>
            </Tooltip>
          </div>

          {/* New Event Form */}
          {showNewEvent && (
            <div className="border-t border-border/30 px-3 py-2">
              <input
                type="text"
                placeholder="Título do evento..."
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                className="mb-2 w-full rounded bg-input px-2 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <div className="mb-2 flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="time"
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                  className="rounded bg-input px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="mb-2">
                <div className="mb-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Users className="h-3 w-3" />
                  Participantes
                </div>
                <div className="flex flex-wrap gap-1">
                  {allMembers.map(member => (
                    <button
                      key={member.id}
                      onClick={() => toggleParticipant(member.id)}
                      className={cn(
                        "rounded-full p-0.5 transition-all",
                        selectedParticipants.includes(member.id) 
                          ? "ring-2 ring-primary" 
                          : "opacity-50 hover:opacity-100"
                      )}
                    >
                      <Avatar className="h-5 w-5">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.avatar}`} />
                        <AvatarFallback className="text-[8px]">{member.name[0]}</AvatarFallback>
                      </Avatar>
                    </button>
                  ))}
                </div>
              </div>
              <Button size="sm" className="h-7 w-full text-xs">
                Criar Evento
              </Button>
            </div>
          )}

          {/* Events List */}
          <div className="max-h-32 overflow-y-auto px-2 pb-2">
            {selectedDateEvents.length === 0 && !showNewEvent ? (
              <p className="px-1 py-2 text-center text-xs text-muted-foreground">
                Nenhum evento nesta data
              </p>
            ) : (
              <div className="flex flex-col gap-1">
                {selectedDateEvents.map(event => (
                  <div
                    key={event.id}
                    className="flex items-start gap-2 rounded-md bg-secondary/30 p-2"
                  >
                    <div className={cn("mt-0.5 h-2 w-2 shrink-0 rounded-full", event.color)} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-medium text-foreground">
                          {event.title}
                        </span>
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          {event.time}
                        </span>
                      </div>
                      <div className="mt-1 flex -space-x-1">
                        {event.participants.slice(0, 4).map(participant => (
                          <Tooltip key={participant.id}>
                            <TooltipTrigger asChild>
                              <Avatar className="h-4 w-4 border border-member-bar">
                                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${participant.avatar}`} />
                                <AvatarFallback className="text-[6px]">{participant.name[0]}</AvatarFallback>
                              </Avatar>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" className="text-xs">
                              {participant.name}
                            </TooltipContent>
                          </Tooltip>
                        ))}
                        {event.participants.length > 4 && (
                          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-muted text-[8px] font-medium text-muted-foreground">
                            +{event.participants.length - 4}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
