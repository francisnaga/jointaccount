'use client'

import * as React from 'react'
import { Moon, Sun } from '@/components/icons'
import { useTheme } from 'next-themes'

export function ThemeToggle({ variant = 'sidebar' }: { variant?: 'sidebar' | 'header' | 'compact' }) {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = resolvedTheme === 'dark'

  if (variant === 'header') {
    return (
      <button
        type="button"
        onClick={() => mounted && setTheme(isDark ? 'light' : 'dark')}
        aria-label={mounted ? (isDark ? 'Switch to light mode' : 'Switch to dark mode') : 'Toggle theme'}
        className="w-10 h-10 min-h-0 flex items-center justify-center rounded-md text-white/90 hover:text-white hover:bg-white/10 transition-colors"
      >
        {mounted && isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    )
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={() => mounted && setTheme(isDark ? 'light' : 'dark')}
        aria-label={mounted ? (isDark ? 'Switch to light mode' : 'Switch to dark mode') : 'Toggle theme'}
        className="w-10 h-10 min-h-0 flex items-center justify-center rounded-md text-foreground hover:bg-muted transition-colors"
      >
        {mounted && isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    )
  }

  if (!mounted) {
    return (
      <div className="flex items-center justify-between w-full p-2.5 rounded-lg bg-secondary border border-border">
        <span className="text-xs font-semibold text-muted-foreground px-1">Appearance</span>
        <div className="flex items-center gap-1.5 opacity-40">
          <Sun className="w-3.5 h-3.5 text-muted-foreground" />
          <Moon className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative flex items-center justify-between w-full p-2 rounded-lg bg-secondary hover:bg-muted transition-colors border border-border"
      aria-label="Toggle theme"
    >
      <span className="text-xs font-semibold text-foreground px-2">
        {isDark ? 'Dark mode' : 'Light mode'}
      </span>
      <div className="flex items-center gap-1 bg-background p-1 rounded-md border border-border/60">
        <div className={`p-1.5 rounded transition-colors ${!isDark ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
          <Sun className="w-3.5 h-3.5" />
        </div>
        <div className={`p-1.5 rounded transition-colors ${isDark ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
          <Moon className="w-3.5 h-3.5" />
        </div>
      </div>
    </button>
  )
}
