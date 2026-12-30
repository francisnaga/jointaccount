'use client'

import Link, { useLinkStatus } from 'next/link'

const TABS = [
  ['all', 'All'],
  ['in', 'Money in'],
  ['out', 'Money out'],
] as const

function TabContent({ isActive, label }: { isActive: boolean; label: string }) {
  const { pending } = useLinkStatus()
  const active = isActive || pending
  return (
    <span
      className={`inline-flex items-center gap-1.5 py-2.5 border-b-[3px] font-semibold transition-colors ${
        active ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
      }`}
    >
      {label}
      {pending && (
        <span
          aria-hidden="true"
          className="inline-block w-3.5 h-3.5 rounded-full border-2 border-primary/30 border-t-primary animate-spin"
        />
      )}
    </span>
  )
}

export function ActivityTabs({ activeTab }: { activeTab: string }) {
  return (
    <nav className="flex gap-6 border-b border-border">
      {TABS.map(([key, label]) => (
        <Link key={key} href={`/dashboard/transactions?tab=${key}`} prefetch className="inline-flex">
          <TabContent isActive={activeTab === key} label={label} />
        </Link>
      ))}
    </nav>
  )
}
