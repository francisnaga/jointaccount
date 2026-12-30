'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Dashboard error:', error)
  }, [error])

  return (
    <div className="panel p-6 max-w-md mx-auto my-8 space-y-4 text-center">
      <h2>Something went wrong</h2>
      <p className="text-sm text-muted-foreground break-words">
        {error?.message || 'We could not load this page.'}
      </p>
      {error?.digest && (
        <p className="text-xs text-muted-foreground font-mono">Ref: {error.digest}</p>
      )}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <Link href="/dashboard" className="btn btn-secondary">
          Back to Home
        </Link>
      </div>
    </div>
  )
}
