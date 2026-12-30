import { createClient } from '@/utils/supabase/server'
import { CreditCard, Users, ArrowUpRight, ArrowDownLeft, Shield, Zap, History, Landmark } from '@/components/icons'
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
    <div className="space-y-5 pb-24">
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-border/50">
        <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground  leading-tight">
                Administration
            </h1>
        </div>
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 px-5 py-3 bg-primary/10 border border-primary/20 rounded-lg text-primary text-xs md:text-xs font-semibold   ">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                System Active
            </div>
        </div>
      </section>

      {/* Admin Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <StatCard 
            title="Joint accounts" 
            value={walletCount || 0} 
            icon={<CreditCard className="w-5 h-5 text-primary" />} 
            description="Active shared accounts"
         />
         <StatCard 
            title="Members" 
            value={userCount || 0} 
            icon={<Users className="w-5 h-5 text-primary" />} 
            description="Non-admin account holders"
         />
         <StatCard 
            title="Status" 
            value="Active" 
            icon={<Shield className="w-5 h-5 text-primary" />} 
            description="All services operational"
         />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-1">
                <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                    <History className="w-4 h-4 text-primary" />
                    Recent activity
                </h2>
                <Link href="/admin/wallets" className="text-sm font-semibold text-primary hover:underline">View accounts</Link>
            </div>
            
            <Card className="border-border rounded-lg overflow-hidden p-0">
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        {recentTransactions?.map((tx) => {
                            let txName = tx.source || 'Transfer'
                            try { txName = JSON.parse(txName).name || txName } catch { /* plain text */ }
                            return (
                            <div key={tx.id} className="p-4 sm:p-5 flex flex-row items-center justify-between hover:bg-muted/50 transition-colors gap-4">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-muted text-foreground'}`}>
                                        {tx.type === 'credit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-foreground text-sm md:text-base truncate">{txName}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                            {tx.wallets?.name} • {new Date(tx.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className={`text-base md:text-lg font-semibold tabular-nums ${tx.type === 'credit' ? 'text-success' : 'text-foreground'}`}>
                                        {tx.type === 'credit' ? '+' : '−'}${Number(tx.amount).toLocaleString()}
                                    </p>
                                    <span className="text-xs text-muted-foreground capitalize">{tx.status || 'completed'}</span>
                                </div>
                            </div>
                            )
                        })}
                        {(!recentTransactions || recentTransactions.length === 0) && (
                            <div className="p-12 text-center text-muted-foreground text-sm">
                                No transactions yet.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </section>

        <section className="space-y-4">
             <h2 className="flex items-center gap-2 text-base font-semibold text-foreground px-1">
                <Landmark className="w-4 h-4 text-primary" />
                Quick actions
            </h2>
            <div className="grid gap-4">
                <Button asChild size="lg" className="h-auto bg-primary hover:bg-primary/90 p-6 rounded-lg flex flex-col items-center justify-center text-center transition-colors border-0">
                    <Link href="/admin/wallets/create">
                        <CreditCard className="w-8 h-8 mb-3 text-primary-foreground" />
                        <p className="text-base font-semibold text-primary-foreground leading-none">New account</p>
                        <p className="text-xs text-primary-foreground/80 mt-2">Open a joint account</p>
                    </Link>
                </Button>
                <div className="grid grid-cols-2 gap-4">
                    <Link href="/admin/users" className="group">
                        <Card className="border-border p-5 rounded-lg flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors bg-card">
                            <Users className="w-5 h-5 mb-2 text-primary" />
                            <p className="text-sm font-semibold text-foreground">Clients</p>
                        </Card>
                    </Link>
                    <Link href="/admin/wallets" className="group">
                        <Card className="border-border p-5 rounded-lg flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors bg-card">
                            <CreditCard className="w-5 h-5 mb-2 text-primary" />
                            <p className="text-sm font-semibold text-foreground">Accounts</p>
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
        <Card className="border-border p-5 rounded-lg  group hover:border-primary/50 transition-all relative overflow-hidden bg-card">
            <CardHeader className="p-0 mb-6 relative z-10">
                <div className="p-4 w-fit bg-primary/5 rounded-lg  transition-transform">
                    {icon}
                </div>
            </CardHeader>
            <CardContent className="p-0 relative z-10">
                <p className="text-muted-foreground text-[11px] md:text-sm font-semibold   ">{title}</p>
                <p className="text-2xl font-semibold text-foreground mt-2 tracking-tight">{value}</p>
                <p className="text-xs md:text-sm text-muted-foreground font-medium   mt-4 ">{description}</p>
            </CardContent>
        </Card>
    )
}
