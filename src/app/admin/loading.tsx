import React from 'react'

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 backdrop-blur-sm">
      <div className="flex flex-col items-center justify-center">
        <div className="h-12 w-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        <p className="mt-4 text-sm font-semibold text-muted-foreground text-center">
            Loading admin portal…
        </p>
      </div>
    </div>
  )
}
