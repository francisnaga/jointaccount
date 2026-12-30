import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserPlus, FileText, ArrowUpRight, ArrowDownLeft, Trash2, CreditCard, Layers, Shield, History, Landmark } from '@/components/icons'
import { deleteTransaction } from '../actions'

export default async function AdminWalletHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('id', id)
    .single()

  if (!wallet) notFound()

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('wallet_id', id)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-20 px-4 md:px-0">
      {/* Header & Back Link */}
      <section className="space-y-4">
        <Link href={`/admin/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm font-semibold px-1">
            <ArrowLeft className="w-4 h-4" />
            Back to account
        </Link>

        <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground leading-tight">All transactions</h1>
            <p className="text-muted-foreground mt-1 text-sm">Full transaction history for {wallet.name}</p>
        </div>
      </section>

      <div className="space-y-5">
            <div className="bg-card border border-border rounded-lg overflow-hidden">
                <div className="divide-y divide-border">
                    {transactions?.map((tx) => {
                        let txName = tx.source || 'Transfer'
                        try { txName = JSON.parse(txName).name || txName } catch { /* plain text */ }
                        return (
                        <div key={tx.id} className="p-4 sm:p-5 flex flex-row items-center justify-between hover:bg-muted/50 transition-colors group gap-3">
                            <div className="flex items-center gap-3.5 min-w-0">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-muted text-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-foreground text-sm md:text-base font-semibold tracking-tight truncate">{txName}</p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5 flex-wrap">
                                        <span>{new Date(tx.transaction_date).toLocaleString()}</span>
                                        <span className="w-1 h-1 bg-border rounded-full" />
                                        <span className="capitalize">{tx.status}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                                <p className={`text-base md:text-lg font-semibold tabular-nums text-right ${tx.type === 'credit' ? 'text-success' : 'text-foreground'}`}>
                                    {tx.type === 'credit' ? '+' : '−'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </p>
                                <div className="hidden md:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Link 
                                        href={`/admin/wallets/${wallet.id}/transactions/${tx.id}/edit`}
                                        className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
                                        aria-label="Edit transaction"
                                    >
                                        <FileText className="w-4 h-4" />
                                    </Link>
                                    <form action={deleteTransaction}>
                                        <input type="hidden" name="id" value={tx.id} />
                                        <input type="hidden" name="wallet_id" value={wallet.id} />
                                        <button type="submit" aria-label="Delete transaction" className="p-2 min-h-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                        )
                    })}
                    {(!transactions || transactions.length === 0) && (
                        <div className="py-8 text-center text-muted-foreground text-sm">
                            No transactions yet.
                        </div>
                    )}
                </div>
            </div>
      </div>
    </div>
  )
}
