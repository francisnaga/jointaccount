'use client'

import { Plus, ArrowRight, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function DashboardActions({ isAdmin }: { isAdmin: boolean }) {
  const [showToast, setShowToast] = useState(false)

  const router = useRouter()

  const handleAction = (route: string) => {
    if (!isAdmin) {
      setShowToast(true)
      setTimeout(() => setShowToast(false), 4000)
    } else {
      router.push(route)
    }
  }

  if (!isAdmin) {
    return null
  }

  return (
    <>
      <div className="flex items-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <button 
              onClick={() => handleAction('/dashboard/add-money')}
              className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all active:scale-95"
            >
                <Plus className="w-6 h-6" />
            </button>
            <span className="text-xs font-semibold text-foreground">Add Money</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button 
              onClick={() => handleAction('/dashboard/transfer')}
              className="w-14 h-14 bg-card border border-border text-foreground rounded-full flex items-center justify-center shadow-sm hover:shadow-md hover:-translate-y-1 transition-all active:scale-95"
            >
                <ArrowRight className="w-6 h-6" />
            </button>
            <span className="text-xs font-semibold text-foreground">Transfer</span>
          </div>
      </div>
    </>
  )
}
