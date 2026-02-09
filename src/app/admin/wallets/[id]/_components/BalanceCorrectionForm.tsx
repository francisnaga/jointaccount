
'use client'

import { useState } from 'react'
import { Shield, RefreshCcw, Loader2 } from 'lucide-react'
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
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500 hover:text-emerald-400 transition-colors mt-2 opacity-60 hover:opacity-100"
        >
            <RefreshCcw className="w-3 h-3" />
            Override Liquidity Magnitude
        </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 p-6 bg-card border border-border rounded-3xl space-y-4 animate-in fade-in slide-in-from-top-2 shadow-2xl">
        <input type="hidden" name="wallet_id" value={walletId} />
        <div className="flex items-center justify-between">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">Target Balance</label>
            <Shield className="w-4 h-4 text-emerald-500" />
        </div>
        <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 font-black">$</span>
            <input 
                type="number"
                name="target_balance"
                step="0.01"
                required
                autoFocus
                defaultValue={currentBalance}
                className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-2xl text-foreground font-black focus:border-emerald-500 outline-none transition-all"
            />
        </div>
        <div className="flex gap-2">
            <SubmitButton 
                loadingText="Synchronizing..."
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-xl shadow-lg shadow-emerald-500/10"
            >
                Confirm Override
            </SubmitButton>
            <button 
                type="button" 
                onClick={() => setIsEditing(false)}
                className="px-4 py-3 bg-secondary text-muted-foreground rounded-xl text-[10px] font-black uppercase tracking-widest hover:text-foreground transition-colors"
            >
                Cancel
            </button>
        </div>
    </form>
  )
}
