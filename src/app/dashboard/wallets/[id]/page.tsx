import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Bell, ArrowDownLeft, ArrowUpRight, MoreHorizontal, Settings, Users } from 'lucide-react'
import { Card } from '@/components/ui/card'

export default async function WalletDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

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
    <div className="max-w-[500px] mx-auto min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="px-5 py-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-50">
         <Link href="/dashboard" className="p-2 -ml-2 rounded-full hover:bg-secondary/10 text-foreground transition-colors">
            <ArrowLeft className="w-6 h-6" />
         </Link>
         <div className="flex flex-col items-center">
            <h1 className="text-sm font-bold text-foreground">{wallet.name}</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Joint Checking</p>
         </div>
         <button className="p-2 -mr-2 rounded-full hover:bg-secondary/10 text-foreground relative">
            <Bell className="w-6 h-6" />
         </button>
      </header>

      <div className="px-5 space-y-6 mt-4">
        {/* Balance Card specific to this account */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full -mr-10 -mt-10" />
          <p className="text-xs font-medium text-muted-foreground mb-1">Account Balance</p>
          <h2 className="text-4xl font-bold text-foreground tracking-tight tabular-nums relative z-10">
             ${Number(balanceData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h2>
          <div className="flex justify-center gap-4 mt-6">
             <Link href={`/dashboard/wallets/${wallet.id}/members`} className="px-4 py-2 bg-secondary/10 text-secondary text-xs font-bold rounded-full flex items-center gap-1.5 hover:bg-secondary/20 transition-colors">
                <Users className="w-4 h-4" /> Members
             </Link>
             <Link href={`/dashboard/wallets/${wallet.id}/settings`} className="px-4 py-2 bg-secondary/10 text-secondary text-xs font-bold rounded-full flex items-center gap-1.5 hover:bg-secondary/20 transition-colors">
                <Settings className="w-4 h-4" /> Settings
             </Link>
          </div>
        </div>

        {/* Transactions Tabs */}
        <div>
           <div className="flex items-center gap-4 mb-6 px-1">
              <button className="px-4 py-1.5 bg-primary text-primary-foreground rounded-full text-xs font-bold shadow-sm">All</button>
              <button className="px-4 py-1.5 text-muted-foreground hover:text-foreground rounded-full text-xs font-bold transition-colors">Money In</button>
              <button className="px-4 py-1.5 text-muted-foreground hover:text-foreground rounded-full text-xs font-bold transition-colors">Money Out</button>
           </div>
           
           <h3 className="text-sm font-bold text-foreground mb-4 px-1">Recent Transactions</h3>
           
           <div className="bg-card border border-border rounded-[2rem] p-2 space-y-1">
              {transactions?.map((tx) => (
                  <Link 
                      key={tx.id} 
                      href={`/dashboard/wallets/${wallet.id}/transactions/${tx.id}`}
                      className="p-4 flex flex-row items-center justify-between hover:bg-secondary/5 rounded-2xl transition-colors group gap-4"
                  >
                      <div className="flex items-center gap-4 min-w-0">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${tx.type === 'credit' ? 'bg-primary/10 text-primary' : 'bg-secondary/10 text-secondary'}`}>
                              {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                          </div>
                          <div className="min-w-0">
                              <p className="text-foreground text-sm font-bold tracking-tight truncate">{tx.source || 'Transfer'}</p>
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1 opacity-70">
                                  <span>{new Date(tx.transaction_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                              </div>
                          </div>
                      </div>
                      <p className={`text-base font-bold tabular-nums text-right shrink-0 ${tx.type === 'credit' ? 'text-primary' : 'text-foreground'}`}>
                          {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                  </Link>
              ))}
              {(!transactions || transactions.length === 0) && (
                  <div className="py-12 text-center text-muted-foreground italic font-bold text-xs opacity-50">
                      No recent activity.
                  </div>
              )}
           </div>
        </div>
      </div>

    </div>
  )
}
