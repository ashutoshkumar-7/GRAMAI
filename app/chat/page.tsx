"use client"

import { useState, useRef, useEffect } from "react"
import { useTranslation } from "@/lib/useTranslation"
import { ArrowLeft, Send, Mic, MicOff, X } from "lucide-react"
import { useRouter } from "next/navigation"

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

export default function ChatPage() {
  const router = useRouter()
  const { translate: getText } = useTranslation()
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [voiceOverlay, setVoiceOverlay] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [voiceStatus, setVoiceStatus] = useState<"idle" | "listening" | "processing">("idle")
  const [micPermission, setMicPermission] = useState<"unknown" | "granted" | "denied">("unknown")
  const [showPermissionModal, setShowPermissionModal] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const recognitionRef = useRef<any>(null)
  const transcriptRef = useRef("")

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  useEffect(() => {
    navigator.permissions?.query({ name: "microphone" as PermissionName }).then((result) => {
      setMicPermission(result.state === "granted" ? "granted" : result.state === "denied" ? "denied" : "unknown")
      result.onchange = () => {
        setMicPermission(result.state === "granted" ? "granted" : result.state === "denied" ? "denied" : "unknown")
      }
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get("voice") === "true") {
      setTimeout(() => handleVoiceClick(), 600)
    }
  }, [])

  function saveToHistory(msgs: Message[]) {
    if (msgs.length < 2) return
    try {
      const existing = JSON.parse(localStorage.getItem("gramai-history") || "[]") as ChatSession[]
      const firstUserMsg = msgs.find(m => m.role === "user")?.content || "Chat"
      const title = firstUserMsg.length > 40 ? firstUserMsg.slice(0, 40) + "..." : firstUserMsg
      const session: ChatSession = {
        id: `chat-${Date.now()}`,
        title,
        messages: msgs,
        timestamp: Date.now(),
      }
      const updated = [session, ...existing].slice(0, 50)
      localStorage.setItem("gramai-history", JSON.stringify(updated))
    } catch (e) {}
  }

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    const userMsg: Message = { role: "user", content: text }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setMessage("")
    if (textareaRef.current) textareaRef.current.style.height = "auto"
    setLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: messages }),
      })
      const data = await res.json()
      const aiMsg: Message = { role: "assistant", content: data.reply }
      const finalMessages = [...updatedMessages, aiMsg]
      setMessages(finalMessages)
      saveToHistory(finalMessages)
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: getText("sorrySomethingWrong")
      }])
    } finally {
      setLoading(false)
    }
  }

  async function handleVoiceClick() {
    if (micPermission === "denied") {
      setShowPermissionModal(true)
      return
    }
    if (micPermission === "unknown") {
      setShowPermissionModal(true)
      return
    }
    startVoice()
  }

  function startVoice() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert("Voice not supported. Please use Chrome browser.")
      return
    }

    transcriptRef.current = ""
    setTranscript("")
    setVoiceOverlay(true)
    setVoiceStatus("listening")
    setIsListening(true)

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = "en-IN"
    recognitionRef.current = recognition

    recognition.onresult = (event: any) => {
      let interim = ""
      let final = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          final += t
          transcriptRef.current = final
        } else {
          interim += t
        }
      }
      setTranscript(final || interim)
      if (final) transcriptRef.current = final
    }

    recognition.onend = () => {
      setIsListening(false)
      setVoiceStatus("processing")
      setTimeout(() => {
        const finalText = transcriptRef.current
        setVoiceOverlay(false)
        setVoiceStatus("idle")
        setTranscript("")
        transcriptRef.current = ""
        if (finalText.trim()) sendMessage(finalText.trim())
      }, 800)
    }

    recognition.onerror = (event: any) => {
      setIsListening(false)
      setVoiceOverlay(false)
      setVoiceStatus("idle")
      setTranscript("")
      transcriptRef.current = ""
      if (event.error === "not-allowed") {
        setMicPermission("denied")
        setShowPermissionModal(true)
      }
    }

    recognition.start()
  }

  function stopVoice() {
    recognitionRef.current?.stop()
  }

  function cancelVoice() {
    recognitionRef.current?.abort()
    setIsListening(false)
    setVoiceOverlay(false)
    setVoiceStatus("idle")
    setTranscript("")
    transcriptRef.current = ""
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage(message)
    }
  }

  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setMessage(e.target.value)
    e.target.style.height = "auto"
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="mx-auto flex w-full max-w-[375px] flex-1 flex-col">

        {/* Header */}
        <header className="flex items-center gap-4 px-6 pb-4 pt-12">
          <button
            onClick={() => { saveToHistory(messages); router.push("/") }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary transition-transform hover:scale-105 active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </button>
          <div>
            <h1 className="text-[22px] font-bold leading-tight text-foreground">{getText("newChat")}</h1>
            <p className="text-sm text-muted-foreground">{getText("askAnythingAboutFarming")}</p>
          </div>
        </header>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto px-4 pb-4">
          {messages.length === 0 && !loading && (
            <div className="flex flex-col items-center gap-4 pt-10 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
                <span className="text-4xl">🌾</span>
              </div>
              <div>
                <p className="text-[17px] font-semibold text-foreground">{getText("howCanIHelpYou")}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {getText("askInLanguages")}
                </p>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                {[getText("bestCropsMonsoon"), getText("treatYellowLeaves"), getText("soilPrepTips"), getText("pestControlNaturally")].map((s) => (
                  <button key={s} onClick={() => setMessage(s)}
                    className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:bg-accent active:scale-95">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4 pt-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-base">🌾</div>
                )}
                <div className={`max-w-[78%] rounded-[20px] px-4 py-3 text-[15px] leading-relaxed ${
                  msg.role === "user"
                    ? "rounded-br-[4px] bg-primary text-primary-foreground"
                    : "rounded-bl-[4px] bg-card text-foreground shadow-sm"
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-base">🌾</div>
                <div className="rounded-[20px] rounded-bl-[4px] bg-card px-5 py-4 shadow-sm">
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "150ms" }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </main>

        {/* Input bar */}
        <div className="sticky bottom-0 bg-background px-4 pb-6 pt-3">
          <div className="flex items-end gap-2 rounded-[24px] border border-border bg-card px-4 py-3 shadow-md">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder={getText("askAnythingPlaceholder")}
              rows={1}
              className="flex-1 resize-none bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
              style={{ maxHeight: "120px", lineHeight: "1.5" }}
            />
            <div className="flex shrink-0 items-center gap-2 pb-0.5">
              <button
                onClick={handleVoiceClick}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-primary transition-transform hover:scale-105 active:scale-95"
              >
                <Mic className="h-4 w-4" strokeWidth={2} />
              </button>
              <button
                onClick={() => sendMessage(message)}
                disabled={!message.trim() || loading}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
              >
                <Send className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            {getText("supportsLanguages")}
          </p>
        </div>

      </div>

      {/* Permission Modal */}
      {showPermissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-8">
          <div className="w-full max-w-[320px] rounded-[28px] bg-card p-6 shadow-xl">
            <div className={`flex h-14 w-14 items-center justify-center rounded-full mx-auto ${
              micPermission === "denied" ? "bg-red-100" : "bg-green-100"
            }`}>
              {micPermission === "denied"
                ? <MicOff className="h-7 w-7 text-red-500" strokeWidth={2} />
                : <Mic className="h-7 w-7 text-primary" strokeWidth={2} />
              }
            </div>

            <h2 className="mt-4 text-center text-[18px] font-bold text-foreground">
              {micPermission === "denied" ? getText("microphoneBlocked") : getText("microphoneAccessNeeded")}
            </h2>

            <p className="mt-2 text-center text-sm text-muted-foreground">
              {micPermission === "denied"
                ? getText("micBlockedDescription")
                : getText("micAccessDescription")}
            </p>

            {micPermission !== "denied" && (
              <button
                onClick={async () => {
                  setShowPermissionModal(false)
                  try {
                    await navigator.mediaDevices.getUserMedia({ audio: true })
                    setMicPermission("granted")
                    startVoice()
                  } catch (err: any) {
                    if (err.name === "NotAllowedError") {
                      setMicPermission("denied")
                    }
                    setShowPermissionModal(true)
                  }
                }}
                className="mt-5 w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {getText("allowMicrophone")}
              </button>
            )}

            <button
              onClick={() => setShowPermissionModal(false)}
              className={`w-full rounded-2xl py-3 text-sm font-medium text-muted-foreground ${
                micPermission !== "denied" ? "mt-2" : "mt-5 border border-border"
              }`}
            >
              {micPermission === "denied" ? getText("okGotIt") : getText("cancelUseText")}
            </button>
          </div>
        </div>
      )}

      {/* Voice Overlay */}
      {voiceOverlay && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm">
          <div className="flex w-full max-w-[375px] flex-col items-center gap-8 px-8">

            <div className="relative flex items-center justify-center">
              {isListening && (
                <>
                  <div className="absolute h-40 w-40 animate-ping rounded-full bg-primary opacity-10" />
                  <div className="absolute h-32 w-32 animate-ping rounded-full bg-primary opacity-15" style={{ animationDelay: "200ms" }} />
                  <div className="absolute h-24 w-24 animate-ping rounded-full bg-primary opacity-20" style={{ animationDelay: "400ms" }} />
                </>
              )}
              <div className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full transition-all ${
                isListening ? "bg-primary shadow-xl shadow-primary/40" : "bg-accent"
              }`}>
                {voiceStatus === "processing"
                  ? <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  : <Mic className={`h-10 w-10 ${isListening ? "text-primary-foreground" : "text-primary"}`} strokeWidth={2} />
                }
              </div>
            </div>

            <div className="text-center">
              <p className="text-[22px] font-bold text-foreground">
                {voiceStatus === "listening" ? getText("listening") : getText("processing")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {voiceStatus === "listening"
                  ? getText("speakInLanguages")
                  : getText("sendingMessage")}
              </p>
            </div>

            {transcript ? (
              <div className="w-full rounded-[20px] bg-card p-4 shadow-sm">
                <p className="text-center text-[15px] text-foreground">{transcript}</p>
              </div>
            ) : (
              voiceStatus === "listening" && (
                <div className="flex gap-1 items-end h-8">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1.5 rounded-full bg-primary animate-bounce"
                      style={{
                        height: `${[16, 28, 20, 32, 16][i]}px`,
                        animationDelay: `${i * 100}ms`
                      }}
                    />
                  ))}
                </div>
              )
            )}

            <div className="flex gap-4">
              {isListening && (
                <button
                  onClick={stopVoice}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
                >
                  <MicOff className="h-7 w-7" strokeWidth={2} />
                </button>
              )}
              <button
                onClick={cancelVoice}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-primary shadow-sm transition-transform hover:scale-105 active:scale-95"
              >
                <X className="h-7 w-7" strokeWidth={2} />
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              {isListening ? getText("tapStopCancel") : ""}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}