import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Landmark, Layers, Shield, ArrowUpRight, ArrowDownLeft, CreditCard } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default async function ViewerWalletDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  // RLS ensures viewer can only see this if they are a member!
  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('id', id)
    .single()

  if (!wallet) notFound()

  const { data: balanceData } = await supabase
    .from('wallet_balance_view')
    .select('balance')
    .eq('wallet_id', id)
    .single()

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('wallet_id', id)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      {/* Header */}
      <section className="space-y-6">
        <Link href="/dashboard/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-micro font-bold group px-1">
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            Portfolio Accounts
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center text-primary shadow-sm shrink-0">
                    <CreditCard className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                     <h1 className="text-4xl font-bold tracking-tight text-foreground uppercase">{wallet.name}</h1>
                      <div className="flex items-center gap-2 mt-2">
                          <span className="text-primary text-meta font-bold opacity-80">Premium Asset</span>
                          <span className="w-1 h-1 bg-border rounded-full" />
                          <span className="text-muted-foreground text-meta opacity-40 uppercase">Status: Active</span>
                      </div>
                </div>
            </div>
            
            <Card className="w-full md:w-auto border-border px-8 py-6 rounded-2xl flex flex-col items-end shadow-sm relative overflow-hidden bg-card">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-[30px] rounded-full -mr-8 -mt-8" />
                <p className="text-micro text-muted-foreground mb-1 relative z-10 opacity-30">Account Balance</p>
                <p className="text-4xl font-bold text-foreground tracking-tight tabular-nums relative z-10">
                    ${Number(balanceData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
            </Card>
        </div>
      </section>

      <div className="space-y-8">
          <h2 className="flex items-center gap-2 text-meta text-muted-foreground px-2">
            <Layers className="w-3.5 h-3.5 text-primary opacity-50" />
            Recent Transactions
        </h2>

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
                    {transactions && transactions.length > 0 && (
                        <Link 
                            href={`/dashboard/wallets/${wallet.id}/history`}
                            className="block p-6 text-center text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground hover:text-primary hover:bg-primary/[0.02] transition-all border-t border-border"
                        >
                            View Full History Log
                        </Link>
                    )}
                    {(!transactions || transactions.length === 0) && (
                        <div className="py-20 text-center text-muted-foreground italic font-black uppercase tracking-widest text-xs opacity-20">
                            No recent activity recorded.
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
