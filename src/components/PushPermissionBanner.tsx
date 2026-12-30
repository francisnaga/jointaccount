'use client'

import { useState, useEffect } from 'react'
import { BellRing } from '@/components/icons'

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

export function PushPermissionBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        setShow(true)
      }
    }
  }, [])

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

  const handleEnable = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        await subscribeToPush()
        setShow(false)
      }
    }
  }

  if (!show) return null

  return (
    <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 shrink-0 bg-primary/15 rounded-full flex items-center justify-center text-primary">
          <BellRing className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-foreground">Enable push notifications</h4>
          <p className="text-xs text-muted-foreground">Get notified about deposits and transfers.</p>
        </div>
      </div>
      <button 
        onClick={handleEnable}
        className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md text-xs font-semibold transition-colors shrink-0"
      >
        Enable
      </button>
    </div>
  )
}
