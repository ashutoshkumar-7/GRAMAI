"use client"

import { useState, useRef } from "react"
import { useTranslation } from "@/lib/useTranslation"
import { ArrowLeft, Camera, Upload, X, Send, Mic } from "lucide-react"
import { useRouter } from "next/navigation"

interface Message {
  role: "user" | "assistant"
  content: string
  image?: string
}

export default function AIScannerPage() {
  const router = useRouter()
  const { translate: getText } = useTranslation()
  const [image, setImage] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result as string
      setImage(base64)
      analyzeImage(base64, file)
    }
    reader.readAsDataURL(file)
  }

  async function analyzeImage(base64: string, file: File) {
    setAnalyzing(true)
    setMessages([])

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
      })
      const data = await res.json()

      const aiMsg: Message = {
        role: "assistant",
        content: data.analysis,
        image: base64,
      }
      setMessages([aiMsg])
    } catch {
      setMessages([{
        role: "assistant",
        content: getText("sorrySomethingWrong"),
      }])
    } finally {
      setAnalyzing(false)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100)
    }
  }

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    const userMsg: Message = { role: "user", content: text }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setMessage("")
    setLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }])
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: getText("sorrySomethingWrong")
      }])
    } finally {
      setLoading(false)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100)
    }
  }

  function clearImage() {
    setImage(null)
    setImageFile(null)
    setMessages([])
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="mx-auto flex w-full max-w-[375px] flex-1 flex-col">

        {/* Header */}
        <header className="flex items-center gap-4 px-6 pb-4 pt-12">
          <button
            onClick={() => router.push("/")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary transition-transform hover:scale-105 active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </button>
          <div>
            <h1 className="text-[22px] font-bold leading-tight text-foreground">{getText("aiScanner")}</h1>
            <p className="text-sm text-muted-foreground">{getText("aiScannerSubtitle")}</p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 pb-4">

          {/* Empty state — no image yet */}
          {!image && !analyzing && (
            <div className="flex flex-col items-center gap-6 pt-8 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-accent">
                <Camera className="h-12 w-12 text-primary" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-[18px] font-semibold text-foreground">{getText("scanPlantOrCrop")}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {getText("scanDescription")}
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex w-full gap-3">
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex flex-1 flex-col items-center gap-2 rounded-[24px] bg-primary px-4 py-5 text-primary-foreground transition-opacity hover:opacity-90 active:scale-95"
                >
                  <Camera className="h-7 w-7" strokeWidth={2} />
                  <span className="text-sm font-semibold">{getText("takePhoto")}</span>
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-1 flex-col items-center gap-2 rounded-[24px] bg-accent px-4 py-5 text-primary transition-all hover:opacity-90 active:scale-95"
                >
                  <Upload className="h-7 w-7" strokeWidth={2} />
                  <span className="text-sm font-semibold">{getText("uploadImage")}</span>
                </button>
              </div>

              {/* Tips */}
              <div className="w-full rounded-[24px] bg-[#E9EDC9] p-5 text-left">
                <p className="text-sm font-medium text-primary mb-2">{getText("tipsForBestResults")}</p>
                <ul className="space-y-1 text-sm text-foreground">
                  <li>{getText("tipCloseUp")}</li>
                  <li>{getText("tipWellLit")}</li>
                  <li>{getText("tipWholePlant")}</li>
                </ul>
              </div>
            </div>
          )}

          {/* Analyzing state */}
          {analyzing && (
            <div className="flex flex-col items-center gap-6 pt-8 text-center">
              {image && (
                <div className="w-full overflow-hidden rounded-[24px]">
                  <img src={image} alt="Scanning" className="w-full object-cover max-h-48" />
                </div>
              )}
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                </div>
                <p className="text-[17px] font-semibold text-foreground">{getText("analyzingImage")}</p>
                <p className="text-sm text-muted-foreground">{getText("identifyingCrops")}</p>
              </div>
            </div>
          )}

          {/* Image + Chat */}
          {image && !analyzing && messages.length > 0 && (
            <div className="flex flex-col gap-4 pt-2">

              {/* Scanned image with clear button */}
              <div className="relative w-full overflow-hidden rounded-[24px]">
                <img src={image} alt="Scanned" className="w-full object-cover max-h-52" />
                <button
                  onClick={clearImage}
                  className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition-opacity hover:opacity-80"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
                <div className="absolute bottom-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  {getText("analyzed")}
                </div>
              </div>

              {/* Chat messages */}
              <div className="space-y-4">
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

              {/* Scan another button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border border-border py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {getText("scanAnotherImage")}
              </button>
            </div>
          )}

        </main>

        {/* Input bar — only show after image is analyzed */}
        {image && !analyzing && messages.length > 0 && (
          <div className="sticky bottom-0 bg-background px-4 pb-6 pt-3">
            <div className="flex items-end gap-2 rounded-[24px] border border-border bg-card px-4 py-3 shadow-md">
              <textarea
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value)
                  e.target.style.height = "auto"
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage(message)
                  }
                }}
                placeholder={getText("askAboutPlant")}
                rows={1}
                className="flex-1 resize-none bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
                style={{ maxHeight: "120px", lineHeight: "1.5" }}
              />
              <button
                onClick={() => sendMessage(message)}
                disabled={!message.trim() || loading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
              >
                <Send className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              {getText("askFollowUp")}
            </p>
          </div>
        )}

      </div>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}