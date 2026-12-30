import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, WalletCards } from '@/components/icons'
import { cookies } from 'next/headers'
import { AccountOverview, type RecentTxItem } from '@/components/AccountOverview'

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
  const formattedRecent: RecentTxItem[] = recentTransactions.map(tx => {
    const isCredit = tx.type === 'credit'
    const balanceAfter = running
    running -= isCredit ? Number(tx.amount) : -Number(tx.amount)
    let name = String(tx.source || 'Transaction')
    try { name = JSON.parse(name).name || name } catch { /* plain text */ }
    const date = new Date(String(tx.transaction_date)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    return {
      id: String(tx.id),
      name,
      date,
      isCredit,
      amount: Number(tx.amount),
      balanceAfter,
    }
  })

  return (
    <div className="space-y-5">
      <h1>Accounts</h1>
      <AccountOverview
        balance={computedBalance}
        walletId={wallet.id}
        isAdmin={isAdmin}
        recentTransactions={formattedRecent}
      />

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
