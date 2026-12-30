'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { EyeOff } from '@/components/icons'
import { BalanceCard } from '@/components/BalanceCard'
import { formatCurrency } from '@/lib/utils'

const PRIVACY_STORAGE_KEY = 'jb_hide_balance'

export type RecentTxItem = {
  id: string
  name: string
  date: string
  isCredit: boolean
  amount: number
  balanceAfter: number
}

export function AccountOverview({
  balance,
  walletId,
  isAdmin,
  recentTransactions,
}: {
  balance: number
  walletId: string
  isAdmin: boolean
  recentTransactions: RecentTxItem[]
}) {
  const [hideBalance, setHideBalance] = useState(false)

  useEffect(() => {
    try {
      if (window.localStorage.getItem(PRIVACY_STORAGE_KEY) === '1') {
        setHideBalance(true)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const toggleHide = () => {
    setHideBalance((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(PRIVACY_STORAGE_KEY, next ? '1' : '0')
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  return (
    <>
      <BalanceCard
        balance={balance}
        walletId={walletId}
        isAdmin={isAdmin}
        hideBalance={hideBalance}
        onToggleHide={toggleHide}
      />

      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <h2>Recent transactions</h2>
          <Link href="/dashboard/transactions" prefetch className="text-sm font-semibold text-primary">
            See all activity
          </Link>
        </div>

        {hideBalance ? (
          <div className="px-5 py-10 flex flex-col items-center justify-center text-center gap-2">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-1">
              <EyeOff className="w-5 h-5" />
            </div>
            <p className="font-semibold text-sm text-foreground">Recent transactions hidden</p>
            <p className="text-xs text-muted-foreground">Hidden while your balance is masked for privacy.</p>
            <button
              type="button"
              onClick={toggleHide}
              className="mt-2 px-4 py-1.5 min-h-0 text-sm font-semibold text-primary border border-primary/30 rounded-md hover:bg-primary/5 transition-colors"
            >
              Show balance &amp; activity
            </button>
          </div>
        ) : recentTransactions.length === 0 ? (
          <p className="px-5 py-6 text-muted-foreground">No transactions on this account yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {recentTransactions.map((tx) => (
              <li key={tx.id}>
                <Link
                  href={`/dashboard/transactions/${tx.id}`}
                  prefetch
                  className="flex justify-between gap-4 px-5 py-3 hover:bg-muted transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate">{tx.name}</p>
                    <p className="text-sm text-muted-foreground">{tx.date}</p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className={`font-semibold ${tx.isCredit ? 'text-success' : ''}`}>
                      {tx.isCredit ? '+' : '−'}
                      {formatCurrency(Math.abs(tx.amount))}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Balance {formatCurrency(tx.balanceAfter)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
