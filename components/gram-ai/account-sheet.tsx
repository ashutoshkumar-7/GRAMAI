"use client"

import { useEffect, useRef, useState } from "react"
import { User, MapPin, Phone, X, Edit2, Check, X as XIcon } from "lucide-react"

interface AccountSheetProps {
  isOpen: boolean
  onClose: () => void
  user: {
    name: string
    village: string
    phone: string
  }
  language?: string | null
  onNameChange?: (newName: string) => void
}

export function AccountSheet({ isOpen, onClose, user, language, onNameChange }: AccountSheetProps) {
  const [translateY, setTranslateY] = useState(100)
  const [isEditingName, setIsEditingName] = useState(false)
  const [editedName, setEditedName] = useState(user.name)

  // labels from translations
  const lang = language || "en"
  const labels = require("@/lib/translations").translations[lang as any] || require("@/lib/translations").translations.en
  const [isDragging, setIsDragging] = useState(false)
  const startY = useRef(0)
  const currentY = useRef(0)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setTranslateY(0)
      setEditedName(user.name) // Reset edited name when opening
    } else {
      setTranslateY(100)
      setIsEditingName(false) // Reset editing state when closing
    }
  }, [isOpen, user.name])

  const handleSaveName = () => {
    if (editedName.trim() && editedName !== user.name) {
      onNameChange?.(editedName.trim())
      localStorage.setItem("gramai-username", editedName.trim())
    }
    setIsEditingName(false)
  }

  const handleCancelEdit = () => {
    setEditedName(user.name)
    setIsEditingName(false)
  }

  const handleDragStart = (clientY: number) => {
    setIsDragging(true)
    startY.current = clientY
    currentY.current = 0
  }

  const handleDragMove = (clientY: number) => {
    if (!isDragging) return
    const diff = clientY - startY.current
    if (diff > 0) {
      currentY.current = diff
      const percentage = Math.min((diff / 300) * 100, 100)
      setTranslateY(percentage)
    }
  }

  const handleDragEnd = () => {
    setIsDragging(false)
    if (currentY.current > 100) {
      onClose()
    } else {
      setTranslateY(0)
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    handleDragStart(e.touches[0].clientY)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    handleDragMove(e.touches[0].clientY)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    handleDragStart(e.clientY)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    handleDragMove(e.clientY)
  }

  if (!isOpen && translateY === 100) return null

  return (
    <div 
      className="fixed inset-0 z-50"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-foreground/20 transition-opacity duration-300"
        style={{ opacity: 1 - translateY / 100 }}
      />
      
      {/* Sheet */}
      <div
        ref={sheetRef}
        className={`absolute inset-x-0 bottom-0 rounded-t-[32px] bg-card shadow-2xl ${
          isDragging ? "" : "transition-transform duration-300 ease-out"
        }`}
        style={{ transform: `translateY(${translateY}%)` }}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleDragEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-4 pb-2 cursor-grab active:cursor-grabbing">
          <div className="h-1 w-12 rounded-full bg-border" />
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-muted transition-colors hover:bg-border"
          aria-label={labels.closeAccountSheet || "Close account sheet"}
        >
          <X className="h-5 w-5 text-muted-foreground" strokeWidth={2} />
        </button>

        {/* Content */}
        <div className="px-6 pb-10 pt-4">
          {/* Avatar */}
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
              <User className="h-10 w-10 text-primary" strokeWidth={2} />
            </div>
          </div>

          {/* User Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-2xl bg-muted p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                <User className="h-6 w-6 text-primary" strokeWidth={2} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">{labels.nameLabel}</p>
                {isEditingName ? (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="flex-1 bg-transparent text-lg font-semibold text-foreground outline-none border-b border-primary/30 focus:border-primary"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveName()
                        if (e.key === 'Escape') handleCancelEdit()
                      }}
                    />
                    <button
                      onClick={handleSaveName}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-border"
                    >
                      <XIcon className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold text-foreground">{user.name}</p>
                    <button
                      onClick={() => setIsEditingName(true)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-accent hover:bg-border transition-colors"
                    >
                      <Edit2 className="h-4 w-4 text-primary" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-muted p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                <MapPin className="h-6 w-6 text-primary" strokeWidth={2} />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{labels.villageLabel}</p>
                <p className="text-lg font-semibold text-foreground">{user.village}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-muted p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                <Phone className="h-6 w-6 text-primary" strokeWidth={2} />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{labels.phoneLabel}</p>
                <p className="text-lg font-semibold text-foreground">{user.phone}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
