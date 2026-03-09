"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, MessageSquare, Trash2, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/lib/useTranslation"

interface Message {
  role: "user" | "assistant"
  content: string
}

interface ChatSession {
  id: string
  title: string
  messages: Message[]
  timestamp: number
}

export default function HistoryPage() {
  const router = useRouter()
  const { translate: getText, lang } = useTranslation()
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [selected, setSelected] = useState<ChatSession | null>(null)

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("gramai-history") || "[]")
    setSessions(data)
  }, [])

  // Get locale for date formatting
  const getLocale = () => {
    switch (lang) {
      case 'hi': return 'hi-IN'
      case 'ta': return 'ta-IN'
      case 'te': return 'te-IN'
      case 'ml': return 'ml-IN'
      case 'kn': return 'kn-IN'
      default: return 'en-IN'
    }
  }

  function formatTime(ts: number) {
    return new Date(ts).toLocaleDateString(getLocale(), {
      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
    })
  }

  function deleteSession(id: string) {
    const updated = sessions.filter(s => s.id !== id)
    setSessions(updated)
    localStorage.setItem("gramai-history", JSON.stringify(updated))
    if (selected?.id === id) setSelected(null)
  }

  function clearAll() {
    setSessions([])
    localStorage.removeItem("gramai-history")
    setSelected(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[375px]">

        {/* Header */}
        <header className="flex items-center justify-between px-6 pb-4 pt-12">
          <div className="flex items-center gap-4">
            <button
              onClick={() => selected ? setSelected(null) : router.push("/")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary transition-transform hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2} />
            </button>
            <div>
              <h1 className="text-[22px] font-bold leading-tight text-foreground">
                {selected ? getText("newChat") : getText("history")}
              </h1>
              <p className="text-sm text-muted-foreground">
                {selected ? formatTime(selected.timestamp) : `${sessions.length} ${getText("conversations")}`}
              </p>
            </div>
          </div>
          {!selected && sessions.length > 0 && (
            <button
              onClick={clearAll}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-primary transition-transform hover:scale-105 active:scale-95"
            >
              <Trash2 className="h-4 w-4" strokeWidth={2} />
            </button>
          )}
        </header>

        <main className="px-6 pb-32">

          {/* Session detail view */}
          {selected && (
            <div className="space-y-4 pt-2">
              {selected.messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-base">
                      🌾
                    </div>
                  )}
                  <div
                    className={`max-w-[78%] rounded-[20px] px-4 py-3 text-[15px] leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-[4px] bg-primary text-primary-foreground"
                        : "rounded-bl-[4px] bg-card text-foreground shadow-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sessions list */}
          {!selected && (
            <>
              {sessions.length === 0 ? (
                <div className="flex flex-col items-center gap-4 pt-16 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
                    <Clock className="h-9 w-9 text-primary" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-[17px] font-semibold text-foreground">{getText("noHistoryYet")}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{getText("historySubtitle")}</p>
                  </div>
                  <button
                    onClick={() => router.push("/chat")}
                    className="mt-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
                  >
                    {getText("newChat")}
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-2">
                  {sessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center gap-3 rounded-[20px] bg-card p-4 shadow-sm"
                    >
                      <button
                        onClick={() => setSelected(session)}
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent">
                          <MessageSquare className="h-5 w-5 text-primary" strokeWidth={2} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-medium text-foreground">{session.title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatTime(session.timestamp)} · {session.messages.length} {getText("messages")}
                          </p>
                        </div>
                      </button>
                      <button
                        onClick={() => deleteSession(session.id)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  )
}