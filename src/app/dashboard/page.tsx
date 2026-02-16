import { createClient } from '@/utils/supabase/server'
import { Landmark, ArrowUpRight, ArrowDownLeft, TrendingUp, History, Shield, CreditCard } from 'lucide-react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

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

  const walletIds = wallets?.map(w => w.id) || []

  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select('*, wallets (name)')
    .in('wallet_id', walletIds)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
        <div>
          <h1 className="text-2xl md:text-base font-bold text-foreground hover:text-primary transition-colors tracking-tight">
            Welcome, {displayName}
          </h1>
        </div>
        <div className="flex items-center gap-2.5 px-4 py-2 bg-primary/10 border border-primary/20 rounded-xl text-primary text-[10px] md:text-xs font-bold shadow-sm shrink-0">
            <Shield className="w-3.5 h-3.5" />
            <span className="uppercase tracking-[0.2em] leading-none">Platinum Tier</span>
        </div>
      </section>

      {/* Main Stats Card */}
      <Card className="relative overflow-hidden border-border rounded-3xl shadow-2xl p-0">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full -mr-20 -mt-20" />
        <CardContent className="p-8 md:p-12 relative z-10 text-left space-y-4">
            <p className="text-muted-foreground uppercase tracking-[0.4em] text-micro font-bold opacity-60">Total Available Balance</p>
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight tabular-nums text-foreground">
                ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <div className="mt-10 flex flex-wrap gap-4 pt-6">
                <Button asChild size="lg" className="rounded-xl text-micro font-bold uppercase tracking-widest px-8 h-14">
                    <Link href="/dashboard/wallets">Manage Portfolio</Link>
                </Button>
                <div className="px-6 h-14 bg-secondary border border-border rounded-xl text-foreground text-micro font-bold uppercase tracking-widest flex items-center">
                    {wallets?.length || 0} Registered Accounts
                </div>
            </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Recent Transactions */}
        <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="flex items-center gap-2 text-meta text-muted-foreground">
                    <History className="w-3.5 h-3.5 text-primary opacity-50" />
                    Recent Transactions
                </h2>
                <Link href="/dashboard/wallets" className="text-meta text-muted-foreground/50 hover:text-primary transition-colors">History</Link>
            </div>
            
            <Card className="border-border rounded-[2rem] overflow-hidden shadow-sm p-0">
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        {recentTransactions?.map((tx) => (
                            <Link 
                                key={tx.id} 
                                href={`/dashboard/wallets/${tx.wallet_id}/transactions/${tx.id}`}
                                className="p-6 flex flex-row items-center justify-between hover:bg-primary/[0.02] transition-colors group gap-4"
                            >
                                <div className="flex items-center gap-4 min-w-0">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${tx.type === 'credit' ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                                        {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-foreground text-sm md:text-base truncate group-hover:text-primary transition-colors">{tx.source || 'Payment'}</p>
                                        <div className="flex items-center gap-2 mt-1 truncate">
                                            <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest font-bold opacity-60">
                                                {tx.wallets?.name} • {new Date(tx.transaction_date).toLocaleDateString()}
                                            </p>
                                            {tx.status !== 'completed' && (
                                                <span className="text-[8px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-black uppercase tracking-tighter animate-pulse shrink-0">
                                                    {tx.status}
                                                </span >
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 shrink-0">
                                    <p className={`text-lg md:text-xl font-bold tabular-nums text-right ${tx.type === 'credit' ? 'text-primary' : 'text-foreground'}`}>
                                        {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString()}
                                    </p>
                                    <ArrowUpRight className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0 hidden md:block" />
                                </div>
                            </Link>
                        ))}
                        {(!recentTransactions || recentTransactions.length === 0) && (
                            <div className="py-20 text-center text-muted-foreground italic font-black uppercase tracking-widest text-micro opacity-20">
                                No movements detected.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>

        {/* Portfolio Assets */}
        <div className="space-y-6">
             <h2 className="flex items-center gap-2 text-meta text-muted-foreground px-2">
                <CreditCard className="w-3.5 h-3.5 text-primary opacity-50" />
                Portfolio Assets
            </h2>
            <div className="grid gap-4">
                {wallets?.map(wallet => (
                    <Link 
                        key={wallet.id} 
                        href={`/dashboard/wallets/${wallet.id}`}
                        className="group"
                    >
                        <Card className="border-border p-8 rounded-2xl flex items-center justify-between hover:border-primary/50 premium-card shadow-sm transition-all group-hover:-translate-y-1">
                            <div className="flex items-center gap-6">
                                <div className="w-14 h-14 bg-secondary rounded-xl flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all shadow-inner shrink-0">
                                    <CreditCard className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-bold text-xl group-hover:text-primary transition-colors tracking-tight text-foreground uppercase">{wallet.name}</p>
                                    <p className="text-micro text-muted-foreground font-bold uppercase tracking-[0.3em] mt-1 opacity-40">Reserve Account</p>
                                </div>
                            </div>
                            <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-all text-muted-foreground shrink-0">
                                <ArrowUpRight className="w-5 h-5" />
                            </div>
                        </Card>
                    </Link>
                ))}
                 {wallets?.length === 0 && (
                      <Card className="p-16 text-center border-dashed border-2 bg-transparent">
                          <p className="text-muted-foreground font-bold uppercase tracking-widest text-micro opacity-40">Pending Portfolio Assignment</p>
                      </Card>
                 )}
            </div>
        </div>
      </div>
    </div>
  )
}
