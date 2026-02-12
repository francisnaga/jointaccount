
'use client'

import { useState } from 'react'
import { Edit2, Check, X } from 'lucide-react'
import { updateWallet } from '../../actions'

export default function RenameWalletForm({ walletId, currentName }: { walletId: string, currentName: string }) {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(currentName)

  if (!isEditing) {
    return (
      <div className="flex items-center gap-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground uppercase truncate max-w-md">
          {currentName}
        </h1>
        <button 
          onClick={() => setIsEditing(true)}
          className="p-2 text-muted-foreground hover:text-primary transition-colors hover:bg-primary/5 rounded-lg"
          title="Rename Portfolio"
        >
          <Edit2 className="w-5 h-5" />
        </button>
      </div>
    )
  }

  return (
    <form action={async (formData) => {
      await updateWallet(formData)
      setIsEditing(false)
    }} className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
      <input type="hidden" name="id" value={walletId} />
      <input
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
        className="text-2xl md:text-4xl font-bold bg-secondary border border-primary/20 rounded-xl px-4 py-2 text-foreground focus:ring-2 focus:ring-primary/10 transition-all outline-none uppercase w-full max-w-lg"
      />
      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="p-3 bg-primary text-primary-foreground rounded-xl shadow-lg hover:bg-primary/90 transition-all"
          disabled={!name.trim() || name === currentName}
        >
          <Check className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setIsEditing(false)
            setName(currentName)
          }}
          className="p-3 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-xl transition-all border border-border"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </form>
  )
}
