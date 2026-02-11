
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, History, Save, ShieldCheck, CreditCard } from 'lucide-react'
import { SubmitButton } from '@/components/SubmitButton'
import { updateTransaction } from '../../../actions'

export default async function EditTransactionPage({ 
  params 
}: { 
  params: Promise<{ id: string, txId: string }> 
}) {
  const supabase = await createClient()
  const { id, txId } = await params

  const { data: tx } = await supabase
    .from('transactions')
    .select('*')
    .eq('id', txId)
    .single()

  if (!tx) notFound()

  return (
    <div className="max-w-3xl mx-auto space-y-12 pb-24">
      <Link href={`/admin/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-[10px] font-bold uppercase tracking-[0.2em] group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Statement
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground uppercase px-1">Adjust Entry</h1>
          <p className="text-muted-foreground mt-2 font-medium uppercase tracking-[0.4em] text-[10px] px-1 opacity-60">Modifying Archive Index: {txId.slice(0, 8).toUpperCase()}</p>
        </div>
        <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center text-primary shadow-sm transition-transform hover:scale-105">
            <History className="w-8 h-8" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-3xl p-10 md:p-16 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full -mr-20 -mt-20" />
        
        <form action={updateTransaction} className="space-y-10 relative z-10">
          <input type="hidden" name="id" value={txId} />
          <input type="hidden" name="wallet_id" value={id} />

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground ml-1 opacity-60">Movement Direction</label>
                <select 
                    name="type" 
                    defaultValue={tx.type}
                    className="w-full px-6 py-5 bg-secondary border border-border rounded-xl text-foreground font-bold focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all appearance-none cursor-pointer"
                >
                    <option value="debit">DEBIT (Outflow)</option>
                    <option value="credit">CREDIT (Inflow)</option>
                </select>
            </div>
            
            <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground ml-1 opacity-60">Validation Status</label>
                <select 
                    name="status" 
                    defaultValue={tx.status}
                    className="w-full px-6 py-5 bg-secondary border border-border rounded-xl text-foreground font-bold focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all appearance-none cursor-pointer"
                >
                    <option value="completed">COMPLETED</option>
                    <option value="pending">PENDING</option>
                    <option value="processed">PROCESSED</option>
                </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground ml-1 opacity-60">Corrected Magnitude</label>
            <div className="relative group">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-bold text-primary group-focus-within:scale-110 transition-transform">$</span>
                <input 
                    type="number" 
                    name="amount" 
                    step="0.01" 
                    required
                    defaultValue={tx.amount}
                    className="w-full pl-14 pr-8 py-8 bg-secondary border border-border rounded-2xl text-4xl font-bold text-foreground focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/20 tabular-nums"
                />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground ml-1 opacity-60">Entry Description</label>
            <input 
                type="text" 
                name="source" 
                required
                defaultValue={tx.source}
                className="w-full px-8 py-5 bg-secondary border border-border rounded-xl text-lg font-bold text-foreground focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/20"
            />
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground ml-1 opacity-60">Revised Timestamp</label>
            <input 
                type="date" 
                name="date" 
                defaultValue={new Date(tx.transaction_date).toISOString().split('T')[0]}
                className="w-full px-8 py-5 bg-secondary border border-border rounded-xl text-foreground font-bold focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all"
            />
          </div>

          <SubmitButton 
            loadingText="Synchronizing..."
            className="w-full py-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-[10px] uppercase tracking-[0.4em] rounded-xl shadow-xl transition-all flex items-center justify-center gap-3 group"
          >
            Authorize Changes
            <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </SubmitButton>
        </form>
      </div>
    </div>
  )
}
