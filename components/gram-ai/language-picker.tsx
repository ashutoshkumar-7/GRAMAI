"use client"

import { useState, useEffect } from 'react'
import { LanguageSelector } from './language-selector'
import { useTranslation } from '@/lib/useTranslation'

export function LanguagePicker() {
  const { lang: selectedLanguage, translate: getText, setLanguage } = useTranslation()
  const [showLanguageSelector, setShowLanguageSelector] = useState(false)
  const [isFirstVisit, setIsFirstVisit] = useState(true)

  useEffect(() => {
    const hasSelectedLanguage = localStorage.getItem('gramai-language')
    if (!hasSelectedLanguage) {
      setShowLanguageSelector(true)
    } else {
      setIsFirstVisit(false)
    }
  }, [])

  const handleLanguageSelect = (language: { code: string }) => {
    setLanguage(language.code as any)
    setShowLanguageSelector(false)
    setIsFirstVisit(false)
  }

  return (
    <LanguageSelector
      currentLanguage={selectedLanguage}
      isOpen={showLanguageSelector}
      onSelect={handleLanguageSelect}
      onClose={() => {
        if (!isFirstVisit) setShowLanguageSelector(false)
      }}
      isOnboarding={isFirstVisit}
    />
  )
}
