'use client'

import { useState, useEffect, useTransition } from 'react'
import { ChevronDown, Check, Loader2 } from '@/components/icons'
import { useRouter } from 'next/navigation'
import { setCookie } from 'cookies-next'
import { signalNavigationStart } from '@/components/LoadingToast'

type Wallet = {
  id: string
  name: string
  type?: string
}

export function WalletDropdown({ wallets, activeWallet }: { wallets: Wallet[], activeWallet: Wallet }) {
  const [isOpen, setIsOpen] = useState(false)
  const [pendingWalletId, setPendingWalletId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  useEffect(() => {
    setCookie('active_wallet_id', activeWallet.id, { maxAge: 60 * 60 * 24 * 365 })
    setPendingWalletId(null)
  }, [activeWallet.id])

  const displayedWallet =
    (pendingWalletId && wallets.find((w) => w.id === pendingWalletId)) || activeWallet

  const handleSelect = (walletId: string) => {
    setIsOpen(false)
    if (walletId === activeWallet.id) return
    setPendingWalletId(walletId)
    setCookie('active_wallet_id', walletId, { maxAge: 60 * 60 * 24 * 365 })
    signalNavigationStart()
    startTransition(() => {
      router.refresh()
    })
  }

  if (wallets.length === 0) return null

  const switching = isPending || (pendingWalletId !== null && pendingWalletId !== activeWallet.id)

  return (
    <div className="relative">
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 -ml-3 rounded-lg hover:bg-muted transition-colors"
      >
        <span className="font-semibold text-foreground text-sm tracking-tight">{displayedWallet.name}</span>
        {switching ? (
          <Loader2 className="w-4 h-4 text-primary animate-spin" />
        ) : (
          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-1 w-60 bg-card border border-border rounded-lg shadow-lg z-50 p-1.5 overflow-hidden">
            {wallets.map((wallet) => (
              <button
                type="button"
                suppressHydrationWarning
                key={wallet.id}
                onClick={() => handleSelect(wallet.id)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-md hover:bg-muted transition-colors text-left"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-foreground truncate">{wallet.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">{wallet.type || 'Joint Account'}</div>
                </div>
                {wallet.id === displayedWallet.id && (
                  <Check className="w-4 h-4 text-primary shrink-0" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
