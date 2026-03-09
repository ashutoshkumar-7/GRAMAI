"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { t, LanguageCode } from "./translations"

const TranslationContext = createContext<{
  lang: LanguageCode
  translate: (key: string) => string
  setLanguage: (code: LanguageCode) => void
} | null>(null)

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<LanguageCode>("en")

  useEffect(() => {
    const stored = localStorage.getItem("gramai-language") as LanguageCode | null
    if (stored) {
      setLang(stored)
    }
  }, [])

  const translate = (key: string) => t(lang, key)

  const setLanguage = (code: LanguageCode) => {
    setLang(code)
    localStorage.setItem("gramai-language", code)
  }

  return (
    <TranslationContext.Provider value={{ lang, translate, setLanguage }}>
      {children}
    </TranslationContext.Provider>
  )
}

export function useTranslation() {
  const context = useContext(TranslationContext)
  if (!context) {
    throw new Error("useTranslation must be used within TranslationProvider")
  }
  return context
}