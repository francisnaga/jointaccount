import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Landmark, Layers, Shield, ArrowUpRight, ArrowDownLeft, CreditCard } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default async function ViewerWalletHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  // RLS ensures viewer can only see this if they are a member!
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
    <div className="max-w-5xl mx-auto space-y-10 pb-20 px-4 md:px-0">
      {/* Header */}
      <section className="space-y-6">
        <Link href={`/dashboard/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-micro font-bold group px-1">
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            Back to Account Overview
        </Link>

        <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-foreground uppercase leading-tight">History Log</h1>
            <p className="text-muted-foreground mt-3 font-bold uppercase tracking-[0.4em] text-[10px] opacity-40">Complete Financial Ledger for {wallet.name}</p>
        </div>
      </section>

      <div className="space-y-8">
        <Card className="border-border rounded-[2.5rem] overflow-hidden shadow-sm p-0">
            <CardContent className="p-0">
                <div className="divide-y divide-border">
                    {transactions?.map((tx) => (
                        <Link 
                            key={tx.id} 
                            href={`/dashboard/wallets/${wallet.id}/transactions/${tx.id}`}
                            className="p-6 md:p-8 flex flex-row items-center justify-between hover:bg-primary/[0.02] transition-all group gap-4"
                        >
                            <div className="flex items-center gap-4 md:gap-6 min-w-0">
                                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${tx.type === 'credit' ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6 md:w-7 md:h-7" /> : <ArrowUpRight className="w-6 h-6 md:w-7 md:h-7" />}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-foreground text-base md:text-lg font-bold tracking-tight truncate group-hover:text-primary transition-colors">{tx.source || 'Payment Entry'}</p>
                                    <div className="flex items-center gap-2 md:gap-3 text-[10px] md:text-xs text-muted-foreground font-bold uppercase tracking-[0.2em] mt-1.5 opacity-60 flex-wrap">
                                        <span>{new Date(tx.transaction_date).toLocaleDateString()}</span>
                                        <span className="w-1 h-1 bg-border rounded-full" />
                                        <span className={tx.status === 'completed' ? 'text-primary font-bold opacity-100' : ''}>{tx.status}</span>
                                    </div>
                                </div>
                            </div>
                            <p className={`text-lg md:text-2xl font-bold tabular-nums text-right shrink-0 ${tx.type === 'credit' ? 'text-primary' : 'text-foreground'}`}>
                                {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                        </Link>
                    ))}
                    {(!transactions || transactions.length === 0) && (
                        <div className="py-20 text-center text-muted-foreground italic font-black uppercase tracking-widest text-xs opacity-20">
                            No transactions recorded.
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
