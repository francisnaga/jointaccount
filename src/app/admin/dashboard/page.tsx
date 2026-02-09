
import { createClient } from '@/utils/supabase/server'
import { Wallet, Users, ArrowUpRight, ArrowDownLeft, Shield, Zap, Activity } from 'lucide-react'
import Link from 'next/link'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const { count: walletCount } = await supabase.from('wallets').select('*', { count: 'exact', head: true })
  const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).neq('role', 'admin')
  
  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select('*, wallets (name)')
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-12 pb-24">
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white uppercase italic">
                Welcome, Commander
            </h1>
            <p className="text-emerald-500/60 mt-2 font-medium uppercase tracking-[0.2em] text-[10px]">Supabase Alpha OS Online</p>
        </div>
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-[10px] font-black uppercase tracking-widest">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                Live Systems
            </div>
        </div>
      </section>

      {/* Admin Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <StatCard 
            title="Total Channels" 
            value={walletCount || 0} 
            icon={<Wallet className="text-emerald-400" />} 
            description="Active shared wallets"
         />
         <StatCard 
            title="Managed Profiles" 
            value={userCount || 0} 
            icon={<Users className="text-blue-400" />} 
            description="Linked viewer accounts"
         />
         <StatCard 
            title="Database Load" 
            value="Optimal" 
            icon={<Zap className="text-amber-400" />} 
            description="Supabase connection healthy"
         />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <section className="xl:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                    <Activity className="w-6 h-6 text-emerald-500" />
                    Global Stream
                </h2>
                <Link href="/admin/wallets" className="text-xs font-black uppercase tracking-widest text-emerald-500/60 hover:text-emerald-500 transition-colors">Audit All</Link>
            </div>
            
            <div className="bg-card border border-border rounded-[2rem] overflow-hidden shadow-2xl backdrop-blur-3xl">
                <div className="divide-y divide-border">
                    {recentTransactions?.map((tx) => (
                        <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-emerald-500/5 transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border border-border ${tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-secondary text-muted-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                                </div>
                                <div className="min-w-0">
                                    <p className="font-bold text-white truncate">{tx.source || 'Standard Entry'}</p>
                                    <p className="text-[10px] text-emerald-500/50 mt-1 uppercase font-black tracking-widest">
                                        {tx.wallets?.name} • {new Date(tx.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right ml-4">
                                <p className={`text-xl font-black ${tx.type === 'credit' ? 'text-emerald-500' : 'text-foreground'}`}>
                                    {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString()}
                                </p>
                                <span className="text-[8px] font-black uppercase tracking-widest text-emerald-500/30">Validated</span>
                            </div>
                        </div>
                    ))}
                    {(!recentTransactions || recentTransactions.length === 0) && (
                        <div className="p-16 text-center text-muted-foreground italic font-black uppercase tracking-widest text-[10px]">
                            No data in stream
                        </div>
                    )}
                </div>
            </div>
        </section>

        <section className="space-y-6">
             <h2 className="text-2xl font-black tracking-tight flex items-center gap-3 px-2">
                <Shield className="w-6 h-6 text-emerald-500" />
                Quick Actions
            </h2>
            <div className="grid gap-4">
                <Link href="/admin/wallets/create" className="group bg-emerald-600 hover:bg-emerald-500 p-8 rounded-[2rem] flex flex-col items-center justify-center text-center transition-all shadow-xl shadow-emerald-950/40">
                    <Wallet className="w-10 h-10 mb-4 text-white" />
                    <p className="text-lg font-black text-white">New Wallet</p>
                    <p className="text-xs text-emerald-200 mt-1 font-bold">Initialize a new shared channel</p>
                </Link>
                <div className="grid grid-cols-2 gap-4">
                    <Link href="/admin/users" className="bg-card border border-border p-6 rounded-[1.5rem] flex flex-col items-center justify-center text-center hover:border-emerald-500/50 transition-all">
                        <Users className="w-6 h-6 mb-2 text-blue-500" />
                        <p className="text-xs font-black uppercase tracking-widest text-foreground">Users</p>
                    </Link>
                    <Link href="/admin/wallets" className="bg-card border border-border p-6 rounded-[1.5rem] flex flex-col items-center justify-center text-center hover:border-emerald-500/50 transition-all">
                        <Wallet className="w-6 h-6 mb-2 text-emerald-500" />
                        <p className="text-xs font-black uppercase tracking-widest text-foreground">Wallets</p>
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
        <div className="bg-card border border-border p-8 rounded-[2.5rem] shadow-2xl backdrop-blur-xl group hover:border-emerald-500/50 transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[40px] rounded-full -mr-10 -mt-10" />
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="p-4 bg-emerald-500/5 rounded-2xl group-hover:scale-110 transition-transform">
                    {icon}
                </div>
            </div>
            <div className="relative z-10">
                <p className="text-emerald-500/40 text-[10px] font-black uppercase tracking-[0.2em]">{title}</p>
                <p className="text-5xl font-black text-foreground mt-2 tracking-tighter">{value}</p>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-4 italic opacity-40">{description}</p>
            </div>
        </div>
    )
}
