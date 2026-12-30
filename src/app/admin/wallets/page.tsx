
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Plus, CreditCard, ArrowRight, User, Activity } from '@/components/icons'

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
    <div className="space-y-5 pb-20">
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Accounts</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage all joint accounts</p>
        </div>
          <Link 
            href="/admin/wallets/create"
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-3 rounded-md text-sm font-semibold transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New account
          </Link>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wallets?.map((wallet) => (
          <div key={wallet.id} className="group bg-card border border-border rounded-lg p-5 hover:border-primary transition-all   flex flex-col justify-between min-h-[280px]">
            <div>
                <div className="flex justify-between items-start mb-8">
                    <div className="w-16 h-10 bg-secondary border border-border rounded-lg flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all ">
                        <CreditCard className="w-7 h-7" />
                    </div>
                    <div className="flex -space-x-3">
                        {[...Array(Math.min(3, wallet.wallet_members?.[0]?.count || 1))].map((_, i) => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center text-xs font-semibold text-muted-foreground">
                                <User className="w-4 h-4" />
                            </div>
                        ))}
                    </div>
                </div>

                <h3 className="text-xl font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors">{wallet.name}</h3>
                <p className="text-sm text-muted-foreground mt-2">
                    {wallet.wallet_members?.[0]?.count || 0} member{(wallet.wallet_members?.[0]?.count || 0) === 1 ? '' : 's'}
                </p>
            </div>

            <div className="mt-6 pt-6 border-t border-border flex items-center justify-between">
                
                <Link 
                    href={`/admin/wallets/${wallet.id}`}
                    className="w-12 h-12 bg-primary text-primary-foreground rounded-lg flex items-center justify-center hover:opacity-90 transition-all  "
                >
                    <ArrowRight className="w-5 h-5" />
                </Link>
            </div>
          </div>
        ))}

        {wallets?.length === 0 && (
          <div className="col-span-full py-8 px-12 text-center bg-card rounded-lg border border-border ">
            <div className="w-20 h-20 bg-secondary rounded-lg flex items-center justify-center mx-auto mb-8 ">
                <CreditCard className="w-10 h-10 text-muted-foreground/20" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2 tracking-tight">No accounts yet</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
                Create a joint account to get started.
            </p>
            <Link 
                href="/admin/wallets/create"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-md text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
                <Plus className="w-4 h-4" />
                Create first account
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
