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

      {showToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-card border border-border px-6 py-4 rounded-2xl shadow-2xl z-50 animate-in fade-in zoom-in-95 flex items-center gap-4 max-w-[90vw] w-max">
           <div className="w-10 h-10 bg-destructive/10 text-destructive rounded-full flex items-center justify-center shrink-0">
             <ShieldAlert className="w-5 h-5" />
           </div>
           <div className="flex flex-col">
             <span className="font-bold text-foreground text-sm">Access Denied</span>
             <span className="text-muted-foreground text-xs font-medium">Only administrators can perform this action.</span>
           </div>
        </div>
      )}
    </>
  )
}
