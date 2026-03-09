"use client"

import { useState, useEffect } from "react"
import { ChevronRight, Cloud, Sun, CloudRain, Wind } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/lib/useTranslation"

// Mock weather data will be generated dynamically

export function WeatherWidget() {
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

  // Translate labels
  const translateLabel = (label: string) => {
    switch (label.toLowerCase()) {
      case 'yesterday': return getText('yesterday')
      case 'today': return getText('today')
      case 'tomorrow': return getText('tomorrow')
      default: return label
    }
  }

  // Format numbers in native script
  const formatNumber = (num: number) => {
    return num.toLocaleString(getLocale())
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

  const goToForecast = () => router.push("/weather")

  const IconComponent = weather.today.icon

  return (
    <div className="mt-4">
      <div className="rounded-[20px] bg-accent p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <IconComponent className="h-8 w-8 text-primary" strokeWidth={2} />
            <div>
              <p className="text-sm font-medium text-foreground">{getText("today")}</p>
              <p className="text-lg font-semibold text-primary">{formatNumber(weather.today.temp)}°C</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">{translateCondition(weather.today.condition)}</p>
          </div>
        </div>
        <button
          onClick={goToForecast}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-primary/10 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
        >
          <span>{getText("view7DayForecast")}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}