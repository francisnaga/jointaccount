'use client'

import React, { Suspense, useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

export const NAV_START_EVENT = 'app:nav-start'

export function signalNavigationStart() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(NAV_START_EVENT))
  }
}

function ProgressBarInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<number | null>(null)
  const finishTimerRef = useRef<number | null>(null)
  const safetyRef = useRef<number | null>(null)

  const clearTimers = () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current)
    if (safetyRef.current) window.clearTimeout(safetyRef.current)
    timerRef.current = null
    finishTimerRef.current = null
    safetyRef.current = null
  }

  const start = () => {
    clearTimers()
    setVisible(true)
    setProgress(18)

    timerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev
        return prev + (90 - prev) * 0.14
      })
    }, 180)

    safetyRef.current = window.setTimeout(() => {
      done()
    }, 12000)
  }

  const done = () => {
    clearTimers()
    setProgress(100)
    finishTimerRef.current = window.setTimeout(() => {
      setVisible(false)
      setProgress(0)
    }, 180)
  }

  // Finish whenever the route or query changes
  useEffect(() => {
    done()
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams?.toString()])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const target = e.target as HTMLElement | null
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      if (anchor.target && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return

      const rawHref = anchor.getAttribute('href')
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return

      try {
        const nextUrl = new URL(anchor.href, window.location.href)
        if (nextUrl.origin !== window.location.origin) return
        if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) return
        start()
      } catch {
        // ignore invalid URLs
      }
    }

    const handleCustomStart = () => start()
    const handlePopState = () => done()

    document.addEventListener('click', handleClick, true)
    window.addEventListener(NAV_START_EVENT, handleCustomStart)
    window.addEventListener('popstate', handlePopState)

    return () => {
      document.removeEventListener('click', handleClick, true)
      window.removeEventListener(NAV_START_EVENT, handleCustomStart)
      window.removeEventListener('popstate', handlePopState)
      clearTimers()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!visible) return null

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[9999] h-[3px] pointer-events-none"
    >
      <div
        className="h-full bg-[#5AA2E6] shadow-[0_0_8px_rgba(90,162,230,0.65)] transition-[width,opacity] duration-150 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  )
}

export function LoadingToast() {
  return (
    <Suspense fallback={null}>
      <ProgressBarInner />
    </Suspense>
  )
}
