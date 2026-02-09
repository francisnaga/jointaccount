
import { createClient } from '@/utils/supabase/server'
import { Wallet, ArrowUpRight, ArrowDownLeft, TrendingUp, History, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // Fetch full_name and username from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, username')
    .eq('id', user.id)
    .single()

  const displayName = profile?.full_name || profile?.username || user?.email?.split('@')[0]

  // Fetch wallets and transactions
  const { data: wallets } = await supabase.from('wallets').select('*').order('created_at', { ascending: false })
  const { data: balances } = await supabase.from('wallet_balance_view').select('balance')
  const totalBalance = balances?.reduce((acc, curr) => acc + Number(curr.balance), 0) || 0

  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select('*, wallets (name)')
    .order('transaction_date', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase italic px-1">
            Welcome, {displayName}
          </h1>
          <p className="text-emerald-500/60 mt-2 font-black uppercase tracking-[0.3em] text-[10px] px-1">Financial Intelligence System Activated</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-sm font-bold shadow-sm">
            <Sparkles className="w-4 h-4" />
            <span className="uppercase tracking-widest text-[10px]">Core Member</span>
        </div>
      </section>

      {/* Main Stats Card */}
      <section className="relative overflow-hidden bg-card border border-border rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-emerald-950/20">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 blur-[100px] rounded-full -mr-20 -mt-20" />
        <div className="relative z-10">
            <p className="text-emerald-500/60 uppercase tracking-[0.3em] text-[10px] font-black">Net Liquidity</p>
            <h2 className="text-6xl md:text-7xl font-black mt-4 tracking-tighter tabular-nums text-foreground">
                ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/dashboard/wallets" className="px-6 py-3 bg-foreground text-background rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg">
                    Manage Wallets
                </Link>
                <div className="px-6 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-sm font-bold">
                    {wallets?.length || 0} Active Channels
                </div>
            </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Recent Transactions */}
        <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                    <History className="w-6 h-6 text-emerald-500" />
                    Activity
                </h2>
                <Link href="/dashboard/wallets" className="text-sm font-bold text-muted-foreground hover:text-emerald-500 transition-colors uppercase tracking-widest text-[10px]">View All</Link>
            </div>
            
            <div className="bg-card border border-border rounded-[2rem] overflow-hidden shadow-sm">
                <div className="divide-y divide-border">
                    {recentTransactions?.map((tx) => (
                        <Link 
                            key={tx.id} 
                            href={`/dashboard/wallets/${tx.wallet_id}/transactions/${tx.id}`}
                            className="p-6 flex items-center justify-between hover:bg-emerald-500/5 transition-colors group"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-secondary text-muted-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                                </div>
                                <div className="min-w-0">
                                    <p className="font-bold text-foreground truncate">{tx.source || 'Payment'}</p>
                                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate uppercase tracking-widest font-black opacity-60">
                                        {tx.wallets?.name} • {new Date(tx.transaction_date).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right ml-4 flex items-center gap-4">
                                <p className={`text-xl font-black ${tx.type === 'credit' ? 'text-emerald-500' : 'text-foreground'}`}>
                                    {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString()}
                                </p>
                                <ArrowUpRight className="w-4 h-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                            </div>
                        </Link>
                    ))}
                    {(!recentTransactions || recentTransactions.length === 0) && (
                        <div className="py-20 text-center text-muted-foreground italic font-black uppercase tracking-widest text-[10px]">
                            No movements detected.
                        </div>
                    )}
                </div>
            </div>
        </section>

        {/* Quick Access Wallets */}
        <section className="space-y-6">
             <h2 className="text-2xl font-black tracking-tight flex items-center gap-3 px-2">
                <Wallet className="w-6 h-6 text-emerald-500" />
                Channels
            </h2>
            <div className="grid gap-4">
                {wallets?.map(wallet => (
                    <Link 
                        key={wallet.id} 
                        href={`/dashboard/wallets/${wallet.id}`}
                        className="group bg-card border border-border p-8 rounded-[2rem] flex items-center justify-between hover:border-emerald-500/50 premium-card shadow-sm"
                    >
                        <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-secondary rounded-2xl flex items-center justify-center text-muted-foreground group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-inner">
                                <Wallet className="w-7 h-7" />
                            </div>
                            <div>
                                <p className="font-bold text-xl group-hover:text-emerald-500 transition-colors tracking-tight text-foreground">{wallet.name}</p>
                                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] mt-1">Shared Account</p>
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center group-hover:bg-emerald-500 group-hover:border-emerald-500 group-hover:text-white transition-all text-muted-foreground">
                            <ArrowUpRight className="w-5 h-5" />
                        </div>
                    </Link>
                ))}
                 {wallets?.length === 0 && (
                      <div className="p-16 text-center bg-card rounded-[2rem] border-2 border-dashed border-border">
                        <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px]">Waiting for admin assignment</p>
                      </div>
                 )}
            </div>
        </section>
      </div>
    </div>
  )
}
