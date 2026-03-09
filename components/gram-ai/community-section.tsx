"use client"

import { useState } from "react"
import { useTranslation } from "@/lib/useTranslation"
import { Mic, Send, X, Plus, CheckCircle, Users } from "lucide-react"

interface FarmerTip {
  id: string
  farmer: string
  location: string
  crop: string
  tip: string
  verified: boolean
  helpful: number
}

export function GramAICommunitySection() {
  const { translate: getText } = useTranslation()
  const [showAddTip, setShowAddTip] = useState(false)
  const [newTip, setNewTip] = useState("")
  const [selectedCrop, setSelectedCrop] = useState("")
  const [isRecording, setIsRecording] = useState(false)

  // Mock farmer tips data
  const farmerTips: FarmerTip[] = [
    {
      id: "1",
      farmer: "Ramesh",
      location: "Tamil Nadu",
      crop: "Rice",
      tip: "Use neem oil spray every 10 days to prevent rice pests.",
      verified: true,
      helpful: 24,
    },
    {
      id: "2",
      farmer: "Lakshmi",
      location: "Andhra Pradesh",
      crop: "Chili",
      tip: "Water chili plants early morning for better yield.",
      verified: false,
      helpful: 18,
    },
    {
      id: "3",
      farmer: "Mahesh",
      location: "Karnataka",
      crop: "Tomato",
      tip: "Add compost before planting tomatoes for stronger roots.",
      verified: true,
      helpful: 31,
    },
  ]

  const crops = ["Rice", "Chili", "Tomato", "Wheat", "Cotton", "Sugarcane", "Maize", "Potato"]

  const handleVoiceInput = () => {
    setIsRecording(!isRecording)
    // Mock voice recording functionality
  }

  const handleSubmitTip = () => {
    if (newTip.trim() && selectedCrop) {
      // Mock submit functionality
      console.log("Submitting tip:", { tip: newTip, crop: selectedCrop })
      setNewTip("")
      setSelectedCrop("")
      setShowAddTip(false)
    }
  }

  const getFarmerAvatar = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  return (
    <section className="mt-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <Users className="h-5 w-5 text-primary" strokeWidth={2} />
        </div>
        <h2 className="text-lg font-semibold text-foreground">🌾 GramAI Community</h2>
      </div>

      {/* Tips List */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {farmerTips.map((tip) => (
          <div key={tip.id} className="rounded-[20px] bg-card p-4 shadow-sm border">
            <div className="flex items-start gap-3">
              {/* Farmer Avatar */}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary font-semibold">
                {getFarmerAvatar(tip.farmer)}
              </div>

              <div className="flex-1 min-w-0">
                {/* Farmer Info */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-foreground">{tip.farmer}</span>
                  <span className="text-sm text-muted-foreground">•</span>
                  <span className="text-sm text-muted-foreground">{tip.location}</span>
                </div>

                {/* Crop Tag */}
                <div className="inline-flex items-center rounded-full bg-primary/10 px-2 py-1 mb-2">
                  <span className="text-xs font-medium text-primary">{tip.crop}</span>
                </div>

                {/* Tip Text */}
                <p className="text-sm text-foreground leading-relaxed mb-3">{tip.tip}</p>

                {/* Bottom Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {tip.verified && (
                      <div className="flex items-center gap-1 text-xs text-green-600">
                        <CheckCircle className="h-3 w-3" strokeWidth={2} />
                        <span>AI Verified</span>
                      </div>
                    )}
                  </div>

                  <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                    <span>👍 Helpful</span>
                    <span className="ml-1 font-medium">{tip.helpful}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Tip Floating Button */}
      <button
        onClick={() => setShowAddTip(true)}
        className="fixed bottom-24 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        <Plus className="h-6 w-6" strokeWidth={2} />
      </button>

      {/* Add Tip Bottom Sheet */}
      {showAddTip && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="w-full max-w-[375px] rounded-t-[24px] bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">🎤 Add Tip</h3>
              <button
                onClick={() => setShowAddTip(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-accent"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {/* Voice Input Button */}
            <button
              onClick={handleVoiceInput}
              className={`w-full flex items-center justify-center gap-3 rounded-2xl py-4 mb-4 transition-colors ${
                isRecording
                  ? "bg-red-100 text-red-600"
                  : "bg-accent text-primary hover:opacity-90"
              }`}
            >
              <Mic className={`h-5 w-5 ${isRecording ? "animate-pulse" : ""}`} strokeWidth={2} />
              <span className="font-medium">
                {isRecording ? "Recording..." : "Tap to speak"}
              </span>
            </button>

            {/* Text Input */}
            <textarea
              value={newTip}
              onChange={(e) => setNewTip(e.target.value)}
              placeholder="Share your farming tip..."
              rows={3}
              className="w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary mb-4"
            />

            {/* Crop Dropdown */}
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary mb-6"
            >
              <option value="">Select crop</option>
              {crops.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>

            {/* Submit Button */}
            <button
              onClick={handleSubmitTip}
              disabled={!newTip.trim() || !selectedCrop}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <Send className="h-4 w-4" strokeWidth={2} />
              <span>Share Tip</span>
            </button>
          </div>
        </div>
      )}
    </section>
  )
}