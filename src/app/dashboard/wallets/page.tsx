import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { CreditCard, ArrowUpRight, Shield, Activity, User, Landmark } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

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
      <div className="px-2">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground uppercase">Accounts</h1>
        <p className="text-meta text-muted-foreground mt-2 opacity-50">Authorized Portfolio Assets</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {wallets?.map((wallet) => (
          <Link key={wallet.id} href={`/dashboard/wallets/${wallet.id}`} className="group">
            <Card className="border-border p-10 rounded-2xl hover:border-primary transition-all shadow-sm premium-card min-h-[250px] flex flex-col justify-between relative overflow-hidden group/card bg-card">
                {/* Metallic Accent */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full group-hover/card:bg-primary/10 transition-all" />
                
                <div className="relative z-10 space-y-10">
                   <div className="flex justify-between items-start">
                        <div className="w-16 h-10 bg-gradient-to-br from-secondary to-muted border border-border rounded-lg flex items-center justify-center text-muted-foreground shadow-inner">
                            <CreditCard className="w-6 h-6" />
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 rounded-lg text-micro text-primary font-bold">
                             <Shield className="w-3 h-3" />
                             Verified
                        </div>
                   </div>
                   <div className="space-y-4">
                        <h3 className="text-2xl font-bold text-foreground tracking-tight group-hover:text-primary transition-colors uppercase leading-none">{wallet.name}</h3>
                        <div className="flex items-center gap-2 text-micro text-muted-foreground opacity-40">
                            <User className="w-3 h-3" />
                            {wallet.wallet_members?.[0]?.count || 0} Authorized Entities
                        </div>
                   </div>
                </div>

                <div className="mt-8 pt-8 border-t border-border flex items-center justify-between relative z-10 text-micro text-muted-foreground group-hover:text-primary transition-colors font-bold uppercase tracking-widest">
                     Access Statement
                    <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-all text-muted-foreground shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                    </div>
                </div>
            </Card>
          </Link>
        ))}
      </div>

      {(!wallets || wallets.length === 0) && (
        <Card className="col-span-full py-20 px-12 text-center bg-card rounded-3xl border border-border shadow-xl">
          <CardContent className="space-y-8">
              <div className="w-20 h-20 bg-secondary rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                  <Landmark className="w-10 h-10 text-muted-foreground/30" />
              </div>
              <div className="space-y-3">
                  <h3 className="text-2xl font-bold text-foreground tracking-tight uppercase">Access Restricted</h3>
                  <p className="text-muted-foreground font-medium uppercase tracking-[0.3em] text-micro max-w-sm mx-auto opacity-40">
                      Awaiting portfolio assignment. Please contact systems administration for authorization.
                  </p>
              </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
