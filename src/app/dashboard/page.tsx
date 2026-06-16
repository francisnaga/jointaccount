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
    <div className="flex flex-col space-y-6 animate-in fade-in slide-in-from-bottom-4">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">Your joint account at a glance</p>
      </div>

      {/* Balance card — full width */}
      <BalanceCard balance={computedBalance} walletId={wallet.id} isAdmin={isAdmin} />

      {/* Two-column on desktop: transactions + admin panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">

        {/* Recent Transactions — takes 2/3 on desktop */}
        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-foreground">Recent Transactions</h3>
            <Link href="/dashboard/transactions" className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors">
              View All
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-card border border-border rounded-2xl">
              <div className="w-11 h-11 bg-muted rounded-full flex items-center justify-center text-muted-foreground mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-foreground text-sm mb-1">It&apos;s quiet in here</h4>
              <p className="text-xs text-muted-foreground max-w-xs">No recent transactions found. Let&apos;s make some moves.</p>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border shadow-sm">
              {recentTransactions.map(tx => {
                const isCredit = tx.type === 'credit'
                const dateStr = new Date(tx.transaction_date).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })

                let txCat = 'General'
                let txSource = tx.source
                try {
                  const parsed = JSON.parse(tx.source || '{}')
                  if (parsed.name) {
                    txSource = parsed.name
                    txCat = parsed.category || 'General'
                  }
                } catch {
                  // plain string
                }

                let Icon = ShoppingCart
                if (txCat === 'Utilities') Icon = Zap
                else if (txCat === 'Salary' || txCat === 'Deposit' || txCat === 'Refund' || isCredit) Icon = DollarSign
                else if (txCat === 'Food & Dining') Icon = Utensils
                else if (txCat === 'Coffee') Icon = Coffee
                else if (txCat === 'General' || txCat === 'Other') Icon = Briefcase

                return (
                  <Link
                    href={`/dashboard/transactions/${tx.id}`}
                    key={tx.id}
                    className="flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isCredit ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'}`}>
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-foreground">{txSource}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{dateStr}</p>
                      </div>
                    </div>
                    <span className={`font-bold text-sm tabular-nums ${isCredit ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                      {isCredit ? '+' : '-'}{formatCurrency(Math.abs(tx.amount))}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* Sidebar panel — Quick actions / Admin tools */}
        <div className="space-y-4">
          {isAdmin && (
            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Admin Tools</span>
              </div>
              <div className="space-y-1">
                <Link
                  href="/admin/notifications"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
                >
                  <Bell className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  <span className="text-sm font-medium text-foreground">Send Alert</span>
                </Link>
                <Link
                  href="/admin/users"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
                >
                  <Users className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  <span className="text-sm font-medium text-foreground">Manage Clients</span>
                </Link>
                <Link
                  href="/admin/dashboard"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
                >
                  <ShieldCheck className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  <span className="text-sm font-medium text-foreground">Admin Portal</span>
                </Link>
              </div>
            </div>
          )}

          {/* Quick links */}
          <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Quick Links</span>
            </div>
            <div className="space-y-1">
              <Link
                href="/dashboard/wallets"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
              >
                <WalletCards className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                <span className="text-sm font-medium text-foreground">View Accounts</span>
              </Link>
              <Link
                href="/dashboard/members"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
              >
                <Users className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                <span className="text-sm font-medium text-foreground">Members</span>
              </Link>
              <Link
                href="/dashboard/notifications"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
              >
                <Bell className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                <span className="text-sm font-medium text-foreground">Notifications</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
