import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Bell, ArrowDownLeft, ArrowUpRight, MoreHorizontal, Settings, Users } from '@/components/icons'
import { Card } from '@/components/ui/card'

export default async function WalletDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = user
    ? await supabase.from('profiles').select('role').eq('id', user.id).single()
    : { data: null }
  const isAdmin = profile?.role === 'admin'

  // RLS ensures viewer can only see this if they are a member
  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('id', id)
    .single()

  if (!wallet) notFound()

  const { data: balanceData } = await supabase
    .from('wallet_balance_view')
    .select('balance')
    .eq('wallet_id', id)
    .single()

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('wallet_id', id)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-lg mx-auto pb-12">
      {/* Header */}
      <header className="px-1 py-3 flex items-center justify-between border-b border-border mb-4">
         <Link href="/dashboard/wallets" aria-label="Back to accounts" className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-muted text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
         </Link>
         <div className="flex flex-col items-center min-w-0 px-2">
            <h1 className="text-base font-semibold text-foreground truncate max-w-full">{wallet.name}</h1>
            <p className="text-xs text-muted-foreground font-medium">Joint Account</p>
         </div>
         <Link href="/dashboard/notifications" aria-label="Alerts" className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-muted text-foreground transition-colors">
            <Bell className="w-5 h-5" />
         </Link>
      </header>

      <div className="space-y-6">
        {/* Balance Card specific to this account */}
        <div className="bg-card border border-border rounded-lg p-6 text-center">
          <p className="text-xs font-medium text-muted-foreground mb-1">Account Balance</p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground tracking-tight tabular-nums">
             ${Number(balanceData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h2>
          <div className="flex flex-wrap justify-center gap-3 mt-5">
             {isAdmin && (
               <Link href={`/dashboard/wallets/${wallet.id}/members`} className="px-4 py-2 bg-muted text-foreground text-xs font-semibold rounded-md flex items-center gap-1.5 hover:bg-muted/80 transition-colors">
                  <Users className="w-4 h-4" /> Members
               </Link>
             )}
             <Link href={`/dashboard/wallets/${wallet.id}/settings`} className="px-4 py-2 bg-muted text-foreground text-xs font-semibold rounded-md flex items-center gap-1.5 hover:bg-muted/80 transition-colors">
                <Settings className="w-4 h-4" /> Settings
             </Link>
          </div>
        </div>

        {/* Transactions */}
        <div>
           <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-sm font-semibold text-foreground">Recent transactions</h3>
              <Link href={`/dashboard/wallets/${wallet.id}/history`} className="text-xs font-semibold text-primary hover:underline">See all</Link>
           </div>
           
           <div className="bg-card border border-border rounded-lg p-2 space-y-1">
              {transactions?.map((tx) => {
                  let txName = tx.source || 'Transfer'
                  try { txName = JSON.parse(txName).name || txName } catch { /* plain text */ }
                  return (
                  <Link 
                      key={tx.id} 
                      href={`/dashboard/wallets/${wallet.id}/transactions/${tx.id}`}
                      className="p-3.5 flex flex-row items-center justify-between hover:bg-muted rounded-md transition-colors gap-3"
                  >
                      <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-muted text-foreground'}`}>
                              {tx.type === 'credit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                          </div>
                          <div className="min-w-0">
                              <p className="text-foreground text-sm font-semibold tracking-tight truncate">{txName}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                  <span>{new Date(tx.transaction_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                              </div>
                          </div>
                      </div>
                      <p className={`text-sm sm:text-base font-semibold tabular-nums text-right shrink-0 ${tx.type === 'credit' ? 'text-success' : 'text-foreground'}`}>
                          {tx.type === 'credit' ? '+' : '−'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                  </Link>
                  )
              })}
              {(!transactions || transactions.length === 0) && (
                  <div className="py-8 text-center text-muted-foreground  font-semibold text-xs ">
                      No recent activity.
                  </div>
              )}
           </div>
        </div>
      </div>

    </div>
  )
}
