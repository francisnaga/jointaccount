import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { WalletCards } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const tab = (await searchParams).tab || 'all'

  // Get active wallet
  const cookieStore = await cookies()
  const activeWalletId = cookieStore.get('active_wallet_id')?.value

  let walletQuery = supabase
    .from('wallets')
    .select('id, wallet_members!inner(user_id)')
    .eq('wallet_members.user_id', user.id)
  if (activeWalletId) {
    walletQuery = walletQuery.eq('id', activeWalletId)
  }
  const { data: wallets } = await walletQuery.limit(1)
  const walletId = wallets?.[0]?.id

  if (!walletId) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4   ">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground mb-6">
          <WalletCards className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-semibold mb-3 tracking-tight text-foreground">No Accounts Found</h2>
        <p className="text-muted-foreground max-w-xs text-sm leading-relaxed">
          You don&apos;t have access to any joint accounts yet.
        </p>
      </div>
    )
  }

  // Fetch transactions
  let txQuery = supabase
    .from('transactions')
    .select('*')
    .eq('wallet_id', walletId)
    .order('transaction_date', { ascending: false })

  if (tab === 'in') txQuery = txQuery.eq('type', 'credit')
  if (tab === 'out') txQuery = txQuery.eq('type', 'debit')

  const { data: transactions } = await txQuery

  // Group by month
  const grouped: Record<string, typeof transactions> = {}
  if (transactions) {
    transactions.forEach(tx => {
      const date = new Date(tx.transaction_date)
      const month = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      if (!grouped[month]) grouped[month] = []
      grouped[month]!.push(tx)
    })
  }

  return (
    <div className="space-y-4">
      <h1>Account activity</h1>
      <nav className="flex gap-6 border-b border-border">
        {[['all', 'All'], ['in', 'Money in'], ['out', 'Money out']].map(([key, label]) => (
          <Link key={key} href={`/dashboard/transactions?tab=${key}`} className={`py-2 border-b-[3px] font-semibold ${tab === key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>{label}</Link>
        ))}
      </nav>
      {Object.keys(grouped).length === 0 && <p className="panel p-5 text-muted-foreground">No transactions to show.</p>}
      {Object.entries(grouped).map(([month, txs]) => (
        <section key={month} className="panel divide-y divide-border">
          <h3 className="px-5 py-3 bg-muted">{month}</h3>
          {txs?.map(tx => {
            const isCredit = tx.type === 'credit'
            let name = tx.source || 'Transaction'
            let category = ''
            try { const p = JSON.parse(name); name = p.name || name; category = p.category || '' } catch { /* plain text */ }
            const date = new Date(tx.transaction_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            return (
              <Link key={tx.id} href={`/dashboard/transactions/${tx.id}`} className="flex gap-4 px-5 py-3 hover:bg-muted">
                <span className="w-14 shrink-0 text-sm text-muted-foreground">{date}</span>
                <span className="flex-1 min-w-0"><span className="block truncate">{name}</span><span className="block text-sm text-muted-foreground">{category}</span></span>
                <span className={`tabular-nums font-semibold ${isCredit ? 'text-success' : ''}`}>{isCredit ? '+' : '−'}{formatCurrency(Math.abs(tx.amount))}</span>
              </Link>
            )
          })}
        </section>
      ))}
    </div>
  )
}
