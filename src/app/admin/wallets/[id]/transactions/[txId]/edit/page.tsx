
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, History, Save, ShieldCheck, CreditCard } from '@/components/icons'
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
    <div className="max-w-3xl mx-auto space-y-5 pb-24">
      <Link href={`/admin/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm font-semibold px-1">
            <ArrowLeft className="w-4 h-4" />
            Back to account
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground px-1">Edit transaction</h1>
          <p className="text-muted-foreground mt-1 text-xs px-1">Reference: {txId.slice(0, 8).toUpperCase()}</p>
        </div>
        <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary">
            <History className="w-7 h-7" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 md:p-10">
        
        <form action={updateTransaction} className="space-y-6">
          <input type="hidden" name="id" value={txId} />
          <input type="hidden" name="wallet_id" value={id} />

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground block">Type</label>
                <select 
                    name="type" 
                    defaultValue={tx.type}
                    className="w-full px-4 py-3.5 bg-secondary border border-border rounded-md text-foreground font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-colors cursor-pointer"
                >
                    <option value="debit">Money out</option>
                    <option value="credit">Money in</option>
                </select>
            </div>
            
            <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground block">Status</label>
                <select 
                    name="status" 
                    defaultValue={tx.status}
                    className="w-full px-4 py-3.5 bg-secondary border border-border rounded-md text-foreground font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-colors cursor-pointer"
                >
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="processed">Processed</option>
                </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground block">Amount (USD)</label>
            <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-semibold text-primary">$</span>
                <input 
                    type="number" 
                    name="amount" 
                    step="0.01" 
                    required
                    defaultValue={tx.amount}
                    className="w-full pl-10 pr-4 py-4 bg-secondary border border-border rounded-md text-2xl sm:text-3xl font-semibold text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-colors tabular-nums"
                />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground block">Description</label>
            <input 
                type="text" 
                name="source" 
                required
                defaultValue={tx.source}
                className="w-full px-4 py-3.5 bg-secondary border border-border rounded-md text-base font-semibold text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground block">Date</label>
            <input 
                type="date" 
                name="date" 
                defaultValue={new Date(tx.transaction_date).toISOString().split('T')[0]}
                className="w-full px-4 py-3.5 bg-secondary border border-border rounded-md text-foreground font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-colors"
            />
          </div>

          <SubmitButton 
            loadingText="Saving…"
            className="w-full py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm rounded-md transition-colors flex items-center justify-center gap-2"
          >
            Save changes
            <Save className="w-4 h-4" />
          </SubmitButton>
        </form>
      </div>
    </div>
  )
}
