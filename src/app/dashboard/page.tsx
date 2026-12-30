import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, WalletCards } from '@/components/icons'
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
      recentTransactions = txs.slice(0, 8)
    }
  }

  if (!wallet) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4   ">
        <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center text-primary mb-6 ring-8 ring-primary/5">
           <WalletCards className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-semibold mb-3 tracking-tight text-foreground">No accounts yet</h2>
        <p className="text-muted-foreground mb-8 max-w-65 text-sm leading-relaxed">You don&apos;t have access to any joint accounts yet. Create one to get started.</p>
        {isAdmin && (
          <Link href="/dashboard/create-account" className="bg-primary text-primary-foreground px-8 py-3.5 rounded-md font-semibold    transition-all flex items-center gap-2">
            <Plus className="w-5 h-5" />
            <span>Open a joint account</span>
          </Link>
        )}
      </div>
    )
  }

  let running = computedBalance

  return (
    <div className="space-y-5">
      <h1>Accounts</h1>
      <BalanceCard balance={computedBalance} walletId={wallet.id} isAdmin={isAdmin} />

      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <h2>Recent transactions</h2>
          <Link href="/dashboard/transactions" className="text-sm font-semibold text-primary">See all activity</Link>
        </div>
        {recentTransactions.length === 0 ? (
          <p className="px-5 py-6 text-muted-foreground">No transactions on this account yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {recentTransactions.map(tx => {
              const isCredit = tx.type === 'credit'
              const after = running
              running -= isCredit ? Number(tx.amount) : -Number(tx.amount)
              let name = String(tx.source || 'Transaction')
              try { name = JSON.parse(name).name || name } catch { /* plain text */ }
              const date = new Date(String(tx.transaction_date)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              return (
                <li key={String(tx.id)}>
                  <Link href={`/dashboard/transactions/${tx.id}`} className="flex justify-between gap-4 px-5 py-3 hover:bg-muted">
                    <div className="min-w-0">
                      <p className="truncate">{name}</p>
                      <p className="text-sm text-muted-foreground">{date}</p>
                    </div>
                    <div className="text-right tabular-nums shrink-0">
                      <p className={`font-semibold ${isCredit ? 'text-success' : ''}`}>{isCredit ? '+' : '−'}{formatCurrency(Math.abs(Number(tx.amount)))}</p>
                      <p className="text-sm text-muted-foreground">Balance {formatCurrency(after)}</p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="bg-card border border-border rounded-lg divide-y divide-border">
        <h2 className="px-5 py-3">Account services</h2>
        <div className="py-1">
          <Link href="/dashboard/notifications" className="block px-5 py-3 text-[15px] font-semibold text-primary hover:bg-muted">Alerts</Link>
          {isAdmin && (<>
          <Link href="/dashboard/members" className="block px-5 py-3 text-[15px] font-semibold text-primary hover:bg-muted">People on this account</Link>
          <Link href="/admin/notifications" className="block px-5 py-3 text-[15px] font-semibold text-primary hover:bg-muted">Send an alert</Link>
          <Link href="/admin/users" className="block px-5 py-3 text-[15px] font-semibold text-primary hover:bg-muted">Manage clients</Link>
          <Link href="/admin/dashboard" className="block px-5 py-3 text-[15px] font-semibold text-primary hover:bg-muted">Admin portal</Link>
          </>)}
        </div>
      </section>
    </div>
  )
}
