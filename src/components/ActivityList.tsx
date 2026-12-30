'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowDownLeft, ArrowUpRight } from '@/components/icons'
import { formatCurrency } from '@/lib/utils'

type Tx = { id: string; type: string; amount: number; source: string | null; transaction_date: string }

export function ActivityList({ transactions }: { transactions: Tx[] }) {
  const [query, setQuery] = useState('')
  const months: Record<string, (Tx & { name: string })[]> = {}
  for (const tx of transactions) {
    let name = tx.source || 'Transaction'
    try { name = JSON.parse(name).name || name } catch { /* plain text */ }
    if (!`${name} ${tx.amount}`.toLowerCase().includes(query.trim().toLowerCase())) continue
    const month = new Date(tx.transaction_date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    ;(months[month] ||= []).push({ ...tx, name })
  }

  return (
    <div className="space-y-4">
      <input type="search" aria-label="Search transactions" placeholder="Search by name or amount" value={query} onChange={e => setQuery(e.target.value)} className="field" />
      {Object.keys(months).length === 0 && <p className="panel p-5 text-muted-foreground">{query ? 'No matching transactions.' : 'No transactions to show.'}</p>}
      {Object.entries(months).map(([month, list]) => (
        <section key={month} className="panel divide-y divide-border overflow-hidden">
          <h3 className="px-4 py-3 bg-muted">{month}</h3>
          {list.map(tx => {
            const credit = tx.type === 'credit'
            const Icon = credit ? ArrowDownLeft : ArrowUpRight
            return (
              <Link key={tx.id} href={`/dashboard/transactions/${tx.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted">
                <span className={`w-10 h-10 shrink-0 rounded-full bg-muted flex items-center justify-center ${credit ? 'text-success' : 'text-primary'}`}><Icon className="w-5 h-5" weight="bold" /></span>
                <span className="flex-1 min-w-0">
                  <span className="block truncate">{tx.name}</span>
                  <span className="block text-sm text-muted-foreground">{new Date(tx.transaction_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </span>
                <span className={`font-semibold tabular-nums ${credit ? 'text-success' : ''}`}>{credit ? '+' : '−'}{formatCurrency(Math.abs(tx.amount))}</span>
              </Link>
            )
          })}
        </section>
      ))}
    </div>
  )
}
