
'use client'

import { useState } from 'react'
import { Shield, RefreshCcw, Loader2 } from '@/components/icons'
import { correctBalance } from '../actions'
import { SubmitButton } from '@/components/SubmitButton'

export default function BalanceCorrectionForm({ walletId, currentBalance }: { walletId: string, currentBalance: number }) {
  const [isEditing, setIsEditing] = useState(false)
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsPending(true)
    const formData = new FormData(e.currentTarget)
    try {
        await correctBalance(formData)
        setIsEditing(false)
    } finally {
        setIsPending(false)
    }
  }

  if (!isEditing) {
    return (
        <button 
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 text-xs font-semibold text-primary hover:underline transition-colors mt-1 min-h-0 py-1"
        >
            <RefreshCcw className="w-3.5 h-3.5" />
            Adjust balance
        </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 p-4 bg-card border border-border rounded-lg space-y-3">
        <input type="hidden" name="wallet_id" value={walletId} />
        <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-primary">New balance</label>
            <Shield className="w-4 h-4 text-primary" />
        </div>
        <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary font-semibold">$</span>
            <input 
                type="number"
                name="target_balance"
                step="0.01"
                required
                autoFocus
                defaultValue={currentBalance}
                className="w-full pl-8 pr-3 py-2.5 bg-secondary border border-border rounded-md text-foreground font-semibold focus:border-primary outline-none transition-colors tabular-nums"
            />
        </div>
        <div className="flex gap-2">
            <SubmitButton 
                loadingText="Saving…"
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground py-2.5 rounded-md font-semibold text-xs"
            >
                Save balance
            </SubmitButton>
            <button 
                type="button" 
                onClick={() => setIsEditing(false)}
                className="px-4 py-2.5 bg-secondary text-foreground rounded-md text-xs font-semibold hover:bg-muted transition-colors"
            >
                Cancel
            </button>
        </div>
    </form>
  )
}
