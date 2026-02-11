
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Plus, CreditCard, ArrowRight, User, Activity } from 'lucide-react'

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
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground uppercase">Portfolios</h1>
          <p className="text-meta text-muted-foreground mt-2 opacity-50">Authorized Portfolio Assets</p>
        </div>
          <Link 
            href="/admin/wallets/create"
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-xl text-micro shadow-xl transition-all flex items-center gap-2 group hover:-translate-y-1 active:scale-95"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
            Provision Account
          </Link>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wallets?.map((wallet) => (
          <div key={wallet.id} className="group bg-card border border-border rounded-3xl p-8 hover:border-primary transition-all shadow-sm premium-card flex flex-col justify-between min-h-[280px]">
            <div>
                <div className="flex justify-between items-start mb-8">
                    <div className="w-16 h-10 bg-secondary border border-border rounded-lg flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                        <CreditCard className="w-7 h-7" />
                    </div>
                    <div className="flex -space-x-3">
                        {[...Array(Math.min(3, wallet.wallet_members?.[0]?.count || 1))].map((_, i) => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                                <User className="w-4 h-4" />
                            </div>
                        ))}
                    </div>
                </div>

                <h3 className="text-2xl font-bold text-foreground tracking-tight group-hover:text-primary transition-colors uppercase">{wallet.name}</h3>
                <p className="text-micro text-muted-foreground mt-3 opacity-40">
                    {wallet.wallet_members?.[0]?.count || 0} Registered Entities
                </p>
            </div>

            <div className="mt-10 pt-6 border-t border-border flex items-center justify-between">
                <div>
                       <p className="text-micro text-muted-foreground opacity-30">Security Status</p>
                      <p className="text-xs font-bold text-primary flex items-center gap-1.5 mt-1 uppercase tracking-wide">
                        <Activity className="w-3 h-3" />
                        Verified
                      </p>
                </div>
                <Link 
                    href={`/admin/wallets/${wallet.id}`}
                    className="w-12 h-12 bg-primary text-primary-foreground rounded-xl flex items-center justify-center hover:opacity-90 transition-all shadow-lg active:scale-95"
                >
                    <ArrowRight className="w-5 h-5" />
                </Link>
            </div>
          </div>
        ))}

        {wallets?.length === 0 && (
          <div className="col-span-full py-20 px-12 text-center bg-card rounded-3xl border border-border shadow-xl">
            <div className="w-20 h-20 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-inner">
                <CreditCard className="w-10 h-10 text-muted-foreground/20" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-3 tracking-tight uppercase">No Portfolios Provisioned</h3>
            <p className="text-muted-foreground font-medium uppercase tracking-[0.4em] text-[10px] max-w-sm mx-auto mb-10 opacity-60">
                Establish secure financial portfolios to begin management.
            </p>
            <Link 
                href="/admin/wallets/create"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all inline-flex items-center gap-2 shadow-lg active:scale-95"
            >
                <Plus className="w-5 h-5" />
                Provision First Account
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
