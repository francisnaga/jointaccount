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
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(shortId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Push notification subscription logic triggered when they click the bell, or automatically
  const subscribeToPush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return

    try {
      const registration = await navigator.serviceWorker.ready
      const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      if (!publicVapidKey) return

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

  const handleBellClick = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        await subscribeToPush()
      }
    }
    router.push('/dashboard/notifications')
  }

  return (
    <div className="relative overflow-hidden bg-[#0A0A0A] rounded-[2rem] p-6 shadow-2xl text-white">
       {/* Abstract background elements */}
       <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#1A1A1A] rounded-[3rem] rotate-12" />
       <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#1F1F1F] rounded-[3rem] -rotate-12" />
       <div className="absolute bottom-[20%] left-[10%] w-[40%] h-[40%] bg-[#141414] rounded-[2rem] rotate-45" />
       
       {/* Content */}
       <div className="relative z-10 flex flex-col h-full min-h-[220px] justify-between">
          
          {/* Top Row */}
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-black overflow-hidden relative">
                   {/* Abstract user icon silhouette */}
                   <div className="absolute bottom-0 w-8 h-8 bg-[#EAEAEA] rounded-t-full translate-y-2"></div>
                   <div className="absolute top-1.5 w-4 h-4 bg-[#EAEAEA] rounded-full"></div>
                </div>
                <button onClick={handleBellClick} className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center transition-colors relative">
                   <Bell className="w-4 h-4 text-white" />
                   <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
                </button>
             </div>

             <button onClick={handleCopy} className="flex items-center gap-2 bg-[#b6d0e8] hover:bg-[#a5c2dc] text-black px-3 py-1.5 rounded-full text-xs font-bold transition-colors">
                ID: {shortId}
                <Copy className="w-3 h-3" />
             </button>
          </div>

          {/* Center Balance */}
          <div className="flex flex-col items-center justify-center flex-1 my-6">
             <div className="flex items-center gap-2 mb-2">
                <span className="text-sm text-gray-300">Total Balance</span>
                <button onClick={() => setHideBalance(!hideBalance)} className="text-gray-400 hover:text-white transition-colors">
                   {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
             </div>
             <h1 className="text-4xl md:text-5xl font-black tracking-tight">
                {hideBalance ? '₦ •••••' : formatCurrency(balance)}
             </h1>
          </div>

          {/* Bottom Actions */}
          {isAdmin && (
             <div className="flex items-center justify-between gap-4 pt-4 border-t border-white/10">
                <button 
                  onClick={() => router.push('/dashboard/add-money')}
                  className="flex-1 bg-[#2A2A2A] hover:bg-[#333333] text-white py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                   <Plus className="w-4 h-4" /> Deposit
                </button>
                <button 
                  onClick={() => router.push('/dashboard/transfer')}
                  className="flex-1 bg-[#2A2A2A] hover:bg-[#333333] text-white py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                   Transfer <ArrowRight className="w-4 h-4 -rotate-45" />
                </button>
             </div>
          )}
       </div>
    </div>
  )
}
