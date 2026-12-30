
'use client'

import { Trash2 } from '@/components/icons'
import { deleteWallet } from '../../actions'
import { SubmitButton } from '@/components/SubmitButton'

export default function DeleteWalletButton({ id }: { id: string }) {
  return (
    <form 
      action={deleteWallet} 
      className="flex items-center" 
      onSubmit={(e) => !confirm('Delete this account and all its transactions? This cannot be undone.') && e.preventDefault()}
    >
        <input type="hidden" name="id" value={id} />
        <SubmitButton 
            className="p-2.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
            title="Delete account"
        >
            <Trash2 className="w-6 h-6" />
        </SubmitButton>
    </form>
  )
}
