'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import { CheckCircle } from '@/components/icons'
import { getCookie } from 'cookies-next'

export default function AddMoneyPage() {
  const router = useRouter()
  const [review, setReview] = useState(false)
  const [done, setDone] = useState(false)
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [amount, setAmount] = useState('')
  const [source, setSource] = useState('Deposit')
  const [category, setCategory] = useState('Salary')
  const [notes, setNotes] = useState('')
  
  // Format current date to YYYY-MM-DDThh:mm for datetime-local input
  const defaultDate = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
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
      setDone(true)
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  if (done) return (
    <div className="max-w-lg mx-auto panel p-6 text-center space-y-3" role="status">
      <CheckCircle className="w-16 h-16 mx-auto text-success" weight="fill" />
      <h1>Deposit recorded</h1>
      <p className="text-4xl font-light tabular-nums">${Number(amount).toFixed(2)}</p>
      <p className="text-muted-foreground">Open it in Activity to view or download the receipt.</p>
      <Link href="/dashboard/transactions" className="btn btn-primary">View activity</Link>
      <Link href="/dashboard" className="btn btn-secondary">Back to accounts</Link>
    </div>
  )

  const rows = [['Amount', `$${Number(amount).toFixed(2)}`], ['Money from', source], ['Category', category], ['Date', txDate.replace('T', ' ')], ['Memo', notes || 'None']]

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h1>{review ? 'Review and confirm' : 'Add money'}</h1>
      {error && <p role="alert" className="panel p-3 text-destructive">{error}</p>}
      <form onSubmit={e => { if (review) { handleAddMoney(e) } else { e.preventDefault(); setReview(true) } }} className="panel p-5 space-y-4">
        {review ? (
          <dl className="divide-y divide-border">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold text-right break-words min-w-0">{v}</dd></div>
            ))}
          </dl>
        ) : (
          <>
            <label className="block font-semibold">Amount (USD)<input className="field" type="number" inputMode="decimal" min="0.01" step="0.01" required value={amount} onChange={e => setAmount(e.target.value)} /></label>
            <label className="block font-semibold">Money from<input className="field" required value={source} onChange={e => setSource(e.target.value)} /></label>
            <label className="block font-semibold">Category<select className="field" value={category} onChange={e => setCategory(e.target.value)}><option>Salary</option><option>Deposit</option><option>Refund</option><option>Other</option></select></label>
            <label className="block font-semibold">Date<input className="field" type="datetime-local" required value={txDate} onChange={e => setTxDate(e.target.value)} /></label>
            <label className="block font-semibold">Memo (optional)<input className="field" value={notes} onChange={e => setNotes(e.target.value)} /></label>
          </>
        )}
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Submitting…' : review ? 'Confirm deposit' : 'Continue'}
        </button>
        {review
          ? <button type="button" disabled={loading} onClick={() => setReview(false)} className="w-full font-semibold text-primary">Edit details</button>
          : <Link href="/dashboard" className="block text-center font-semibold text-primary py-2">Cancel</Link>}
      </form>
    </div>
  )
}
