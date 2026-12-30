'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from '@/components/icons'

export function LoadingToast() {
  const [isVisible, setIsVisible] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const handleStart = () => setIsVisible(true)
    const handleStop = () => setIsVisible(false)

    // Listen for navigation events
    const handlePopState = () => setIsVisible(false)
    window.addEventListener('popstate', handlePopState)

    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  if (!isVisible) return null

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50   ">
      <div className="flex items-center gap-3 bg-foreground text-background px-6 py-3 rounded-md  font-medium">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading...</span>
      </div>
    </div>
  )
}
