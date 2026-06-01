'use client'

import React, { useState, useEffect } from 'react'
import { Eye, EyeOff, Bell, Copy, Plus, ArrowRight, User } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export function BalanceCard({ balance, walletId, isAdmin }: { balance: number, walletId: string, isAdmin: boolean }) {
  const [hideBalance, setHideBalance] = useState(false)
  const [copied, setCopied] = useState(false)
  const router = useRouter()

  const shortId = walletId ? walletId.split('-')[0].toUpperCase() : 'UNKNOWN'

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(shortId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Push notification subscription logic triggered when they click the bell, or automatically
  const subscribeToPush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !window.isSecureContext) {
      console.warn('Push notifications are not supported in this browser or secure context.')
      return
    }

    try {
      const registration = await navigator.serviceWorker.ready
      const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      if (!publicVapidKey) {
        console.warn('Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY; push subscription aborted.')
        return
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey)
      })

      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
      })
    } catch (e) {
      console.error("Failed to subscribe to push", e)
    }
  }

  useEffect(() => {
    // Attempt to subscribe automatically if permission is already granted
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      subscribeToPush()
    }
  }, [])

  return (
    <div className="relative overflow-hidden bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-2xl text-black dark:text-white">
       {/* Content */}
       <div className="relative z-10 flex flex-col h-full min-h-[220px] justify-between">
          
          {/* Top Row */}
          <div className="flex items-center justify-end">
             <button onClick={handleCopy} className="flex items-center gap-2 bg-[#b6d0e8] hover:bg-[#a5c2dc] text-black px-3 py-1.5 rounded-full text-xs font-bold transition-colors">
                ID: {shortId}
                <Copy className="w-3 h-3" />
             </button>
          </div>

          {/* Center Balance */}
          <div className="flex flex-col items-center justify-center flex-1 my-6">
             <div className="flex items-center gap-2 mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-300">Total Balance</span>
                <button onClick={() => setHideBalance(!hideBalance)} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors">
                   {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
             </div>
             <h1 className="text-4xl md:text-5xl font-black tracking-tight">
                {hideBalance ? '$ •••••' : formatCurrency(balance)}
             </h1>
          </div>

          {/* Bottom Actions */}
          {isAdmin && (
             <div className="flex items-center justify-between gap-4 pt-4 border-t border-black/10 dark:border-white/10">
                <button 
                  onClick={() => router.push('/dashboard/add-money')}
                  className="flex-1 bg-black/80 dark:bg-[#2A2A2A] hover:bg-black/90 dark:hover:bg-[#333333] text-white py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                   <Plus className="w-4 h-4" /> Deposit
                </button>
                <button 
                  onClick={() => router.push('/dashboard/transfer')}
                  className="flex-1 bg-black/80 dark:bg-[#2A2A2A] hover:bg-black/90 dark:hover:bg-[#333333] text-white py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                   Transfer <ArrowRight className="w-4 h-4 -rotate-45" />
                </button>
             </div>
          )}
       </div>
    </div>
  )
}
