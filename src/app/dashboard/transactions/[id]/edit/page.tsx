'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ChevronLeft, Loader2, Save, Trash2 } from '@/components/icons'
import Link from 'next/link'
import { use } from 'react'

export default function EditTransactionPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const txId = resolvedParams.id
  
  const router = useRouter()
  const supabase = createClient()
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [amount, setAmount] = useState('')
  const [source, setSource] = useState('')
  const [category, setCategory] = useState('General')
  const [txDate, setTxDate] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    async function loadTx() {
       const { data: { user } } = await supabase.auth.getUser()
       if (!user) {
         router.push('/login')
         return
       }
       
       const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
       if (profile?.role !== 'admin') {
         setError("Access Denied: Only Admins can edit transactions.")
         setLoading(false)
         return
       }

       const { data, error: txError } = await supabase.from('transactions').select('*').eq('id', txId).single()
       if (txError || !data) {
          setError("Transaction not found.")
       } else {
          setAmount(Math.abs(data.amount).toString())
          
          // Parse JSON source
          let txName = data.source
          let txCat = data.category || 'General'
          let txNotes = data.notes || ''
          
          try {
            const parsed = JSON.parse(data.source || '{}')
            if (parsed.name) {
              txName = parsed.name
              txCat = parsed.category || 'General'
              txNotes = parsed.notes || ''
            }
          } catch {
             // Fallback
          }
          
          setSource(txName)
          setCategory(txCat)
          setNotes(txNotes)
          
          // Format date for datetime-local
          if (data.transaction_date) {
             const d = new Date(data.transaction_date)
             setTxDate(d.toISOString().slice(0, 16))
          }
       }
       setLoading(false)
    }
    loadTx()
  }, [txId, router, supabase])

  const handleSave = async (e: React.FormEvent) => {
     e.preventDefault()
     setSaving(true)
     setError(null)
     
     try {
       const numAmount = parseFloat(amount)
       if (isNaN(numAmount) || numAmount <= 0) throw new Error("Invalid amount")
       
       const { error: updateError } = await supabase.from('transactions').update({
         amount: numAmount,
         source: JSON.stringify({ name: source, category, notes }),
         transaction_date: new Date(txDate).toISOString()
       }).eq('id', txId)
       
       if (updateError) throw updateError
       
       router.push(`/dashboard/transactions/${txId}`)
       router.refresh()
     } catch (err: any) {
       setError(err.message)
       setSaving(false)
     }
  }

  const handleDelete = async () => {
     if (!confirm("Are you sure you want to permanently delete this transaction?")) return
     setSaving(true)
     try {
       await supabase.from('transactions').delete().eq('id', txId)
       router.push('/dashboard/transactions')
       router.refresh()
     } catch (err: any) {
       setError(err.message)
       setSaving(false)
     }
  }

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  
  if (error === "Access Denied: Only Admins can edit transactions.") {
      return <div className="p-5 text-center text-destructive font-semibold">{error}</div>
  }

  return (
    <div className="flex flex-col    pb-20">
       <div className="flex items-center gap-4 mb-8">
          <Link href={`/dashboard/transactions/${txId}`} className="w-10 h-10 flex items-center justify-center bg-card border border-border rounded-lg text-foreground hover:bg-foreground/5 transition-colors">
             <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
             <h1 className="font-semibold text-foreground text-lg">{source || 'Transaction'}</h1>
             <p className="text-xs text-muted-foreground">Edit Transaction</p>
          </div>
       </div>

       {error && <div className="p-4 mb-6 bg-destructive/10 text-destructive rounded-lg text-sm font-semibold">{error}</div>}

       <form onSubmit={handleSave} className="space-y-5">
          <div className="space-y-2">
             <label className="text-xs font-semibold text-muted-foreground  tracking-wider ml-1">Amount</label>
             <input suppressHydrationWarning type="number" step="0.01" required value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-card border border-border p-4 rounded-lg text-foreground font-semibold focus:outline-none focus:border-primary transition-colors" />
          </div>

          <div className="space-y-2">
             <label className="text-xs font-semibold text-muted-foreground  tracking-wider ml-1">Source / Recipient</label>
             <input suppressHydrationWarning type="text" required value={source} onChange={e => setSource(e.target.value)} className="w-full bg-card border border-border p-4 rounded-lg text-foreground font-semibold focus:outline-none focus:border-primary transition-colors" />
          </div>

          <div className="space-y-2">
             <label className="text-xs font-semibold text-muted-foreground  tracking-wider ml-1">Category</label>
             <select suppressHydrationWarning value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-card border border-border p-4 rounded-lg text-foreground font-semibold focus:outline-none focus:border-primary transition-colors appearance-none">
                <option value="Salary">Salary</option>
                <option value="Deposit">Deposit</option>
                <option value="Refund">Refund</option>
                <option value="General">General</option>
                <option value="Groceries">Groceries</option>
                <option value="Utilities">Utilities</option>
                <option value="Food & Dining">Food & Dining</option>
                <option value="Coffee">Coffee</option>
                <option value="Other">Other</option>
             </select>
          </div>

          <div className="space-y-2">
             <label className="text-xs font-semibold text-muted-foreground  tracking-wider ml-1">Date & Time</label>
             <input suppressHydrationWarning type="datetime-local" required value={txDate} onChange={e => setTxDate(e.target.value)} className="w-full bg-card border border-border p-4 rounded-lg text-foreground font-semibold focus:outline-none focus:border-primary transition-colors" />
          </div>

          <div className="space-y-2">
             <label className="text-xs font-semibold text-muted-foreground  tracking-wider ml-1">Notes</label>
             <textarea suppressHydrationWarning value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full bg-card border border-border p-4 rounded-lg text-foreground focus:outline-none focus:border-primary transition-colors resize-none" />
          </div>

          <div className="pt-4 flex gap-4">
             <button type="button" onClick={handleDelete} disabled={saving} className="flex-1 py-4 bg-red-500/10 text-red-500 rounded-lg font-semibold text-center hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2">
                <Trash2 className="w-4 h-4" /> Delete
             </button>
             <button suppressHydrationWarning type="submit" disabled={saving} className="flex-1 py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-center  hover: transition-all flex items-center justify-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save</>}
             </button>
          </div>
       </form>
    </div>
  )
}
