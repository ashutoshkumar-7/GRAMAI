"use client"

import type { LucideIcon } from "lucide-react"

interface DashboardCardProps {
  title: string
  subtitle: string
  icon: LucideIcon
  onClick?: () => void
}

export function DashboardCard({ title, subtitle, icon: Icon, onClick }: DashboardCardProps) {
  return (
    <button
      onClick={onClick}
      className="group flex min-h-[160px] w-full flex-col items-center justify-center gap-3 rounded-[32px] bg-card p-6 shadow-md transition-all duration-200 hover:-translate-y-1 hover:scale-[1.03] hover:shadow-xl active:scale-[0.98]"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent transition-transform duration-200 group-hover:scale-110">
        <Icon className="h-7 w-7 text-primary" strokeWidth={2} />
      </div>
      <div className="text-center">
        <h3 className="text-[20px] font-semibold leading-tight text-foreground">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </button>
  )
}
