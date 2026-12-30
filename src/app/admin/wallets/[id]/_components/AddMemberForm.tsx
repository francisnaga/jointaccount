
'use client'

import { useActionState } from 'react'
import { UserPlus, Loader2, Mail } from '@/components/icons'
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
        <label className="block text-xs font-semibold text-muted-foreground">
          Add member by email
        </label>
        <div className="relative group">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="email"
            name="email"
            required
            placeholder="member@example.com"
            className="w-full pl-10 pr-14 py-3 bg-secondary border border-border rounded-md text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none placeholder:text-muted-foreground/50 transition-colors"
          />
          <SubmitButton
            aria-label="Add member"
            className="absolute right-1.5 top-1.5 bottom-1.5 min-h-0 w-9 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md"
          >
            <UserPlus className="w-4 h-4" />
          </SubmitButton>
        </div>
      </form>

      {state?.error && (
        <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-lg   ">
             <p className="text-xs  font-semibold  text-red-400">
                {state.error}
             </p>
        </div>
      )}
      {state?.success && (
        <div className="p-4 bg-primary/5 border border-primary/10 rounded-lg    text-center">
             <p className="text-xs font-semibold text-primary">
                Member added
             </p>
        </div>
      )}
    </div>
  )
}
