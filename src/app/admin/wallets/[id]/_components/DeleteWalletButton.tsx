
'use client'

import { Trash2 } from 'lucide-react'
import { deleteWallet } from '../../actions'
import { SubmitButton } from '@/components/SubmitButton'

export default function DeleteWalletButton({ id }: { id: string }) {
  return (
    <form 
      action={deleteWallet} 
      className="flex items-center" 
      onSubmit={(e) => !confirm('CRITICAL: Purge this financial environment and all constituent data?') && e.preventDefault()}
    >
        <input type="hidden" name="id" value={id} />
        <SubmitButton 
            className="p-3 text-muted-foreground hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all"
            title="Purge Channel"
        >
            <Trash2 className="w-6 h-6" />
        </SubmitButton>
    </form>
  )
}
