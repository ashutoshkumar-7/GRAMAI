"use client"

import { Mic } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/lib/useTranslation"

interface VoiceButtonProps {
  onStateChange?: (state: string) => void
}

export function VoiceButton({ onStateChange }: VoiceButtonProps) {
  const router = useRouter()
  const { translate: getText } = useTranslation()

  return (
    <button
      onClick={() => router.push("/chat?voice=true")}
      className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:scale-105 hover:shadow-xl active:scale-95"
      aria-label={getText("startVoiceChat")}
    >
      <Mic className="h-7 w-7" strokeWidth={2} />
    </button>
  )
}