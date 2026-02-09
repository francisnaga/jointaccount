
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Wallet, Layers, Shield, ArrowUpRight, ArrowDownLeft } from 'lucide-react'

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

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      {/* Header */}
      <section className="space-y-6">
        <Link href="/dashboard/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-emerald-500 transition-colors text-[10px] font-black uppercase tracking-[0.2em] group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Active Channels
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm">
                    <Wallet className="w-8 h-8" />
                </div>
                <div>
                     <h1 className="text-4xl font-black tracking-tighter text-foreground uppercase italic">{wallet.name}</h1>
                     <div className="flex items-center gap-2 mt-2">
                         <span className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em]">Authorized Stream</span>
                         <span className="w-1 h-1 bg-border rounded-full" />
                         <span className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Sync: Optimal</span>
                     </div>
                </div>
            </div>
            
            <div className="w-full md:w-auto bg-card border border-border px-8 py-6 rounded-[2rem] flex flex-col items-end shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-[30px] rounded-full -mr-8 -mt-8" />
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em] mb-1 relative z-10 opacity-40">Available Liquidity</p>
                <p className="text-4xl font-black text-foreground tracking-tighter tabular-nums relative z-10">
                    ${Number(balanceData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
            </div>
        </div>
      </section>

      <div className="space-y-8">
         <h2 className="text-2xl font-black text-foreground flex items-center gap-3 px-2 uppercase italic">
            <Layers className="w-6 h-6 text-emerald-500" />
            Ledger View
        </h2>

        <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-sm">
            <div className="divide-y divide-border">
                {transactions?.map((tx) => (
                    <Link 
                        key={tx.id} 
                        href={`/dashboard/wallets/${wallet.id}/transactions/${tx.id}`}
                        className="p-8 flex items-center justify-between hover:bg-emerald-500/5 transition-all group"
                    >
                        <div className="flex items-center gap-6">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-secondary text-muted-foreground'}`}>
                                {tx.type === 'credit' ? <ArrowDownLeft className="w-7 h-7" /> : <ArrowUpRight className="w-7 h-7" />}
                            </div>
                            <div>
                                <p className="text-foreground text-lg font-black tracking-tight">{tx.source || 'Payment Entry'}</p>
                                <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 opacity-40">
                                    <span>{new Date(tx.transaction_date).toLocaleDateString()}</span>
                                    <span className="w-1 h-1 bg-border rounded-full" />
                                    <span className={tx.status === 'completed' ? 'text-emerald-500 font-black opacity-100' : 'text-muted-foreground'}>{tx.status}</span>
                                </div>
                            </div>
                        </div>
                        <p className={`text-2xl font-black tabular-nums ${tx.type === 'credit' ? 'text-emerald-500' : 'text-foreground'}`}>
                            {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                    </Link>
                ))}
                {(!transactions || transactions.length === 0) && (
                    <div className="py-20 text-center text-muted-foreground italic font-black uppercase tracking-widest text-[10px] opacity-20">
                        No activity detected in stream.
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  )
}
