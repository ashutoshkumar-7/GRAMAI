"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Cloud, Sun, CloudRain, Wind } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/lib/useTranslation"

// Mock weather data will be generated dynamically

export default function WeatherPage() {
  const router = useRouter()
  const { translate: getText, lang } = useTranslation()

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

  // Translate weather conditions
  const translateCondition = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'sunny': return getText('sunny')
      case 'cloudy': return getText('cloudy')
      case 'partly cloudy': return getText('partlyCloudy')
      case 'rainy': return getText('rainy')
      case 'windy': return getText('windy')
      default: return condition
    }
  }

  // Format numbers in native script
  const formatNumber = (num: number) => {
    return num.toLocaleString(getLocale())
  }

  // Translate labels
  const translateLabel = (label: string) => {
    switch (label.toLowerCase()) {
      case 'yesterday': return getText('yesterday')
      case 'today': return getText('today')
      case 'tomorrow': return getText('tomorrow')
      default: return label
    }
  }

  // Generate locale-aware dates
  const getFormattedDate = (date: Date, isShort: boolean = false) => {
    const options: Intl.DateTimeFormatOptions = isShort 
      ? { weekday: "short", month: "short", day: "numeric" }
      : { weekday: "long", month: "short", day: "numeric" }
    return date.toLocaleDateString(getLocale(), options)
  }

  // Create dynamic weather data based on current language
  const getWeatherData = () => ({
    today: {
      date: getFormattedDate(new Date()),
      temp: 28,
      condition: "Sunny",
      icon: Sun,
      humidity: 65,
      windSpeed: 12,
    },
    forecast: [
      {
        date: getFormattedDate(new Date(Date.now() - 86400000), true),
        temp: 26,
        condition: "Cloudy",
        icon: Cloud,
        humidity: 70,
        windSpeed: 10,
        label: "Yesterday",
      },
      {
        date: getFormattedDate(new Date(), true),
        temp: 28,
        condition: "Sunny",
        icon: Sun,
        humidity: 65,
        windSpeed: 12,
        label: "Today",
      },
      {
        date: getFormattedDate(new Date(Date.now() + 86400000), true),
        temp: 30,
        condition: "Partly Cloudy",
        icon: Cloud,
        humidity: 60,
        windSpeed: 15,
        label: "Tomorrow",
      },
      {
        date: getFormattedDate(new Date(Date.now() + 2 * 86400000), true),
        temp: 29,
        condition: "Rainy",
        icon: CloudRain,
        humidity: 75,
        windSpeed: 18,
        label: "",
      },
      {
        date: getFormattedDate(new Date(Date.now() + 3 * 86400000), true),
        temp: 27,
        condition: "Windy",
        icon: Wind,
        humidity: 55,
        windSpeed: 25,
        label: "",
      },
      {
        date: getFormattedDate(new Date(Date.now() + 4 * 86400000), true),
        temp: 26,
        condition: "Cloudy",
        icon: Cloud,
        humidity: 68,
        windSpeed: 14,
        label: "",
      },
      {
        date: getFormattedDate(new Date(Date.now() + 5 * 86400000), true),
        temp: 31,
        condition: "Sunny",
        icon: Sun,
        humidity: 50,
        windSpeed: 8,
        label: "",
      },
    ],
  })

  const [weather, setWeather] = useState<{
    today: {
      date: string
      temp: number
      condition: string
      icon: any
      humidity: number
      windSpeed: number
    }
    forecast: Array<{
      date: string
      temp: number
      condition: string
      icon: any
      humidity: number
      windSpeed: number
      label: string
    }>
  }>(() => getWeatherData())

  // Update weather data when language changes
  useEffect(() => {
    setWeather(getWeatherData())
  }, [lang])

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[375px]">
        {/* Header */}
        <header className="flex items-center gap-4 px-6 pb-4 pt-12">
          <button
            onClick={() => router.back()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent transition-transform hover:scale-105 active:scale-95"
          >
            <ArrowLeft className="h-5 w-5 text-primary" strokeWidth={2} />
          </button>
          <h1 className="text-xl font-bold text-foreground">{getText("weather")}</h1>
        </header>

        {/* Weather Forecast */}
        <main className="px-6 pb-8">
          <div className="space-y-3">
            {weather.forecast.map((day, index) => {
              const DayIcon = day.icon
              return (
                <div
                  key={index}
                  className={`rounded-[20px] bg-card p-4 shadow-sm ${
                    day.label ? "ring-2 ring-primary/20" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <DayIcon className="h-10 w-10 text-primary" strokeWidth={2} />
                      <div>
                        <p className="text-lg font-semibold text-foreground">
                          {day.label ? translateLabel(day.label) : day.date}
                        </p>
                        <p className="text-sm text-muted-foreground">{translateCondition(day.condition)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{formatNumber(day.temp)}°C</p>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p>{getText("high")}: {formatNumber(day.temp + 2)}°C • {getText("low")}: {formatNumber(day.temp - 3)}°C</p>
                        <p>💧 {formatNumber(day.humidity)}% • 💨 {formatNumber(day.windSpeed)} km/h</p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </main>
      </div>
    </div>
  )
}