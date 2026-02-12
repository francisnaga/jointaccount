import { createClient } from '@/utils/supabase/server'
import { CreditCard, Users, ArrowUpRight, ArrowDownLeft, Shield, Zap, History, Landmark } from 'lucide-react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const { count: walletCount } = await supabase.from('wallets').select('*', { count: 'exact', head: true })
  const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).neq('role', 'admin')
  
  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select('*, wallets (name)')
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-12 pb-24">
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-border/50">
        <div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-foreground uppercase leading-tight">
                Control Center
            </h1>
            <p className="text-muted-foreground mt-3 font-bold uppercase tracking-[0.4em] text-[10px] md:text-xs opacity-40">Reserve Secure Core Operational</p>
        </div>
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 px-5 py-3 bg-primary/10 border border-primary/20 rounded-xl text-primary text-[10px] md:text-xs font-bold uppercase tracking-widest shadow-sm">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                System Active
            </div>
        </div>
      </section>

      {/* Admin Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <StatCard 
            title="Managed Portfolios" 
            value={walletCount || 0} 
            icon={<CreditCard className="w-5 h-5 text-primary" />} 
            description="Active institutional accounts"
         />
         <StatCard 
            title="Verified Clients" 
            value={userCount || 0} 
            icon={<Users className="w-5 h-5 text-primary" />} 
            description="Linked private personas"
         />
         <StatCard 
            title="System Integrity" 
            value="Secure" 
            icon={<Shield className="w-5 h-5 text-primary" />} 
            description="End-to-end encryption active"
         />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <section className="xl:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="flex items-center gap-2 text-meta text-muted-foreground uppercase opacity-60">
                    <History className="w-3.5 h-3.5 text-primary opacity-50" />
                    Transaction Logs
                </h2>
                <Link href="/admin/wallets" className="text-meta text-muted-foreground/50 hover:text-primary transition-colors">Audit Portfolio</Link>
            </div>
            
            <Card className="border-border rounded-3xl overflow-hidden shadow-2xl p-0">
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        {recentTransactions?.map((tx) => (
                            <div key={tx.id} className="p-6 flex flex-row items-center justify-between hover:bg-primary/[0.02] transition-colors group gap-4">
                                <div className="flex items-center gap-4 min-w-0">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-border ${tx.type === 'credit' ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                                        {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-foreground text-sm md:text-base truncate">{tx.source || 'Verified Transfer'}</p>
                                        <p className="text-micro text-muted-foreground mt-1 uppercase font-medium tracking-[0.2em] truncate opacity-40">
                                            {tx.wallets?.name} • {new Date(tx.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className={`text-lg md:text-xl font-bold tabular-nums ${tx.type === 'credit' ? 'text-primary' : 'text-foreground'}`}>
                                        {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString()}
                                    </p>
                                    <span className="text-[9px] font-bold uppercase tracking-widest text-primary opacity-40">Validated</span>
                                </div>
                            </div>
                        ))}
                        {(!recentTransactions || recentTransactions.length === 0) && (
                            <div className="p-16 text-center text-muted-foreground italic font-black uppercase tracking-widest text-micro opacity-20">
                                No history detected
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </section>

        <section className="space-y-6">
             <h2 className="flex items-center gap-2 text-meta text-muted-foreground px-2 uppercase opacity-60">
                <Landmark className="w-3.5 h-3.5 text-primary opacity-50" />
                Operational Core
            </h2>
            <div className="grid gap-4">
                <Button asChild size="lg" className="h-auto bg-primary hover:bg-primary/90 p-10 rounded-3xl flex flex-col items-center justify-center text-center transition-all shadow-xl border-0">
                    <Link href="/admin/wallets/create">
                        <CreditCard className="w-10 h-10 mb-4 text-white" />
                        <p className="text-lg font-bold text-white uppercase tracking-wider leading-none">New Portfolio</p>
                        <p className="text-micro text-primary-foreground/60 mt-2 font-medium uppercase tracking-[0.2em]">Provision Secure Account</p>
                    </Link>
                </Button>
                <div className="grid grid-cols-2 gap-4">
                    <Link href="/admin/users" className="group">
                        <Card className="border-border p-6 rounded-2xl flex flex-col items-center justify-center text-center hover:border-primary/50 transition-all bg-card shadow-sm">
                            <Users className="w-6 h-6 mb-2 text-primary opacity-50 group-hover:opacity-100 transition-opacity" />
                            <p className="text-micro font-bold uppercase tracking-widest text-foreground">Clients</p>
                        </Card>
                    </Link>
                    <Link href="/admin/wallets" className="group">
                        <Card className="border-border p-6 rounded-2xl flex flex-col items-center justify-center text-center hover:border-primary/50 transition-all bg-card shadow-sm">
                            <CreditCard className="w-6 h-6 mb-2 text-primary opacity-50 group-hover:opacity-100 transition-opacity" />
                            <p className="text-micro font-bold uppercase tracking-widest text-foreground">Accounts</p>
                        </Card>
                    </Link>
                </div>
            </div>
        </section>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, description }: { title: string, value: string | number, icon: any, description: string }) {
    return (
        <Card className="border-border p-8 rounded-3xl shadow-xl group hover:border-primary/50 transition-all relative overflow-hidden bg-card">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full -mr-10 -mt-10" />
            <CardHeader className="p-0 mb-6 relative z-10">
                <div className="p-4 w-fit bg-primary/5 rounded-xl group-hover:scale-110 transition-transform">
                    {icon}
                </div>
            </CardHeader>
            <CardContent className="p-0 relative z-10">
                <p className="text-muted-foreground text-[11px] md:text-sm font-bold uppercase tracking-[0.3em] opacity-40">{title}</p>
                <p className="text-5xl md:text-6xl font-bold text-foreground mt-2 tracking-tight">{value}</p>
                <p className="text-[10px] md:text-sm text-muted-foreground font-medium uppercase tracking-[0.3em] mt-4 opacity-20">{description}</p>
            </CardContent>
        </Card>
    )
}
