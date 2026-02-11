import React from 'react'

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md">
      <div className="relative">
        {/* Premium Spinner */}
        <div className="h-16 w-16 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 rounded-full bg-primary/10 blur-xl animate-pulse" />
        </div>
        <p className="mt-4 text-sm font-bold text-primary tracking-[0.3em] uppercase animate-pulse text-center">
            Securing Connection...
        </p>
      </div>
    </div>
  )
}
