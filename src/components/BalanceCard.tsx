'use client'

import React, { useState, useEffect } from 'react'
import Link, { useLinkStatus } from 'next/link'
import { Copy, ArrowsLeftRight, Plus, ReceiptText, Users, Loader2 } from '@/components/icons'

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

function ActionIconInner({ label, icon }: { label: string; icon: React.ReactNode }) {
  const { pending } = useLinkStatus()
  return (
    <span className="flex flex-col items-center gap-2 text-sm font-semibold">
      <span
        className={`w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center transition-transform ${
          pending ? 'opacity-80 scale-95' : ''
        }`}
      >
        {pending ? <Loader2 className="w-6 h-6 animate-spin" /> : icon}
      </span>
      <span className={pending ? 'text-primary' : ''}>{label}</span>
    </span>
  )
}

export function BalanceCard({
  balance,
  walletId,
  isAdmin,
  hideBalance: controlledHide,
  onToggleHide,
}: {
  balance: number
  walletId: string
  isAdmin: boolean
  hideBalance?: boolean
  onToggleHide?: () => void
}) {
  const [internalHide, setInternalHide] = useState(false)
  const hideBalance = controlledHide !== undefined ? controlledHide : internalHide
  const toggleHide = onToggleHide ?? (() => setInternalHide((prev) => !prev))
  const [copied, setCopied] = useState(false)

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

  const actions = [
    ...(isAdmin
      ? ([
          ['/dashboard/transfer', 'Transfer', <ArrowsLeftRight key="t" className="w-6 h-6" />],
          ['/dashboard/add-money', 'Add money', <Plus key="a" className="w-6 h-6" />],
        ] as const)
      : []),
    ['/dashboard/transactions', 'Activity', <ReceiptText key="r" className="w-6 h-6" />] as const,
    ...(isAdmin ? ([['/dashboard/members', 'People', <Users key="p" className="w-6 h-6" />]] as const) : []),
  ]

  return (
    <section className="bg-card border border-border rounded-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-border">
        <h2>Joint account (...{shortId.slice(-4)})</h2>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-sm font-semibold text-primary px-2 -mr-2 rounded-md hover:bg-primary/5"
        >
          <Copy className="w-4 h-4" />
          {copied ? 'Copied' : 'Copy account ID'}
        </button>
      </div>
      <div className="px-5 py-5">
        <p className="text-4xl font-light tabular-nums">{hideBalance ? '$••••••' : formatCurrency(balance)}</p>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Available balance</span>
          <button
            type="button"
            onClick={toggleHide}
            aria-pressed={hideBalance}
            className="text-sm font-semibold text-primary px-2 rounded-md hover:bg-primary/5"
          >
            {hideBalance ? 'Show' : 'Hide'}
          </button>
        </div>
        <div className={`grid gap-2 mt-5 sm:max-w-md ${isAdmin ? 'grid-cols-4' : 'grid-cols-1 max-w-[100px]'}`}>
          {actions.map(([href, label, icon]) => (
            <Link key={href} href={href} prefetch className="flex justify-center">
              <ActionIconInner label={label} icon={icon} />
            </Link>
          ))}
        </div>
        {!isAdmin && <p className="mt-3 text-sm text-muted-foreground">You have view-only access.</p>}
      </div>
    </section>
  )
}
