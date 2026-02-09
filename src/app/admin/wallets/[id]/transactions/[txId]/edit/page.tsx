
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Sparkles, Save } from 'lucide-react'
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
      <Link href={`/admin/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-emerald-500 transition-colors text-[10px] font-black uppercase tracking-[0.2em] group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Registry
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase italic px-1">Modify Entry</h1>
          <p className="text-emerald-500/60 mt-2 font-black uppercase tracking-[0.2em] text-[10px] px-1">Adjusting identity: {txId.slice(0, 8)}</p>
        </div>
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-center justify-center text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
            <Sparkles className="w-8 h-8" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-[3rem] p-10 md:p-16 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full -mr-20 -mt-20" />
        
        <form action={updateTransaction} className="space-y-10 relative z-10">
          <input type="hidden" name="id" value={txId} />
          <input type="hidden" name="wallet_id" value={id} />

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500/40 ml-1">Flow Direction</label>
                <select 
                    name="type" 
                    defaultValue={tx.type}
                    className="w-full px-6 py-5 bg-secondary border border-border rounded-2xl text-foreground font-black focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all appearance-none cursor-pointer"
                >
                    <option value="debit">DEBIT (Outflow)</option>
                    <option value="credit">CREDIT (Inflow)</option>
                </select>
            </div>
            
            <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500/40 ml-1">Process Status</label>
                <select 
                    name="status" 
                    defaultValue={tx.status}
                    className="w-full px-6 py-5 bg-secondary border border-border rounded-2xl text-foreground font-black focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all appearance-none cursor-pointer"
                >
                    <option value="completed">COMPLETED</option>
                    <option value="pending">PENDING</option>
                    <option value="processed">PROCESSED</option>
                </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500/40 ml-1">Corrected Magnitude</label>
            <div className="relative group">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-emerald-500 group-focus-within:scale-125 transition-transform">$</span>
                <input 
                    type="number" 
                    name="amount" 
                    step="0.01" 
                    required
                    defaultValue={tx.amount}
                    className="w-full pl-14 pr-8 py-6 bg-secondary border border-border rounded-[2rem] text-3xl font-black text-foreground focus:ring-8 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all placeholder:text-muted-foreground/20 tabular-nums"
                />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500/40 ml-1">Override Description</label>
            <input 
                type="text" 
                name="source" 
                required
                defaultValue={tx.source}
                className="w-full px-8 py-5 bg-secondary border border-border rounded-2xl text-lg font-black text-foreground focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all placeholder:text-muted-foreground/20"
            />
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500/40 ml-1">Revised Timestamp</label>
            <input 
                type="date" 
                name="date" 
                defaultValue={new Date(tx.transaction_date).toISOString().split('T')[0]}
                className="w-full px-8 py-5 bg-secondary border border-border rounded-2xl text-foreground font-black focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <SubmitButton 
            loadingText="Saving..."
            className="w-full py-6 bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xl rounded-[2.5rem] shadow-2xl shadow-emerald-500/20"
          >
            Apply Overrides
            <Save className="w-6 h-6 group-hover:scale-110 transition-transform ml-3" />
          </SubmitButton>
        </form>
      </div>
    </div>
  )
}
