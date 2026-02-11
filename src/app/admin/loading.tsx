import React from 'react'

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        {/* Admin Premium Spinner */}
        <div className="h-20 w-20 rounded-full border-t-2 border-primary animate-spin" />
        <div className="relative mt-10">
            <div className="h-10 w-10 rounded-full border-b-2 border-primary/50 animate-spin-slow" />
        </div>
        <p className="mt-6 text-xs font-bold text-primary tracking-[0.4em] uppercase animate-pulse text-center">
            Reserve Core Initializing...
        </p>
    </div>
    </div>
  )
}
