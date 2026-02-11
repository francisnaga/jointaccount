
'use client'

import * as React from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="flex items-center justify-between w-full p-2.5 rounded-lg bg-secondary/20 border border-transparent">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-20">Identity Style</span>
        <div className="flex items-center gap-2">
            <div className="p-1 text-muted-foreground opacity-10"><Sun className="w-3.5 h-3.5" /></div>
            <div className="p-1 text-muted-foreground opacity-10"><Moon className="w-3.5 h-3.5" /></div>
        </div>
      </div>
    )
  }

  const isDark = resolvedTheme === 'dark'

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative flex items-center justify-between w-full p-2 rounded-lg bg-secondary/50 hover:bg-accent/10 transition-all border border-transparent hover:border-accent/20 group"
      aria-label="Toggle theme"
    >
      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-accent px-2 transition-colors">
        {isDark ? 'Elite Dark' : 'Private Light'}
      </span>
      <div className="flex items-center gap-1 bg-background/50 p-1 rounded-md">
        <div className={`p-1.5 rounded-md transition-all ${!isDark ? 'bg-card shadow-sm text-accent scale-110' : 'text-muted-foreground'}`}>
          <Sun className="w-3.5 h-3.5" />
        </div>
        <div className={`p-1.5 rounded-md transition-all ${isDark ? 'bg-primary text-primary-foreground shadow-sm scale-110' : 'text-muted-foreground'}`}>
          <Moon className="w-3.5 h-3.5" />
        </div>
      </div>
    </button>
  )
}
