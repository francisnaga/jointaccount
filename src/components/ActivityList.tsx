'use client'

import { useState } from 'react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

type Tx = {
  id: string
  type: string
  amount: number | string
  source?: string | null
  transaction_date?: string | null
}

function getTxName(source: string | null | undefined): string {
  if (!source) return 'Transaction'
  try {
    const parsed = JSON.parse(source)
    if (parsed && typeof parsed === 'object' && typeof parsed.name === 'string' && parsed.name.trim()) {
      return parsed.name
    }
  } catch {
    // plain text source
  }
  return String(source)
}

function safeDateLabel(raw: string | null | undefined, options: Intl.DateTimeFormatOptions, fallback: string): string {
  if (!raw) return fallback
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return fallback
  return d.toLocaleDateString('en-US', options)
}

function ArrowIcon({ credit }: { credit: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {credit ? (
        <>
          <line x1="17" y1="7" x2="7" y2="17" />
          <polyline points="17 17 7 17 7 7" />
        </>
      ) : (
        <>
          <line x1="7" y1="17" x2="17" y2="7" />
          <polyline points="7 7 17 7 17 17" />
        </>
      )}
    </svg>
  )
}

export function ActivityList({ transactions }: { transactions: Tx[] }) {
  const [query, setQuery] = useState('')
  const safeTxs = Array.isArray(transactions) ? transactions : []
  const months: Record<string, (Tx & { name: string })[]> = {}
  const q = query.trim().toLowerCase()

  for (const tx of safeTxs) {
    if (!tx || !tx.id) continue
    const name = getTxName(tx.source)
    if (q && !`${name} ${tx.amount ?? ''}`.toLowerCase().includes(q)) continue
    const month = safeDateLabel(tx.transaction_date, { month: 'long', year: 'numeric' }, 'Recent')
    ;(months[month] ||= []).push({ ...tx, name })
  }

  return (
    <div className="space-y-4">
      <input
        type="search"
        aria-label="Search transactions"
        placeholder="Search by name or amount"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="field"
      />
      {Object.keys(months).length === 0 && (
        <p className="panel p-5 text-muted-foreground">
          {q ? 'No matching transactions.' : 'No transactions to show.'}
        </p>
      )}
      {Object.entries(months).map(([month, list]) => (
        <section key={month} className="panel divide-y divide-border overflow-hidden">
          <h3 className="px-4 py-3 bg-muted" suppressHydrationWarning>
            {month}
          </h3>
          {list.map((tx) => {
            const credit = tx.type === 'credit'
            const numericAmount = Math.abs(Number(tx.amount) || 0)
            return (
              <Link
                key={tx.id}
                href={`/dashboard/transactions/${tx.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors"
              >
                <span
                  className={`w-10 h-10 shrink-0 rounded-full bg-muted flex items-center justify-center ${
                    credit ? 'text-success' : 'text-primary'
                  }`}
                >
                  <ArrowIcon credit={credit} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block truncate">{tx.name}</span>
                  <span className="block text-sm text-muted-foreground" suppressHydrationWarning>
                    {safeDateLabel(tx.transaction_date, { month: 'short', day: 'numeric' }, '—')}
                  </span>
                </span>
                <span className={`font-semibold tabular-nums shrink-0 ${credit ? 'text-success' : ''}`}>
                  {credit ? '+' : '−'}
                  {formatCurrency(numericAmount)}
                </span>
              </Link>
            )
          })}
        </section>
      ))}
    </div>
  )
}
