"use client"

import { useState, useEffect } from "react"
import { useTranslation } from "@/lib/useTranslation"
import { ArrowLeft, Bell, TrendingUp, AlertTriangle, Calendar, Users, Lightbulb, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface Notification {
  id: string
  category: "mandi" | "disease" | "reminder" | "community" | "advice"
  title: string
  subtitle: string
  icon: React.ReactNode
  timestamp: string
  dismissed: boolean
}

export default function NotificationsPage() {
  const router = useRouter()
  const { translate: getText } = useTranslation()
  const [notifications, setNotifications] = useState<Notification[]>([])

  // Load and initialize notifications on mount
  useEffect(() => {
    initializeNotifications()
  }, [])

  const initializeNotifications = () => {
    // Check localStorage for dismissed notifications
    const dismissedIds = JSON.parse(localStorage.getItem("dismissed-notifications") || "[]")

    // Sample notifications for demonstration
    const sampleNotifications: Notification[] = [
      {
        id: "mandi-1",
        category: "mandi",
        title: "📈 Rice price increased in Trichy mandi",
        subtitle: "₹2240/quintal (+₹80)",
        icon: <TrendingUp className="h-5 w-5" />,
        timestamp: "2 hours ago",
        dismissed: dismissedIds.includes("mandi-1"),
      },
      {
        id: "mandi-2",
        category: "mandi",
        title: "📉 Tomato price dropped in Madurai mandi",
        subtitle: "₹1450/quintal",
        icon: <TrendingUp className="h-5 w-5 text-red-500" />,
        timestamp: "4 hours ago",
        dismissed: dismissedIds.includes("mandi-2"),
      },
      {
        id: "disease-1",
        category: "disease",
        title: "🐛 Pest Alert: Brown planthopper detected",
        subtitle: "Detected in nearby rice fields in your district",
        icon: <AlertTriangle className="h-5 w-5" />,
        timestamp: "1 day ago",
        dismissed: dismissedIds.includes("disease-1"),
      },
      {
        id: "disease-2",
        category: "disease",
        title: "🦠 Disease Warning: Tomato leaf curl",
        subtitle: "Spreading in your district - Apply fungicide",
        icon: <AlertTriangle className="h-5 w-5" />,
        timestamp: "2 days ago",
        dismissed: dismissedIds.includes("disease-2"),
      },
      {
        id: "reminder-1",
        category: "reminder",
        title: "⏰ Time to fertilize your rice crop",
        subtitle: "Recommended this week for optimal yield",
        icon: <Calendar className="h-5 w-5" />,
        timestamp: "3 days ago",
        dismissed: dismissedIds.includes("reminder-1"),
      },
      {
        id: "reminder-2",
        category: "reminder",
        title: "🌾 Harvest reminder for tomato crops",
        subtitle: "Tomatoes are ready for harvest",
        icon: <Calendar className="h-5 w-5" />,
        timestamp: "5 days ago",
        dismissed: dismissedIds.includes("reminder-2"),
      },
      {
        id: "community-1",
        category: "community",
        title: "👨‍🌾 Lakshmi shared a new chili farming tip",
        subtitle: "Efficient pest control methods for chili",
        icon: <Users className="h-5 w-5" />,
        timestamp: "1 week ago",
        dismissed: dismissedIds.includes("community-1"),
      },
      {
        id: "advice-1",
        category: "advice",
        title: "🤖 Rain expected tomorrow",
        subtitle: "Avoid pesticide spraying to prevent wash-off",
        icon: <Lightbulb className="h-5 w-5" />,
        timestamp: "today",
        dismissed: dismissedIds.includes("advice-1"),
      },
    ]

    setNotifications(sampleNotifications)
  }

  const handleDismiss = (id: string) => {
    const dismissed = JSON.parse(localStorage.getItem("dismissed-notifications") || "[]")
    dismissed.push(id)
    localStorage.setItem("dismissed-notifications", JSON.stringify(dismissed))
    
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, dismissed: true } : n
    ))
  }

  const handleDismissAll = (category: string) => {
    const dismissed = JSON.parse(localStorage.getItem("dismissed-notifications") || "[]")
    const notificationsInCategory = notifications
      .filter(n => n.category === category && !n.dismissed)
      .map(n => n.id)
    
    const updatedDismissed = [...dismissed, ...notificationsInCategory]
    localStorage.setItem("dismissed-notifications", JSON.stringify(updatedDismissed))
    
    setNotifications(notifications.map(n => 
      notificationsInCategory.includes(n.id) ? { ...n, dismissed: true } : n
    ))
  }

  const getActiveNotifications = (category: string) => {
    return notifications.filter(n => n.category === category && !n.dismissed)
  }

  const allDismissed = notifications.every(n => n.dismissed)

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[375px]">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => router.back()}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-accent transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5 text-primary" strokeWidth={2} />
            </button>
            <Bell className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">{getText("notificationCenter") || "Notifications"}</h1>
          </div>
          <p className="text-sm text-muted-foreground ml-13">
            {getText("importantUpdates") || "Important updates for your farm"}
          </p>
        </header>

        {/* Content */}
        <main className="px-4 pb-8 pt-4">
          {allDismissed ? (
            // Empty State
            <div className="mt-20 text-center">
              <div className="flex justify-center mb-4">
                <div className="text-6xl">📭</div>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                {getText("noNewNotifications") || "No new notifications"}
              </h2>
              <p className="text-muted-foreground text-sm">
                {getText("noNewSubtext") || "We will notify you about crop alerts, mandi prices, and farming tips."}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Smart Mandi Alerts Section */}
              {getActiveNotifications("mandi").length > 0 && (
                <div className="bg-accent rounded-3xl overflow-hidden shadow-sm border border-border">
                  <div className="bg-accent px-6 py-4 flex items-center justify-between border-b border-border">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-6 w-6 text-primary" />
                      <h3 className="font-bold text-foreground text-lg">
                        {getText("smartMandiAlerts") || "Smart Mandi Alerts"}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleDismissAll("mandi")}
                      className="text-muted-foreground text-xs hover:text-foreground px-2 py-1 rounded transition-colors"
                    >
                      {getText("dismiss") || "Dismiss"}
                    </button>
                  </div>
                  <div className="divide-y divide-border">
                    {getActiveNotifications("mandi").map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 hover:bg-muted/50 transition-colors flex items-start justify-between"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-foreground text-base">{notif.title}</p>
                          <p className="text-sm text-muted-foreground mt-1">{notif.subtitle}</p>
                          <p className="text-xs text-muted-foreground/70 mt-2">{notif.timestamp}</p>
                        </div>
                        <button
                          onClick={() => handleDismiss(notif.id)}
                          className="ml-3 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Dismiss notification"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Crop Disease & Pest Alerts Section */}
              {getActiveNotifications("disease").length > 0 && (
                <div className="bg-accent rounded-3xl overflow-hidden shadow-sm border border-border">
                  <div className="bg-accent px-6 py-4 flex items-center justify-between border-b border-border">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-6 w-6 text-primary" />
                      <h3 className="font-bold text-foreground text-lg">
                        {getText("cropDiseaseAlerts") || "Crop Disease & Pest Alerts"}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleDismissAll("disease")}
                      className="text-muted-foreground text-xs hover:text-foreground px-2 py-1 rounded transition-colors"
                    >
                      {getText("dismiss") || "Dismiss"}
                    </button>
                  </div>
                  <div className="divide-y divide-border">
                    {getActiveNotifications("disease").map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 hover:bg-muted/50 transition-colors flex items-start justify-between"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-foreground text-base">{notif.title}</p>
                          <p className="text-sm text-muted-foreground mt-1">{notif.subtitle}</p>
                          <p className="text-xs text-muted-foreground/70 mt-2">{notif.timestamp}</p>
                        </div>
                        <button
                          onClick={() => handleDismiss(notif.id)}
                          className="ml-3 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Dismiss notification"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Farming Reminders Section */}
              {getActiveNotifications("reminder").length > 0 && (
                <div className="bg-accent rounded-3xl overflow-hidden shadow-sm border border-border">
                  <div className="bg-accent px-6 py-4 flex items-center justify-between border-b border-border">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-6 w-6 text-primary" />
                      <h3 className="font-bold text-foreground text-lg">
                        {getText("farmingReminders") || "Farming Reminders"}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleDismissAll("reminder")}
                      className="text-muted-foreground text-xs hover:text-foreground px-2 py-1 rounded transition-colors"
                    >
                      {getText("dismiss") || "Dismiss"}
                    </button>
                  </div>
                  <div className="divide-y divide-border">
                    {getActiveNotifications("reminder").map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 hover:bg-muted/50 transition-colors flex items-start justify-between"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-foreground text-base">{notif.title}</p>
                          <p className="text-sm text-muted-foreground mt-1">{notif.subtitle}</p>
                          <p className="text-xs text-muted-foreground/70 mt-2">{notif.timestamp}</p>
                        </div>
                        <button
                          onClick={() => handleDismiss(notif.id)}
                          className="ml-3 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Dismiss notification"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Community Updates Section */}
              {getActiveNotifications("community").length > 0 && (
                <div className="bg-accent rounded-3xl overflow-hidden shadow-sm border border-border">
                  <div className="bg-accent px-6 py-4 flex items-center justify-between border-b border-border">
                    <div className="flex items-center gap-3">
                      <Users className="h-6 w-6 text-primary" />
                      <h3 className="font-bold text-foreground text-lg">
                        {getText("communityUpdates") || "Community Updates"}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleDismissAll("community")}
                      className="text-muted-foreground text-xs hover:text-foreground px-2 py-1 rounded transition-colors"
                    >
                      {getText("dismiss") || "Dismiss"}
                    </button>
                  </div>
                  <div className="divide-y divide-border">
                    {getActiveNotifications("community").map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 hover:bg-muted/50 transition-colors flex items-start justify-between"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-foreground text-base">{notif.title}</p>
                          <p className="text-sm text-muted-foreground mt-1">{notif.subtitle}</p>
                          <p className="text-xs text-muted-foreground/70 mt-2">{notif.timestamp}</p>
                        </div>
                        <button
                          onClick={() => handleDismiss(notif.id)}
                          className="ml-3 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Dismiss notification"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* GramAI Advice Section */}
              {getActiveNotifications("advice").length > 0 && (
                <div className="bg-accent rounded-3xl overflow-hidden shadow-sm border border-border">
                  <div className="bg-accent px-6 py-4 flex items-center justify-between border-b border-border">
                    <div className="flex items-center gap-3">
                      <Lightbulb className="h-6 w-6 text-primary" />
                      <h3 className="font-bold text-foreground text-lg">
                        {getText("gramaiAdvice") || "GramAI Advice"}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleDismissAll("advice")}
                      className="text-muted-foreground text-xs hover:text-foreground px-2 py-1 rounded transition-colors"
                    >
                      {getText("dismiss") || "Dismiss"}
                    </button>
                  </div>
                  <div className="divide-y divide-border">
                    {getActiveNotifications("advice").map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 hover:bg-muted/50 transition-colors flex items-start justify-between"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-foreground text-base">{notif.title}</p>
                          <p className="text-sm text-muted-foreground mt-1">{notif.subtitle}</p>
                          <p className="text-xs text-muted-foreground/70 mt-2">{notif.timestamp}</p>
                        </div>
                        <button
                          onClick={() => handleDismiss(notif.id)}
                          className="ml-3 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Dismiss notification"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
