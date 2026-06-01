import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, ShoppingCart, Zap, DollarSign, Coffee, Briefcase, Utensils, WalletCards, Sparkles, ShieldCheck, Bell, Users } from 'lucide-react'
import { cookies } from 'next/headers'
import { BalanceCard } from '@/components/BalanceCard'
import { formatCurrency } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const isAdmin = profile?.role === 'admin'

  // Get active wallet
  const cookieStore = await cookies()
  const activeWalletId = cookieStore.get('active_wallet_id')?.value

  const { data: wallets } = await supabase.from('wallets')
    .select('id, name, wallet_members!inner(user_id)')
    .eq('wallet_members.user_id', user.id)

  const wallet = wallets?.find(w => w.id === activeWalletId) || wallets?.[0]

  let computedBalance = 0
  let recentTransactions: Array<Record<string, unknown>> = []

  if (wallet) {
    const { data: txs } = await supabase.from('transactions').select('*').eq('wallet_id', wallet.id).order('transaction_date', { ascending: false })
    if (txs) {
      computedBalance = txs.reduce((acc, tx) => acc + (tx.type === 'credit' ? Number(tx.amount) : -Number(tx.amount)), 0)
      recentTransactions = txs.slice(0, 3)
    }
  }

  if (!wallet) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4 animate-in fade-in slide-in-from-bottom-4">
        <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center text-primary mb-6 ring-8 ring-primary/5">
           <WalletCards className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold mb-3 tracking-tight text-foreground">No Portfolios Found</h2>
        <p className="text-muted-foreground mb-8 max-w-65 text-sm leading-relaxed">You don&apos;t have access to any joint accounts yet. Create one to get started.</p>
        {isAdmin && (
          <Link href="/dashboard/create-account" className="bg-primary text-primary-foreground px-8 py-3.5 rounded-full font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2">
            <Plus className="w-5 h-5" />
            <span>Create Joint Account</span>
          </Link>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col space-y-8 animate-in fade-in slide-in-from-bottom-4">
      
      {/* Total Balance Hero */}
      <BalanceCard balance={computedBalance} walletId={wallet.id} isAdmin={isAdmin} />

      {/* Admin Quick Actions Banner */}
      {isAdmin && (
        <div className="bg-card border border-border rounded-3xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Admin Tools</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Link href="/admin/notifications" className="flex flex-col items-center justify-center gap-2 p-3 bg-primary/5 hover:bg-primary/10 rounded-2xl border border-primary/10 transition-colors text-center">
              <Bell className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-bold text-foreground uppercase tracking-widest leading-tight">Send Alert</span>
            </Link>
            <Link href="/admin/users" className="flex flex-col items-center justify-center gap-2 p-3 bg-primary/5 hover:bg-primary/10 rounded-2xl border border-primary/10 transition-colors text-center">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-bold text-foreground uppercase tracking-widest leading-tight">Clients</span>
            </Link>
            <Link href="/admin/dashboard" className="flex flex-col items-center justify-center gap-2 p-3 bg-primary/5 hover:bg-primary/10 rounded-2xl border border-primary/10 transition-colors text-center">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-bold text-foreground uppercase tracking-widest leading-tight">Admin</span>
            </Link>
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="mt-2">
        <div className="flex items-center justify-between mb-4">
           <h3 className="text-sm font-bold text-foreground">Recent Transactions</h3>
           <Link href="/dashboard/transactions" className="text-xs font-bold text-primary hover:underline">
              View All
           </Link>
        </div>

        <div className="space-y-3">
           {recentTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-8 bg-card border border-border rounded-3xl shadow-sm">
                 <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-muted-foreground mb-4">
                    <Sparkles className="w-6 h-6" />
                 </div>
                 <h4 className="font-bold text-foreground text-sm mb-1">It&apos;s quiet in here</h4>
                 <p className="text-xs text-muted-foreground max-w-50">No recent transactions found. Let&apos;s make some moves.</p>
              </div>
           ) : (
              recentTransactions.map(tx => {
                  const isCredit = tx.type === 'credit'
                 const dateStr = new Date(tx.transaction_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                 
                 let txCat = 'General'
                 let txSource = tx.source
                 try {
                   const parsed = JSON.parse(tx.source || '{}')
                   if (parsed.name) {
                     txSource = parsed.name
                     txCat = parsed.category || 'General'
                   }
                 } catch {
                   // Ignore, it's just a regular string source
                 }
                 
                 let Icon = ShoppingCart
                 if (txCat === 'Utilities') Icon = Zap
                 else if (txCat === 'Salary' || txCat === 'Deposit' || txCat === 'Refund' || isCredit) Icon = DollarSign
                 else if (txCat === 'Food & Dining') Icon = Utensils
                 else if (txCat === 'Coffee') Icon = Coffee
                 else if (txCat === 'General' || txCat === 'Other') Icon = Briefcase

                 return (
                    <Link href={`/dashboard/transactions/${tx.id}`} key={tx.id} className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between group hover:border-primary/50 transition-colors">
                       <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isCredit ? 'bg-[#10B981]/10 text-[#10B981]' : 'bg-primary/10 text-primary'}`}>
                             <Icon className="w-5 h-5" />
                          </div>
                          <div>
                             <p className="font-bold text-sm text-foreground">{txSource}</p>
                             <p className="text-xs text-muted-foreground">{dateStr}</p>
                          </div>
                       </div>
                       <span className={`font-bold text-sm inline-flex items-baseline gap-1 whitespace-nowrap ${isCredit ? 'text-[#10B981]' : 'text-rose-600'}`}>
                          <span>{isCredit ? '+' : '-'}</span>
                          <span>{formatCurrency(Math.abs(tx.amount))}</span>
                       </span>
                    </Link>
                 )
              })
           )}
        </div>
      </div>
    </div>
  )
}
