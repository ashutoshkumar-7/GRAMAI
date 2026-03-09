"use client"

import { useState, useEffect } from "react"
import { useTranslation } from "@/lib/useTranslation"
import { Camera, FileText, MessageSquare, Clock, Download, Users, Globe, Bell } from "lucide-react"
import { useRouter } from "next/navigation"
import { LanguageSelector } from "@/components/gram-ai/language-selector"
import { DashboardCard } from "@/components/gram-ai/dashboard-card"
import { VoiceButton } from "@/components/gram-ai/voice-button"
import { AccountSheet } from "@/components/gram-ai/account-sheet"
import { WeatherWidget } from "@/components/weather-widget"

export default function GramAIApp() {
  const router = useRouter()
  const [showLanguageSelector, setShowLanguageSelector] = useState(false)
  const [showAccountSheet, setShowAccountSheet] = useState(false)
  const [smartMandiAlerts, setSmartMandiAlerts] = useState<Array<{ crop: string; location: string; price: number }>>([])

  const { lang: selectedLanguage, translate: getText, setLanguage } = useTranslation()

  const [userName, setUserName] = useState("Ramesh")
  useEffect(() => {
    const storedUserName = localStorage.getItem("gramai-username")
    if (storedUserName) {
      setUserName(storedUserName)
    }
  }, [])

  // Load Smart Mandi alerts from localStorage
  useEffect(() => {
    const loadAlerts = () => {
      const alerts = localStorage.getItem("smart-mandi-alerts")
      if (alerts) {
        try {
          const parsedAlerts = JSON.parse(alerts)
          if (Array.isArray(parsedAlerts)) {
            setSmartMandiAlerts(parsedAlerts)
          }
        } catch (e) {
          console.error("Failed to parse alerts:", e)
        }
      }
    }
    loadAlerts()

    // Set up interval to refresh alerts every 10 seconds
    const interval = setInterval(loadAlerts, 10000)
    return () => clearInterval(interval)
  }, [])

  const mockUser = {
    name: userName,
    village: "Kottapalli, Andhra Pradesh",
    phone: "+91 98765 43210",
  }

  const handleNameChange = (newName: string) => {
    setUserName(newName)
  }

  const handleLanguageSelect = (language: { code: string }) => {
    setLanguage(language.code as any)
    setShowLanguageSelector(false)
  }

  const dashboardCards = [
    {
      title: getText("aiScanner"),
      subtitle: getText("aiScannerSubtitle"),
      icon: Camera,
      onClick: () => router.push("/ai-scanner"),
    },
    {
      title: getText("smartMandi"),
      subtitle: getText("smartMandiSubtitle"),
      icon: FileText,
      onClick: () => router.push("/smart-mandi"),
    },
    {
      title: getText("newChat"),
      subtitle: getText("newChatSubtitle"),
      icon: MessageSquare,
      onClick: () => router.push("/chat"),
    },
    {
      title: getText("history"),
      subtitle: getText("historySubtitle"),
      icon: Clock,
      onClick: () => router.push("/history"),
    },
    {
      title: getText("community"),
      subtitle: getText("communitySubtitle"),
      icon: Users,
      onClick: () => router.push("/community"),
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[375px]">
        {/* Header */}
        <header className="flex items-center justify-between px-6 pb-4 pt-12">
          <div className="flex-1">
            <h1 className="text-[28px] font-bold leading-tight text-foreground">
              {getText("greeting")}, {userName.split(' ')[0]}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowLanguageSelector(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent transition-transform hover:scale-105 active:scale-95"
              aria-label={getText("changeLanguage")}
            >
              <Globe className="h-5 w-5 text-primary" strokeWidth={2} />
            </button>

            <button
              onClick={() => router.push("/notifications")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent relative transition-transform hover:scale-105 active:scale-95"
              aria-label={getText("notifications")}
            >
              <Bell className="h-5 w-5 text-primary" strokeWidth={2} />
              {smartMandiAlerts.length > 0 && (
                <div className="absolute top-1 right-1 h-3 w-3 bg-red-500 rounded-full" />
              )}
            </button>

            <button
              onClick={() => setShowAccountSheet(true)}
              className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-accent transition-transform hover:scale-105 active:scale-95"
              aria-label={getText("openAccountSettings")}
            >
              <span className="text-2xl font-semibold text-primary">
                {userName.charAt(0).toUpperCase()}
              </span>
            </button>
          </div>
        </header>

        <WeatherWidget />

        {/* Main Content */}
        <main className="px-6 pb-40">
          <div className="grid grid-cols-2 gap-4 pt-4">
            {dashboardCards.slice(0, 4).map((card) => (
              <DashboardCard
                key={card.title}
                title={card.title}
                subtitle={card.subtitle}
                icon={card.icon}
                onClick={card.onClick}
              />
            ))}
          </div>

          {/* Community Card - Full Width */}
          <div className="pt-4">
            <DashboardCard
              title={dashboardCards[4].title}
              subtitle={dashboardCards[4].subtitle}
              icon={dashboardCards[4].icon}
              onClick={dashboardCards[4].onClick}
            />
          </div>

          {/* Offline Download */}
          <div className="mt-8 flex justify-center">
            <button className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              <Download className="h-4 w-4" strokeWidth={2} />
              <span>{getText("downloadOffline")}</span>
            </button>
          </div>
        </main>

        {/* Voice FAB */}
        <div className="fixed inset-x-0 bottom-8 flex justify-center">
          <div className="mx-auto max-w-[375px]">
            <VoiceButton onStateChange={() => {}} />
          </div>
        </div>
      </div>


      <LanguageSelector
        currentLanguage={selectedLanguage}
        isOpen={showLanguageSelector}
        onSelect={handleLanguageSelect}
        onClose={() => setShowLanguageSelector(false)}
        isOnboarding={false}
      />

      <AccountSheet
        isOpen={showAccountSheet}
        onClose={() => setShowAccountSheet(false)}
        user={mockUser}
        language={selectedLanguage}
        onNameChange={handleNameChange}
      />
    </div>
  )
}