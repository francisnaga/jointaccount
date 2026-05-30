'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ChevronLeft, Loader2, DollarSign } from 'lucide-react'
import Link from 'next/link'
import { getCookie } from 'cookies-next'

export default function AddMoneyPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [amount, setAmount] = useState('')
  const [source, setSource] = useState('Deposit')
  const [category, setCategory] = useState('Salary')
  const [notes, setNotes] = useState('')
  
  // Format current date to YYYY-MM-DDThh:mm for datetime-local input
  const defaultDate = new Date().toISOString().slice(0, 16)
  const [txDate, setTxDate] = useState(defaultDate)

  const handleAddMoney = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    try {
      const activeWalletId = getCookie('active_wallet_id')
      if (!activeWalletId) throw new Error("No active account selected.")

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      // Fetch the wallet to ensure it exists
      const { data: wallet, error: walletError } = await supabase.from('wallets').select('id').eq('id', activeWalletId).single()
      if (walletError || !wallet) throw new Error("Account not found.")

      const numAmount = parseFloat(amount)
      if (isNaN(numAmount) || numAmount <= 0) throw new Error("Invalid amount")

      // Insert transaction
      const { error: txError } = await supabase.from('transactions').insert({
        wallet_id: activeWalletId,
        amount: numAmount,
        type: 'credit',
        status: 'completed',
        source: JSON.stringify({ name: source, category, notes }),
        transaction_date: new Date(txDate).toISOString(),
        created_by: user.id
      })

      if (txError) throw txError

      router.refresh()
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-right-4 pb-20">
       <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard" className="w-10 h-10 flex items-center justify-center bg-card border border-border rounded-xl text-foreground hover:bg-foreground/5 transition-colors">
             <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
             <h1 className="font-bold text-foreground text-lg">Add Money</h1>
             <p className="text-xs text-muted-foreground">Deposit funds to your account</p>
          </div>
       </div>

       {error && <div className="p-4 mb-6 bg-destructive/10 text-destructive rounded-2xl text-sm font-bold">{error}</div>}

       <form onSubmit={handleAddMoney} className="space-y-5">
          <div className="space-y-2">
             <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Amount</label>
             <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input suppressHydrationWarning 
                  type="number" 
                  step="0.01"
                  required
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-card border border-border py-4 pl-12 pr-4 rounded-2xl text-foreground font-bold focus:outline-none focus:border-primary transition-colors text-lg" 
                  placeholder="0.00"
                />
             </div>
          </div>

          <div className="space-y-2">
             <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Source</label>
             <input suppressHydrationWarning type="text" required value={source} onChange={e => setSource(e.target.value)} className="w-full bg-card border border-border p-4 rounded-2xl text-foreground font-bold focus:outline-none focus:border-primary transition-colors" placeholder="e.g. Salary, External Bank" />
          </div>

          <div className="space-y-2">
             <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Category</label>
             <select suppressHydrationWarning value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-card border border-border p-4 rounded-2xl text-foreground font-bold focus:outline-none focus:border-primary transition-colors appearance-none">
                <option value="Salary">Salary</option>
                <option value="Deposit">Deposit</option>
                <option value="Refund">Refund</option>
                <option value="Other">Other</option>
             </select>
          </div>

          <div className="space-y-2">
             <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Date & Time</label>
             <input suppressHydrationWarning type="datetime-local" required value={txDate} onChange={e => setTxDate(e.target.value)} className="w-full bg-card border border-border p-4 rounded-2xl text-foreground font-bold focus:outline-none focus:border-primary transition-colors" />
          </div>

          <div className="space-y-2">
             <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Notes (Optional)</label>
             <textarea suppressHydrationWarning value={notes} onChange={e => setNotes(e.target.value)} className="w-full bg-card border border-border p-4 rounded-2xl text-foreground focus:outline-none focus:border-primary transition-colors resize-none" rows={3} placeholder="Add a note for this deposit..." />
          </div>

          <div className="pt-4">
             <button suppressHydrationWarning type="submit" disabled={loading} className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-center shadow-lg hover:shadow-xl transition-all flex justify-center items-center gap-2">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Deposit'}
             </button>
          </div>
       </form>
    </div>
  )
}
