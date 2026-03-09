"use client"

import { useState, useEffect } from "react"
import { Globe } from "lucide-react"
import { translations } from "@/lib/translations"

interface Language {
  code: string
  name: string
  nativeName: string
}

const languages: Language[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi", nativeName: "हिंदी" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
]

interface LanguageSelectorProps {
  onSelect: (language: Language) => void
  isOpen: boolean
  onClose: () => void
  isOnboarding?: boolean
  currentLanguage?: string | null
}

export function LanguageSelector({ onSelect, isOpen, onClose, isOnboarding = false, currentLanguage = "en" }: LanguageSelectorProps) {
  const [activeButton, setActiveButton] = useState<string | null>(null)

  // if a language is already selected, pre‑highlight its button
  useEffect(() => {
    if (currentLanguage) {
      setActiveButton(currentLanguage)
    }
  }, [currentLanguage])
  const [isExiting, setIsExiting] = useState(false)

  if (!isOpen && !isExiting) return null

  const handleSelect = (language: Language) => {
    setActiveButton(language.code)
    setIsExiting(true)
    setTimeout(() => {
      onSelect(language)
      onClose()
      setIsExiting(false)
      setActiveButton(null)
    }, 400)
  }

  const handleClose = () => {
    if (isOnboarding) return // Can't close during onboarding
    setIsExiting(true)
    setTimeout(() => {
      onClose()
      setIsExiting(false)
    }, 300)
  }

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-background transition-opacity duration-300 ${
        isExiting ? "opacity-0" : "opacity-100"
      }`}
      onClick={handleClose}
    >
      <div 
        className={`mx-4 w-full max-w-[340px] rounded-[32px] bg-card/90 p-8 shadow-2xl backdrop-blur-xl transition-all duration-300 ${
          isExiting ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
        style={{
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.5) inset"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent">
            <Globe className="h-7 w-7 text-primary" strokeWidth={2} />
          </div>
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground">
              {translations[currentLanguage as any ?? "en"].selectLanguageTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {translations[currentLanguage as any ?? "en"].selectLanguageSubtitle}
            </p>
          </div>
        </div>
        
        {/* 2x3 Grid Layout */}
        <div className="grid grid-cols-3 gap-x-4 gap-y-6">
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => handleSelect(language)}
              className="group flex flex-col items-center gap-2 transition-all duration-200"
            >
              <div 
                className={`relative flex h-[72px] w-[72px] items-center justify-center rounded-full bg-accent text-primary transition-all duration-200 group-hover:scale-105 group-active:scale-95 ${
                  activeButton === language.code 
                    ? "scale-110 ring-4 ring-primary/30" 
                    : ""
                }`}
              >
                <span className="text-lg font-semibold">{language.nativeName.charAt(0)}</span>
                {/* Ripple effect on selection */}
                {activeButton === language.code && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
                )}
              </div>
              <span className="text-sm font-medium text-foreground">{language.nativeName}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
