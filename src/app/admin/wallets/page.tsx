
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Plus, Wallet, ArrowRight, User, Activity } from 'lucide-react'

export default async function AdminWalletsPage() {
  const supabase = await createClient()

  // Fetch wallets with member counts
  const { data: wallets } = await supabase
    .from('wallets')
    .select(`
        *,
        wallet_members (count)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-10 pb-20">
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase italic">Channels</h1>
          <p className="text-emerald-500/60 mt-2 font-black uppercase tracking-[0.2em] text-[10px]">Managed Financial Entities</p>
        </div>
        <Link 
          href="/admin/wallets/create"
          className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 transition-all flex items-center gap-2 group hover:-translate-y-1"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
          Initialize Channel
        </Link>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wallets?.map((wallet) => (
          <div key={wallet.id} className="group bg-card border border-border rounded-[2.5rem] p-8 hover:border-emerald-500/50 transition-all backdrop-blur-3xl shadow-2xl premium-card flex flex-col justify-between min-h-[280px]">
            <div>
                <div className="flex justify-between items-start mb-8">
                    <div className="w-14 h-14 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-inner">
                        <Wallet className="w-7 h-7" />
                    </div>
                    <div className="flex -space-x-3">
                        {[...Array(Math.min(3, wallet.wallet_members?.[0]?.count || 1))].map((_, i) => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-[10px] font-black text-muted-foreground">
                                <User className="w-4 h-4" />
                            </div>
                        ))}
                    </div>
                </div>

                <h3 className="text-2xl font-black text-foreground tracking-tight group-hover:text-emerald-500 transition-colors uppercase italic">{wallet.name}</h3>
                <p className="text-[10px] text-emerald-500/30 uppercase font-black tracking-[0.2em] mt-2">
                    {wallet.wallet_members?.[0]?.count || 0} Registered Members
                </p>
            </div>

            <div className="mt-10 pt-6 border-t border-border flex items-center justify-between">
                <div>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-40">Status</p>
                     <p className="text-xs font-black text-emerald-500 flex items-center gap-1.5 mt-1 uppercase">
                        <Activity className="w-3 h-3" />
                        Synchronized
                     </p>
                </div>
                <Link 
                    href={`/admin/wallets/${wallet.id}`}
                    className="w-12 h-12 bg-foreground text-background rounded-2xl flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all shadow-lg active:scale-90"
                >
                    <ArrowRight className="w-5 h-5" />
                </Link>
            </div>
          </div>
        ))}

        {wallets?.length === 0 && (
          <div className="col-span-full py-20 px-12 text-center bg-card rounded-[3rem] border-2 border-dashed border-border shadow-2xl">
            <div className="w-20 h-20 bg-secondary rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                <Wallet className="w-10 h-10 text-muted-foreground/20" />
            </div>
            <h3 className="text-2xl font-black text-foreground mb-3 tracking-tight uppercase italic">No Channels Initialized</h3>
            <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px] max-w-sm mx-auto mb-10 opacity-60">
                You haven't established any shared financial channels yet. Begin by initializing your first one.
            </p>
            <Link 
                href="/admin/wallets/create"
                className="bg-emerald-500 hover:bg-emerald-400 text-white px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95"
            >
                <Plus className="w-5 h-5" />
                Start Now
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
