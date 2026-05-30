'use client'

import { useState, useEffect } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { setCookie } from 'cookies-next'

type Wallet = {
  id: string
  name: string
  type?: string
}

export function WalletDropdown({ wallets, activeWallet }: { wallets: Wallet[], activeWallet: Wallet }) {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Ensure cookie is synced with the server's chosen activeWallet if missing
    setCookie('active_wallet_id', activeWallet.id, { maxAge: 60 * 60 * 24 * 365 })
  }, [activeWallet.id])

  const handleSelect = (walletId: string) => {
    setCookie('active_wallet_id', walletId, { maxAge: 60 * 60 * 24 * 365 })
    setIsOpen(false)
    router.refresh()
  }

  if (wallets.length === 0) return null

  return (
    <div className="relative">
      <button 
        suppressHydrationWarning
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 -ml-3 rounded-xl hover:bg-foreground/5 transition-colors"
      >
        <span className="font-semibold text-foreground text-sm tracking-tight">{activeWallet.name}</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-1 w-56 bg-card border border-border rounded-2xl shadow-xl z-50 p-2 overflow-hidden animate-in fade-in slide-in-from-top-2">
            {wallets.map((wallet) => (
              <button
                suppressHydrationWarning
                key={wallet.id}
                onClick={() => handleSelect(wallet.id)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-foreground/5 transition-colors text-left"
              >
                <div>
                  <div className="font-semibold text-sm text-foreground">{wallet.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">{wallet.type || 'Joint Account'}</div>
                </div>
                {wallet.id === activeWallet.id && (
                  <Check className="w-4 h-4 text-primary" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
