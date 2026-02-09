import React from 'react'

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      <div className="relative">
        {/* Admin Premium Spinner */}
        <div className="h-20 w-20 rounded-full border-t-2 border-emerald-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-10 w-10 rounded-full border-b-2 border-emerald-500/50 animate-spin-slow" />
        </div>
        <p className="mt-6 text-xs font-bold text-emerald-500 tracking-[0.3em] uppercase animate-pulse text-center">
            Securing Console
        </p>
      </div>
    </div>
  )
}
