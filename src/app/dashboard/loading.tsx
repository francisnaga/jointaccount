import React from 'react'

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md">
      <div className="relative">
        {/* Premium Spinner */}
        <div className="h-16 w-16 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 rounded-full bg-emerald-500/10 blur-xl animate-pulse" />
        </div>
        <p className="mt-4 text-sm font-medium text-emerald-500 tracking-widest uppercase animate-pulse text-center">
            Loading
        </p>
      </div>
    </div>
  )
}
