import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserPlus, FileText, ArrowUpRight, ArrowDownLeft, Trash2, CreditCard, Layers, Shield, History, Landmark } from 'lucide-react'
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
      <section className="space-y-6">
        <Link href={`/admin/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-xs font-semibold   group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Return to Portfolio Overview
        </Link>

        <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground  leading-tight">All transactions</h1>
            <p className="text-muted-foreground mt-3 font-semibold   text-xs ">Complete Transactional Audit for {wallet.name}</p>
        </div>
      </section>

      <div className="space-y-5">
            <div className="bg-card border border-border rounded-lg overflow-hidden ">
                <div className="divide-y divide-border">
                    {transactions?.map((tx) => (
                        <div key={tx.id} className="p-6 md:p-8 flex flex-row items-center justify-between hover:bg-primary/[0.02] transition-colors group gap-4">
                            <div className="flex items-center gap-4 md:gap-6 min-w-0">
                                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-lg flex items-center justify-center border border-border transition-transform  shrink-0 ${tx.type === 'credit' ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6 md:w-7 md:h-7" /> : <ArrowUpRight className="w-6 h-6 md:w-7 md:h-7" />}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-foreground text-sm md:text-lg font-semibold tracking-tight truncate group-hover:text-primary transition-colors">{tx.source || 'Authorized Transfer'}</p>
                                    <div className="flex items-center gap-3 text-xs md:text-xs text-muted-foreground font-semibold   mt-1.5  flex-wrap">
                                        <span>{new Date(tx.transaction_date).toLocaleString()}</span>
                                        <span className="w-1 md:w-1.5 h-1 md:h-1.5 bg-border rounded-full" />
                                        <span className={tx.status === 'completed' ? 'text-primary' : ''}>{tx.status}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 shrink-0">
                                <p className={`text-lg md:text-2xl font-semibold tabular-nums text-right ${tx.type === 'credit' ? 'text-primary' : 'text-foreground'}`}>
                                    {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </p>
                                <div className="hidden md:flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Link 
                                        href={`/admin/wallets/${wallet.id}/transactions/${tx.id}/edit`}
                                        className="p-3 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                                    >
                                        <FileText className="w-5 h-5" />
                                    </Link>
                                    <form action={deleteTransaction}>
                                        <input type="hidden" name="id" value={tx.id} />
                                        <input type="hidden" name="wallet_id" value={wallet.id} />
                                        <button type="submit" className="p-3 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    ))}
                    {(!transactions || transactions.length === 0) && (
                        <div className="py-8 text-center text-muted-foreground  font-semibold   text-xs">
                            Ledger is currently empty.
                        </div>
                    )}
                </div>
            </div>
      </div>
    </div>
  )
}
