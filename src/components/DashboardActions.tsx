'use client'

import Link from 'next/link'
import { Plus, ArrowRight } from '@/components/icons'

export function DashboardActions({ isAdmin }: { isAdmin: boolean }) {
  if (!isAdmin) {
    return null
  }

  return (
    <div className="flex items-center gap-6">
      <Link href="/dashboard/add-money" prefetch className="flex flex-col items-center gap-2">
        <span className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center transition-colors hover:bg-primary/90">
          <Plus className="w-6 h-6" />
        </span>
        <span className="text-xs font-semibold text-foreground">Add Money</span>
      </Link>

      <Link href="/dashboard/transfer" prefetch className="flex flex-col items-center gap-2">
        <span className="w-14 h-14 bg-card border border-border text-foreground rounded-full flex items-center justify-center transition-colors hover:bg-muted">
          <ArrowRight className="w-6 h-6" />
        </span>
        <span className="text-xs font-semibold text-foreground">Transfer</span>
      </Link>
    </div>
  )
}
