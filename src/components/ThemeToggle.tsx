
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
      <div className="flex items-center justify-between w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-transparent">
        <span className="text-sm font-medium text-slate-400">Appearance</span>
        <div className="flex items-center gap-2">
            <div className="p-1 rounded-md text-slate-400 opacity-20"><Sun className="w-4 h-4" /></div>
            <div className="p-1 rounded-md text-slate-400 opacity-20"><Moon className="w-4 h-4" /></div>
        </div>
      </div>
    )
  }

  const isDark = resolvedTheme === 'dark'

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative flex items-center justify-between w-full p-2 rounded-xl bg-slate-200/50 dark:bg-slate-900/50 hover:bg-emerald-500/10 transition-all border border-transparent hover:border-emerald-500/20 group"
      aria-label="Toggle theme"
    >
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-emerald-500 px-2 transition-colors">
        {isDark ? 'Obsidian' : 'Prism'}
      </span>
      <div className="flex items-center gap-1 bg-white/50 dark:bg-black/50 p-1 rounded-lg">
        <div className={`p-1.5 rounded-md transition-all ${!isDark ? 'bg-white shadow-sm text-emerald-600 scale-110' : 'text-slate-500'}`}>
          <Sun className="w-3.5 h-3.5" />
        </div>
        <div className={`p-1.5 rounded-md transition-all ${isDark ? 'bg-slate-800 shadow-sm text-emerald-400 scale-110' : 'text-slate-500'}`}>
          <Moon className="w-3.5 h-3.5" />
        </div>
      </div>
    </button>
  )
}
