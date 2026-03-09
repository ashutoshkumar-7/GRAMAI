"use client"

import { useState, useEffect } from "react"
import { useTranslation } from "@/lib/useTranslation"
import { ArrowLeft, Search, MapPin, TrendingUp, TrendingDown, Bell, Mic, BarChart3, Trophy, Bot, X } from "lucide-react"
import { useRouter } from "next/navigation"

interface MarketPrice {
  market: string
  price: number
  distance: number
  change: number
  changeType: "up" | "down"
}

interface PriceTrend {
  day: string
  price: number
}

export default function SmartMandiPage() {
  const router = useRouter()
  const { translate: getText } = useTranslation()

  const [selectedCrop, setSelectedCrop] = useState("")
  const [selectedLocation, setSelectedLocation] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [locationSearchQuery, setLocationSearchQuery] = useState("")
  const [showCropDropdown, setShowCropDropdown] = useState(false)
  const [showLocationDropdown, setShowLocationDropdown] = useState(false)
  const [showAlertPopup, setShowAlertPopup] = useState(false)
  const [alertPrice, setAlertPrice] = useState("")
  const [alertType, setAlertType] = useState<"above" | "below">("above")

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showCropDropdown && !(event.target as Element).closest('.crop-dropdown-container')) {
        setShowCropDropdown(false)
      }
      if (showLocationDropdown && !(event.target as Element).closest('.location-dropdown-container')) {
        setShowLocationDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showCropDropdown, showLocationDropdown])

  // Check saved price alerts and trigger notifications
  useEffect(() => {
    const checkAndTriggerAlerts = () => {
      const savedAlerts = JSON.parse(localStorage.getItem('priceAlerts') || '[]')
      if (!savedAlerts.length || !selectedCrop || !selectedLocation) return

      const currentPrices = generateMarketPrices(selectedCrop, selectedLocation)
      const bestCurrentPrice = currentPrices.reduce((best, current) =>
        current.price > best.price ? current : best,
        { market: "", price: 0, distance: 0, change: 0, changeType: "up" as const }
      )

      if (bestCurrentPrice.price === 0) return

      const notificationAlerts = JSON.parse(localStorage.getItem('smart-mandi-alerts') || '[]')
      const existingNotifIndex = notificationAlerts.findIndex(
        (n: any) => n.crop === selectedCrop && n.location === selectedLocation
      )

      // Check each alert
      savedAlerts.forEach((alert: any) => {
        if (alert.crop === selectedCrop && alert.location === selectedLocation) {
          const shouldTrigger =
            (alert.type === "above" && bestCurrentPrice.price >= alert.targetPrice) ||
            (alert.type === "below" && bestCurrentPrice.price <= alert.targetPrice)

          if (shouldTrigger) {
            if (existingNotifIndex === -1) {
              notificationAlerts.push({
                crop: selectedCrop,
                location: selectedLocation,
                price: bestCurrentPrice.price,
                timestamp: new Date().toISOString()
              })
            }
          }
        }
      })

      if (notificationAlerts.length > 0) {
        localStorage.setItem('smart-mandi-alerts', JSON.stringify(notificationAlerts))
      }
    }

    // Check on component mount and when selections change
    checkAndTriggerAlerts()
  }, [selectedCrop, selectedLocation])

  const cropKeys = [
    "crop_rice", "crop_wheat", "crop_tomato", "crop_chili", "crop_cotton", "crop_maize", "crop_sugarcane",
    "crop_potato", "crop_onion", "crop_garlic", "crop_ginger", "crop_turmeric", "crop_cumin", "crop_coriander",
    "crop_mustard", "crop_soybean", "crop_groundnut", "crop_sunflower", "crop_castor", "crop_sesame",
    "crop_pigeondea", "crop_chickpea", "crop_lentil", "crop_mungbean", "crop_uradbean", "crop_rajma"
  ]

  const locationKeys = [
    "loc_tamilnadu", "loc_karnataka", "loc_andhra", "loc_telangana", "loc_kerala", "loc_maharashtra",
    "loc_gujarat", "loc_rajasthan", "loc_punjab", "loc_haryana", "loc_uttar", "loc_madhya",
    "loc_bihar", "loc_westbengal", "loc_odisha", "loc_chhattisgarh", "loc_jharkhand", "loc_uttarakhand",
    "loc_himachal", "loc_jammu", "loc_goa", "loc_delhi", "loc_chandigarh"
  ]

  const marketKeys = ["market_main", "market_wholesale", "market_agricultural", "market_farmers", "market_commodity", "market_rural"]

  const crops = cropKeys.map(key => getText(key) || key.replace("crop_", ""))
  
  const locations = locationKeys.map(key => getText(key) || key.replace("loc_", ""))

  const filteredCrops = crops.filter(crop =>
    crop.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredLocations = locations.filter(location =>
    location.toLowerCase().includes(locationSearchQuery.toLowerCase())
  )

  // Generate dynamic market prices based on crop and location
  const generateMarketPrices = (crop: string | null, location: string | null): MarketPrice[] => {
    if (!crop || !location) return []

    // Base prices for different crops (in rupees per quintal)
    const basePrices: Record<string, number> = {
      "Rice": 2200, "Wheat": 2100, "Tomato": 800, "Chili": 1200, "Cotton": 4500,
      "Corn": 1800, "Maize": 1750, "Sugarcane": 280, "Potato": 600, "Onion": 900,
      "Garlic": 2500, "Ginger": 3500, "Turmeric": 4000, "Cumin": 8000, "Coriander": 4500,
      "Mustard": 3800, "Soybean": 3200, "Groundnut": 4800, "Sunflower": 3600,
      "Castor": 4200, "Sesame": 5500, "Pigeon Pea": 3800, "Chickpea": 4200,
      "Lentil": 4800, "Mung Bean": 3600, "Urad Bean": 4100, "Rajma": 5200,
      "Green Gram": 3800, "Black Gram": 4300, "Horse Gram": 3500, "Cowpea": 3200,
      "Bengal Gram": 4200, "Pea": 2800, "Fenugreek": 3800, "Spinach": 1200,
      "Cabbage": 800, "Cauliflower": 1000, "Broccoli": 1500, "Carrot": 600,
      "Radish": 500, "Beetroot": 700, "Brinjal": 900, "Lady Finger": 1100,
      "Bitter Gourd": 800, "Bottle Gourd": 600, "Ridge Gourd": 700, "Snake Gourd": 750,
      "Ash Gourd": 650, "Pumpkin": 800, "Watermelon": 400, "Muskmelon": 600,
      "Guava": 2500, "Mango": 1800, "Banana": 500, "Orange": 1200, "Apple": 3000,
      "Grapes": 2200, "Pomegranate": 2800, "Papaya": 800, "Pineapple": 1000,
      "Coconut": 1200, "Cashew": 8000, "Almond": 12000, "Walnut": 10000,
      "Pistachio": 15000, "Coffee": 25000, "Tea": 18000, "Rubber": 15000,
      "Jute": 3200, "Hemp": 2800, "Flax": 3600, "Ramie": 3400, "Sisal": 3000, "Abaca": 3200
    }

    const basePrice = basePrices[crop] || 2000

    // Location multipliers (some states have higher/lower prices)
    const locationMultipliers: Record<string, number> = {
      "Punjab": 1.15, "Haryana": 1.12, "Uttar Pradesh": 1.08, "Maharashtra": 1.05,
      "Gujarat": 1.03, "Rajasthan": 0.98, "Madhya Pradesh": 0.95, "Karnataka": 1.02,
      "Tamil Nadu": 1.0, "Andhra Pradesh": 0.97, "Telangana": 0.96, "Kerala": 1.04,
      "Odisha": 0.94, "West Bengal": 0.93, "Bihar": 0.92, "Jharkhand": 0.91,
      "Chhattisgarh": 0.89, "Uttarakhand": 0.95, "Himachal Pradesh": 0.98,
      "Jammu and Kashmir": 0.96, "Goa": 1.06, "Delhi": 1.1, "Chandigarh": 1.12
    }

    const locationMultiplier = locationMultipliers[location] || 1.0

    // Generate 6 markets with realistic variations
    const markets = [
      { name: `${location} ${getText("market_main") || "Main Market"}`, distance: 5 },
      { name: `${location} ${getText("market_wholesale") || "Wholesale Market"}`, distance: 8 },
      { name: `${location} ${getText("market_agricultural") || "Agricultural Market"}`, distance: 12 },
      { name: `${location} ${getText("market_farmers") || "Farmers Market"}`, distance: 15 },
      { name: `${location} ${getText("market_commodity") || "Commodity Market"}`, distance: 20 },
      { name: `${location} ${getText("market_rural") || "Rural Market"}`, distance: 25 }
    ]

    return markets.map((market, index) => {
      // Add some randomness to prices (±15%)
      const priceVariation = (Math.random() - 0.5) * 0.3
      const finalPrice = Math.round(basePrice * locationMultiplier * (1 + priceVariation))

      // Generate price change (±10% from yesterday)
      const change = Math.round(finalPrice * (Math.random() - 0.5) * 0.2)
      const changeType = change >= 0 ? "up" : "down"

      return {
        market: market.name,
        price: finalPrice,
        distance: market.distance + Math.floor(Math.random() * 10),
        change: Math.abs(change),
        changeType: changeType as "up" | "down"
      }
    })
  }

  const marketPrices = generateMarketPrices(selectedCrop, selectedLocation)

  const bestPrice = marketPrices.reduce((best, current) =>
    current.price > best.price ? current : best,
    { market: "", price: 0, distance: 0, change: 0, changeType: "up" as const }
  )

  // Generate dynamic price trends based on crop
  const generatePriceTrends = (crop: string | null): PriceTrend[] => {
    if (!crop) return []

    const basePrices: Record<string, number> = {
      "Rice": 2200, "Wheat": 2100, "Tomato": 800, "Chili": 1200, "Cotton": 4500,
      "Corn": 1800, "Maize": 1750, "Sugarcane": 280, "Potato": 600, "Onion": 900,
      "Garlic": 2500, "Ginger": 3500, "Turmeric": 4000, "Cumin": 8000, "Coriander": 4500,
      "Mustard": 3800, "Soybean": 3200, "Groundnut": 4800, "Sunflower": 3600,
      "Castor": 4200, "Sesame": 5500, "Pigeon Pea": 3800, "Chickpea": 4200,
      "Lentil": 4800, "Mung Bean": 3600, "Urad Bean": 4100, "Rajma": 5200,
      "Green Gram": 3800, "Black Gram": 4300, "Horse Gram": 3500, "Cowpea": 3200,
      "Bengal Gram": 4200, "Pea": 2800, "Fenugreek": 3800, "Spinach": 1200,
      "Cabbage": 800, "Cauliflower": 1000, "Broccoli": 1500, "Carrot": 600,
      "Radish": 500, "Beetroot": 700, "Brinjal": 900, "Lady Finger": 1100,
      "Bitter Gourd": 800, "Bottle Gourd": 600, "Ridge Gourd": 700, "Snake Gourd": 750,
      "Ash Gourd": 650, "Pumpkin": 800, "Watermelon": 400, "Muskmelon": 600,
      "Guava": 2500, "Mango": 1800, "Banana": 500, "Orange": 1200, "Apple": 3000,
      "Grapes": 2200, "Pomegranate": 2800, "Papaya": 800, "Pineapple": 1000,
      "Coconut": 1200, "Cashew": 8000, "Almond": 12000, "Walnut": 10000,
      "Pistachio": 15000, "Coffee": 25000, "Tea": 18000, "Rubber": 15000,
      "Jute": 3200, "Hemp": 2800, "Flax": 3600, "Ramie": 3400, "Sisal": 3000, "Abaca": 3200
    }

    const basePrice = basePrices[crop] || 2000

    return [
      { day: getText("day1") || "Day 1", price: Math.round(basePrice * 0.95) },
      { day: getText("day2") || "Day 2", price: Math.round(basePrice * 0.97) },
      { day: getText("day3") || "Day 3", price: Math.round(basePrice * 0.99) },
      { day: getText("day4") || "Day 4", price: Math.round(basePrice * 1.01) },
      { day: getText("day5") || "Day 5", price: Math.round(basePrice * 1.03) },
    ]
  }

  const priceTrends = generatePriceTrends(selectedCrop)

  // Generate dynamic AI recommendation
  const generateAIRecommendation = (crop: string | null, location: string | null, markets: MarketPrice[]): string => {
    if (!crop || !location || markets.length === 0) return ""

    const bestMarket = markets.reduce((best, current) =>
      current.price > best.price ? current : best
    )

    const avgPrice = markets.reduce((sum, market) => sum + market.price, 0) / markets.length
    const priceDifference = bestMarket.price - avgPrice

    if (priceDifference > 100) {
      return `${getText("sellIn") || "Sell in"} ${bestMarket.market} ${getText("today") || "today"}. ${getText("itOffers") || "It offers"} ₹${Math.round(priceDifference)} ${getText("moreThanAverage") || "more than average"}.`
    } else if (priceDifference < -100) {
      return `${getText("considerWaiting") || "Consider waiting for better prices"}. ${bestMarket.market} ${getText("offersBestPrice") || "offers the best price"} at ₹${bestMarket.price}.`
    } else {
      return `${getText("pricesAreStable") || "Prices are relatively stable"}. ${bestMarket.market} ${getText("isRecommended") || "is recommended"} for selling ${crop.toLowerCase()}.`
    }
  }

  const aiRecommendation = generateAIRecommendation(selectedCrop, selectedLocation, marketPrices)

  const handleCropSelect = (crop: string) => {
    setSelectedCrop(crop)
    setShowCropDropdown(false)
    setSearchQuery("")
  }

  const handleVoiceQuery = () => {
    router.push("/chat?voice=true")
  }

  const handleSetPriceAlert = () => {
    setShowAlertPopup(true)
  }

  const handleSetAlert = () => {
    if (!alertPrice) return

    // Save alert to localStorage
    const alerts = JSON.parse(localStorage.getItem('priceAlerts') || '[]')
    const newAlert = {
      id: Date.now(),
      crop: selectedCrop,
      location: selectedLocation,
      targetPrice: parseInt(alertPrice),
      type: alertType,
      createdAt: new Date().toISOString()
    }
    alerts.push(newAlert)
    localStorage.setItem('priceAlerts', JSON.stringify(alerts))

    // Check if current price meets the alert condition and save to notifications if triggered
    if (bestPrice && bestPrice.price > 0) {
      const priceValue = parseInt(alertPrice)
      const shouldTrigger = 
        (alertType === "above" && bestPrice.price >= priceValue) ||
        (alertType === "below" && bestPrice.price <= priceValue)
      
      if (shouldTrigger) {
        const notificationAlerts = JSON.parse(localStorage.getItem('smart-mandi-alerts') || '[]')
        const alertExists = notificationAlerts.some(
          (a: any) => a.crop === selectedCrop && a.location === selectedLocation
        )
        if (!alertExists) {
          notificationAlerts.push({
            crop: selectedCrop,
            location: selectedLocation,
            price: bestPrice.price,
            timestamp: new Date().toISOString()
          })
          localStorage.setItem('smart-mandi-alerts', JSON.stringify(notificationAlerts))
        }
      }
    }

    // Reset form and close popup
    setAlertPrice("")
    setAlertType("above")
    setShowAlertPopup(false)

    // Show success message (you could add a toast here)
    alert(`${getText("alertSet") || "Alert set"}! ${getText("youWillBeNotified") || "You will be notified when"} ${selectedCrop} ${getText("priceGoes") || "price goes"} ${alertType} ₹${alertPrice}.`)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[375px]">
        {/* Header */}
        <header className="bg-green-50 px-6 pb-6 pt-12">
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => router.back()}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition-transform hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="h-5 w-5 text-primary" strokeWidth={2} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-green-800">📈 {getText("smartMandi") || "Smart Mandi"}</h1>
              <p className="text-sm text-green-600">{getText("smartMandiSubtitle") || "Find the best market for your crops"}</p>
            </div>
          </div>
        </header>

        <main className="px-6 pb-24">
          {/* Crop Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-foreground mb-2">
              🌾 {getText("selectCrop") || "Select Crop"}
            </label>
            <div className="relative crop-dropdown-container">
              <button
                onClick={() => setShowCropDropdown(!showCropDropdown)}
                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow"
              >
                <span className={selectedCrop ? "text-foreground" : "text-muted-foreground"}>
                  {selectedCrop || (getText("chooseCrop") || "Choose a crop")}
                </span>
                <Search className="h-5 w-5 text-muted-foreground" strokeWidth={2} />
              </button>

              {showCropDropdown && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-border shadow-lg z-50 max-h-60 overflow-y-auto">
                  <div className="p-3 border-b border-border">
                    <input
                      type="text"
                      placeholder={getText("searchCrop") || "Search crop..."}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-border rounded-xl outline-none focus:border-primary"
                    />
                  </div>
                  <div className="py-2">
                    {filteredCrops.map((crop) => (
                      <button
                        key={crop}
                        onClick={() => handleCropSelect(crop)}
                        className="w-full px-4 py-3 text-left hover:bg-accent transition-colors"
                      >
                        <span className="text-sm text-foreground">{crop}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Location Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-foreground mb-2">
              📍 {getText("location") || "Location"}
            </label>
            <div className="relative location-dropdown-container">
              <button
                onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow"
              >
                <span className={selectedLocation ? "text-foreground" : "text-muted-foreground"}>
                  {selectedLocation || (getText("selectLocation") || "Select location")}
                </span>
                <Search className="h-5 w-5 text-muted-foreground" strokeWidth={2} />
              </button>

              {showLocationDropdown && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-border shadow-lg z-50 max-h-60 overflow-y-auto">
                  <div className="p-3 border-b border-border">
                    <input
                      type="text"
                      placeholder={getText("searchLocation") || "Search location..."}
                      value={locationSearchQuery}
                      onChange={(e) => setLocationSearchQuery(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-border rounded-xl outline-none focus:border-primary"
                    />
                  </div>
                  <div className="py-2">
                    {filteredLocations.map((location) => (
                      <button
                        key={location}
                        onClick={() => {
                          setSelectedLocation(location)
                          setShowLocationDropdown(false)
                          setLocationSearchQuery("")
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-accent transition-colors"
                      >
                        <span className="text-sm text-foreground">{location}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Best Price Highlight Card */}
          {selectedCrop && (
            <div className="mb-6 p-6 bg-green-100 rounded-2xl border-2 border-green-200 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="h-6 w-6 text-green-700" strokeWidth={2} />
                <h3 className="text-lg font-bold text-green-800">
                  {getText("bestPriceToday") || "Best Price Today"}
                </h3>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-green-700">
                  <span className="font-medium">{getText("crop") || "Crop"}:</span> {selectedCrop}
                </p>
                <p className="text-sm text-green-700">
                  <span className="font-medium">{getText("market") || "Market"}:</span> {bestPrice.market}
                </p>
                <p className="text-2xl font-bold text-green-800">
                  ₹{bestPrice.price.toLocaleString()} / {getText("quintal") || "quintal"}
                </p>
              </div>
            </div>
          )}

          {/* Market List */}
          {selectedCrop && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground mb-4">
                {getText("marketPrices") || "Market Prices"}
              </h3>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {marketPrices.map((market, index) => (
                  <div key={index} className="p-4 bg-white rounded-2xl shadow-sm border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-foreground">{market.market}</h4>
                      <div className="flex items-center gap-1">
                        {market.changeType === "up" ? (
                          <TrendingUp className="h-4 w-4 text-green-600" strokeWidth={2} />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" strokeWidth={2} />
                        )}
                        <span className={`text-sm font-medium ${
                          market.changeType === "up" ? "text-green-600" : "text-red-600"
                        }`}>
                          {market.changeType === "up" ? "+" : ""}₹{Math.abs(market.change)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-bold text-primary">
                        ₹{market.price.toLocaleString()} / {getText("quintal") || "quintal"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        📍 {market.distance} km {getText("away") || "away"}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {getText("fromYesterday") || "from yesterday"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Recommendation Card */}
          {selectedCrop && (
            <div className="mb-6 p-4 bg-blue-50 rounded-2xl border border-blue-200">
              <div className="flex items-center gap-2 mb-3">
                <Bot className="h-5 w-5 text-blue-600" strokeWidth={2} />
                <h3 className="font-semibold text-blue-800">
                  {getText("gramAIAdvice") || "GramAI Advice"}
                </h3>
              </div>
              <p className="text-sm text-blue-700 leading-relaxed">
                {aiRecommendation || (getText("sellInTrichy") || "Sell in Trichy mandi today. It offers ₹140 more per quintal than Madurai.")}
              </p>
            </div>
          )}

          {/* Price Alert Section */}
          {selectedCrop && selectedLocation && (
            <div className="mb-6 p-4 bg-orange-50 rounded-2xl border border-orange-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-orange-600" strokeWidth={2} />
                  <h3 className="font-semibold text-orange-800">
                    {getText("priceAlerts") || "Price Alerts"}
                  </h3>
                </div>
                <button
                  onClick={() => setShowAlertPopup(true)}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
                >
                  {getText("setAlert") || "Set Alert"}
                </button>
              </div>
              <p className="text-sm text-orange-700">
                {getText("getNotified") || "Get notified when prices reach your target level"}
              </p>
            </div>
          )}

          {/* Price Trend Section */}
          {selectedCrop && (
            <div className="mb-6 p-4 bg-white rounded-2xl shadow-sm border border-border">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-5 w-5 text-primary" strokeWidth={2} />
                <h3 className="font-semibold text-foreground">
                  {getText("priceTrend") || "Price Trend"} ({selectedCrop})
                </h3>
              </div>
              <div className="flex items-end justify-between h-24 mb-2">
                {priceTrends.map((trend, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div
                      className="w-8 bg-green-500 rounded-t-sm"
                      style={{
                        height: `${(trend.price / 2300) * 80}px`,
                        minHeight: "4px"
                      }}
                    ></div>
                    <span className="text-xs text-muted-foreground mt-2">{trend.day}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                {priceTrends.map((trend, index) => (
                  <span key={index}>₹{trend.price}</span>
                ))}
              </div>
            </div>
          )}

          {/* Price Alert Button */}
          {selectedCrop && (
            <button
              onClick={handleSetPriceAlert}
              className="w-full flex items-center justify-center gap-3 p-4 bg-orange-100 text-orange-800 rounded-2xl border border-orange-200 hover:bg-orange-200 transition-colors mb-6"
            >
              <Bell className="h-5 w-5" strokeWidth={2} />
              <span className="font-medium">{getText("setPriceAlert") || "Set Price Alert"}</span>
            </button>
          )}
        </main>

        {/* Price Alert Popup */}
        {showAlertPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-foreground">
                  {getText("setPriceAlert") || "Set Price Alert"}
                </h3>
                <button
                  onClick={() => setShowAlertPopup(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" strokeWidth={2} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {getText("alertType") || "Alert Type"}
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setAlertType("above")}
                      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        alertType === "above"
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {getText("above") || "Above"}
                    </button>
                    <button
                      onClick={() => setAlertType("below")}
                      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        alertType === "below"
                          ? "bg-red-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {getText("below") || "Below"}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {getText("targetPrice") || "Target Price"} (₹/{getText("quintal") || "quintal"})
                  </label>
                  <input
                    type="number"
                    value={alertPrice}
                    onChange={(e) => setAlertPrice(e.target.value)}
                    placeholder={getText("enterPrice") || "Enter price"}
                    className="w-full p-3 border border-border rounded-xl outline-none focus:border-primary"
                  />
                </div>

                <div className="text-sm text-muted-foreground">
                  <p>{getText("alertSummary") || "Alert Summary"}:</p>
                  <p className="mt-1">
                    {getText("notifyWhen") || "Notify when"} {selectedCrop} {getText("priceGoes") || "price goes"}{" "}
                    {alertType === "above" ? (getText("above") || "above") : (getText("below") || "below")} ₹{alertPrice || "0"}
                  </p>
                </div>

                <button
                  onClick={handleSetAlert}
                  disabled={!alertPrice}
                  className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {getText("setAlert") || "Set Alert"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Action Button */}
        <div className="fixed inset-x-0 bottom-8 flex justify-center">
          <div className="mx-auto max-w-[375px]">
            <button
              onClick={handleVoiceQuery}
              className="flex items-center gap-3 px-6 py-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-shadow"
            >
              <Mic className="h-5 w-5" strokeWidth={2} />
              <span className="font-medium">{getText("askGramAI") || "Ask GramAI"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}