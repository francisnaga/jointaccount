'use client'

import React, { useState, useEffect } from 'react'
import { Eye, EyeOff, Copy, Plus, ArrowUpRight, TrendingUp } from 'lucide-react'
import { useRouter } from 'next/navigation'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export function BalanceCard({
  balance,
  walletId,
  isAdmin,
}: {
  balance: number
  walletId: string
  isAdmin: boolean
}) {
  const [hideBalance, setHideBalance] = useState(false)
  const [copied, setCopied] = useState(false)
  const router = useRouter()

  const shortId = walletId ? walletId.split('-')[0].toUpperCase() : 'UNKNOWN'

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

  const handleCopy = () => {
    navigator.clipboard.writeText(shortId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const subscribeToPush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !window.isSecureContext) return
    try {
      const registration = await navigator.serviceWorker.ready
      const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      if (!publicVapidKey) return
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
      })
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription),
      })
    } catch (e) {
      console.error('Failed to subscribe to push', e)
    }
  }

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      subscribeToPush()
    }
  }, [])

  return (
    <div className="relative overflow-hidden bg-foreground rounded-2xl p-6 md:p-8 shadow-xl text-background">
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)', backgroundSize: '24px 24px' }}
      />

      <div className="relative z-10">
        {/* Top row */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-background/50 mb-1">Total Balance</p>
            <div className="flex items-center gap-2.5">
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-background leading-none">
                {hideBalance ? '$ •••••' : formatCurrency(balance)}
              </h1>
              <button
                onClick={() => setHideBalance(!hideBalance)}
                className="text-background/40 hover:text-background/80 transition-colors mt-1"
                aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
              >
                {hideBalance ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 bg-background/10 hover:bg-background/20 border border-background/10 text-background/70 hover:text-background px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 mt-1"
          >
            <span>{copied ? 'Copied!' : `ID: ${shortId}`}</span>
            {!copied && <Copy className="w-3 h-3" />}
          </button>
        </div>

        {/* Divider */}
        <div className="h-px bg-background/10 mb-6" />

        {/* Bottom row */}
        {isAdmin ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/dashboard/add-money')}
                className="flex items-center gap-2 bg-background text-foreground px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-background/90 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                Deposit
              </button>
              <button
                onClick={() => router.push('/dashboard/transfer')}
                className="flex items-center gap-2 bg-background/10 hover:bg-background/20 border border-background/10 text-background px-5 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95"
              >
                Transfer
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            <div className="hidden md:flex items-center gap-2 text-background/50 text-xs font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Joint Account</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-background/50 text-xs font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Joint Account · View only</span>
          </div>
        )}
      </div>
    </div>
  )
}
