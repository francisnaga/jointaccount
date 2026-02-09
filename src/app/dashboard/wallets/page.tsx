
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Wallet, ArrowUpRight, Shield, Activity, User } from 'lucide-react'

export default async function ViewerWalletsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // RLS filters these queries automatically!
  const { data: wallets } = await supabase
    .from('wallets')
    .select(`
        *,
        wallet_members (count)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-10 pb-20">
      <div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase italic px-2">Channels</h1>
        <p className="text-muted-foreground mt-2 font-black uppercase tracking-[0.2em] text-[10px] px-2 opacity-60">Authorized Financial Environments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {wallets?.map((wallet) => (
          <Link key={wallet.id} href={`/dashboard/wallets/${wallet.id}`} className="group block">
            <div className="bg-card border border-border p-8 rounded-[2.5rem] hover:border-emerald-500/50 transition-all shadow-sm premium-card min-h-[250px] flex flex-col justify-between">
                <div>
                   <div className="flex justify-between items-start mb-8">
                        <div className="w-14 h-14 bg-secondary rounded-2xl flex items-center justify-center text-muted-foreground group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-inner">
                            <Wallet className="w-7 h-7" />
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-emerald-500">
                             <Shield className="w-3 h-3" />
                             Secure Access
                        </div>
                   </div>
                    <h3 className="text-2xl font-black text-foreground tracking-tight group-hover:text-emerald-500 transition-colors uppercase">{wallet.name}</h3>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.22em] mt-3 flex items-center gap-2">
                        <User className="w-3 h-3" />
                        {wallet.wallet_members?.[0]?.count || 0} Connected Members
                    </p>
                </div>

                <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-emerald-500 transition-colors">Open Environment</span>
                    <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center group-hover:bg-emerald-500 group-hover:border-emerald-500 group-hover:text-white transition-all text-muted-foreground">
                        <ArrowUpRight className="w-5 h-5" />
                    </div>
                </div>
            </div>
          </Link>
        ))}

        {wallets?.length === 0 && (
          <div className="col-span-full py-20 px-12 text-center bg-card rounded-[3rem] border-2 border-dashed border-border shadow-2xl">
            <div className="w-20 h-20 bg-secondary rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                <Wallet className="w-10 h-10 text-muted-foreground/30" />
            </div>
            <h3 className="text-2xl font-black text-foreground mb-3 tracking-tight uppercase italic">Access Restricted</h3>
            <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px] max-w-sm mx-auto opacity-60">
                You haven't been assigned to any financial channels yet. Please contact your administrator for authorization.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
