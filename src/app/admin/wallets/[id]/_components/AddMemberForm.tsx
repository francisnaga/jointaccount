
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
        <label className="block text-[10px] font-bold tracking-[0.3em] text-muted-foreground uppercase ml-1 opacity-60">
          Authorize Client by Email
        </label>
        <div className="relative group">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="email"
            name="email"
            required
            placeholder="client@institution.com"
            className="w-full pl-12 pr-12 py-4 bg-secondary border border-border rounded-xl text-sm font-bold text-foreground focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none placeholder:text-muted-foreground/30 transition-all font-medium"
          />
          <SubmitButton
            className="absolute right-2 top-2 bottom-2 w-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg shadow-md"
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
        <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl animate-in fade-in slide-in-from-top-1 text-center">
             <p className="text-[10px] uppercase font-bold tracking-widest text-primary">
                Client Access Authorized
             </p>
        </div>
      )}
    </div>
  )
}
