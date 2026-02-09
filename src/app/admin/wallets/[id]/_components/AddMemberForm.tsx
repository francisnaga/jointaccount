
'use client'

import { useActionState } from 'react'
import { UserPlus, Loader2, Mail } from 'lucide-react'
import { addMember } from '../actions'
import { SubmitButton } from '@/components/SubmitButton'

type InitialState = {
  error?: string
  success?: boolean
}

export default function AddMemberForm({ walletId }: { walletId: string }) {
  const [state, formAction, isPending] = useActionState(addMember, {} as InitialState)

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="wallet_id" value={walletId} />
        <label className="block text-[10px] font-black tracking-[0.3em] text-emerald-500/40 uppercase ml-1">
          Add Entity by Email
        </label>
        <div className="relative group">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-900/40 group-focus-within:text-emerald-500 transition-colors" />
          <input
            type="email"
            name="email"
            required
            placeholder="identity@collective.com"
            className="w-full pl-12 pr-12 py-4 bg-secondary border border-border rounded-2xl text-sm font-bold text-foreground focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none placeholder:text-muted-foreground/30 transition-all"
          />
          <SubmitButton
            className="absolute right-2 top-2 bottom-2 w-10 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl shadow-lg shadow-emerald-500/20"
          >
            <UserPlus className="w-4 h-4" />
          </SubmitButton>
        </div>
      </form>

      {state?.error && (
        <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl animate-in fade-in slide-in-from-top-1">
             <p className="text-[10px] uppercase font-black tracking-widest text-red-400">
                {state.error}
             </p>
        </div>
      )}
      {state?.success && (
        <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl animate-in fade-in slide-in-from-top-1 text-center">
             <p className="text-[10px] uppercase font-black tracking-widest text-emerald-400">
                Authorization Granted
             </p>
        </div>
      )}
    </div>
  )
}
