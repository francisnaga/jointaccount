'use client'

import React, { useState, useEffect } from 'react'
import { Copy, ArrowsLeftRight, Plus, ReceiptText, Users } from '@/components/icons'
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
    <section className="bg-card border border-border rounded-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-border">
        <h2>Joint account (...{shortId.slice(-4)})</h2>
        <button onClick={handleCopy} className="flex items-center gap-1.5 text-sm font-semibold text-primary">
          <Copy className="w-4 h-4" />{copied ? 'Copied' : 'Copy account ID'}
        </button>
      </div>
      <div className="px-5 py-5">
        <p className="text-4xl font-light tabular-nums">{hideBalance ? '$••••••' : formatCurrency(balance)}</p>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Available balance</span>
          <button onClick={() => setHideBalance(!hideBalance)} className="text-sm font-semibold text-primary">{hideBalance ? 'Show' : 'Hide'}</button>
        </div>
        <div className={`grid gap-2 mt-5 sm:max-w-md ${isAdmin ? 'grid-cols-4' : 'grid-cols-1 max-w-[100px]'}`}>
          {[
            ...(isAdmin ? [['/dashboard/transfer', 'Transfer', ArrowsLeftRight], ['/dashboard/add-money', 'Add money', Plus]] as const : []),
            ['/dashboard/transactions', 'Activity', ReceiptText] as const,
            ...(isAdmin ? [['/dashboard/members', 'People', Users]] as const : []),
          ].map(([href, label, Icon]) => (
            <button key={href} onClick={() => router.push(href)} className="flex flex-col items-center gap-2 text-sm font-semibold active:opacity-70">
              <span className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center"><Icon className="w-6 h-6" /></span>
              {label}
            </button>
          ))}
        </div>
        {!isAdmin && <p className="mt-3 text-sm text-muted-foreground">You have view-only access.</p>}
      </div>
    </section>
  )
}
