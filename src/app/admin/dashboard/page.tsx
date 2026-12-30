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

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="flex items-center gap-2 text-sm text-muted-foreground  ">
                    <History className="w-3.5 h-3.5 text-primary opacity-50" />
                    Transaction Logs
                </h2>
                <Link href="/admin/wallets" className="text-sm text-muted-foreground/50 hover:text-primary transition-colors">View account</Link>
            </div>
            
            <Card className="border-border rounded-lg overflow-hidden  p-0">
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        {recentTransactions?.map((tx) => (
                            <div key={tx.id} className="p-6 flex flex-row items-center justify-between hover:bg-primary/[0.02] transition-colors group gap-4">
                                <div className="flex items-center gap-4 min-w-0">
                                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border border-border ${tx.type === 'credit' ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                                        {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-foreground text-sm md:text-base truncate">{tx.source || 'Verified Transfer'}</p>
                                        <p className="text-sm text-muted-foreground mt-1  font-medium  truncate ">
                                            {tx.wallets?.name} • {new Date(tx.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className={`text-lg md:text-xl font-semibold tabular-nums ${tx.type === 'credit' ? 'text-primary' : 'text-foreground'}`}>
                                        {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString()}
                                    </p>
                                    <span className="text-xs font-semibold   text-primary opacity-40">Validated</span>
                                </div>
                            </div>
                        ))}
                        {(!recentTransactions || recentTransactions.length === 0) && (
                            <div className="p-16 text-center text-muted-foreground  font-semibold   text-sm ">
                                No history detected
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </section>

        <section className="space-y-6">
             <h2 className="flex items-center gap-2 text-sm text-muted-foreground px-2  ">
                <Landmark className="w-3.5 h-3.5 text-primary opacity-50" />
                Operational Core
            </h2>
            <div className="grid gap-4">
                <Button asChild size="lg" className="h-auto bg-primary hover:bg-primary/90 p-5 rounded-lg flex flex-col items-center justify-center text-center transition-all  border-0">
                    <Link href="/admin/wallets/create">
                        <CreditCard className="w-10 h-10 mb-4 text-white" />
                        <p className="text-lg font-semibold text-white  tracking-wider leading-none">New account</p>
                        <p className="text-sm text-primary-foreground/60 mt-2 font-medium  ">Open account</p>
                    </Link>
                </Button>
                <div className="grid grid-cols-2 gap-4">
                    <Link href="/admin/users" className="group">
                        <Card className="border-border p-6 rounded-lg flex flex-col items-center justify-center text-center hover:border-primary/50 transition-all bg-card ">
                            <Users className="w-6 h-6 mb-2 text-primary opacity-50 group-hover:opacity-100 transition-opacity" />
                            <p className="text-sm font-semibold   text-foreground">Clients</p>
                        </Card>
                    </Link>
                    <Link href="/admin/wallets" className="group">
                        <Card className="border-border p-6 rounded-lg flex flex-col items-center justify-center text-center hover:border-primary/50 transition-all bg-card ">
                            <CreditCard className="w-6 h-6 mb-2 text-primary opacity-50 group-hover:opacity-100 transition-opacity" />
                            <p className="text-sm font-semibold   text-foreground">Accounts</p>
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
