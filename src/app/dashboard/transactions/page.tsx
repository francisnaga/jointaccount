import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { ShoppingCart, Zap, DollarSign, Coffee, Utensils, Briefcase, WalletCards, Ghost } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Define category icons
export const CategoryIcons: Record<string, React.ReactNode> = {
  'Groceries': <ShoppingCart className="w-4.5 h-4.5" />,
  'Utilities': <Zap className="w-4.5 h-4.5" />,
  'Salary': <DollarSign className="w-4.5 h-4.5" />,
  'Food & Dining': <Utensils className="w-4.5 h-4.5" />,
  'Coffee': <Coffee className="w-4.5 h-4.5" />,
  'General': <Briefcase className="w-4.5 h-4.5" />,
}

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
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4 animate-in fade-in slide-in-from-bottom-4">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground mb-6">
          <WalletCards className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold mb-3 tracking-tight text-foreground">No Accounts Found</h2>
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
    <div className="flex flex-col space-y-6 animate-in fade-in slide-in-from-bottom-4">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">Transactions</h1>
        <p className="text-sm text-muted-foreground mt-1">Your complete transaction history</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-muted/40 border border-border p-1 rounded-xl w-full md:w-64 shadow-sm">
        <Link
          href="/dashboard/transactions?tab=all"
          className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
            tab === 'all'
              ? 'bg-foreground text-background shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          All
        </Link>
        <Link
          href="/dashboard/transactions?tab=in"
          className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
            tab === 'in'
              ? 'bg-foreground text-background shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Money In
        </Link>
        <Link
          href="/dashboard/transactions?tab=out"
          className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
            tab === 'out'
              ? 'bg-foreground text-background shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Money Out
        </Link>
      </div>

      {/* Transaction List */}
      <div className="space-y-8">
        {Object.keys(grouped).length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-12 bg-card border border-border rounded-2xl mt-4">
            <div className="w-14 h-14 bg-muted rounded-full flex items-center justify-center text-muted-foreground mb-5">
              <Ghost className="w-7 h-7 opacity-60" />
            </div>
            <h3 className="font-bold text-lg mb-2 text-foreground">No Transactions Yet</h3>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              Your activity will appear once you make your first move.
            </p>
          </div>
        ) : (
          Object.entries(grouped).map(([month, txs]) => (
            <div key={month}>
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 ml-1">
                {month}
              </h3>
              <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border shadow-sm">
                {txs?.map(tx => {
                  const isCredit = tx.type === 'credit'
                  let txCat = 'General'
                  let txSource = tx.source
                  try {
                    const parsed = JSON.parse(tx.source || '{}')
                    if (parsed.name) {
                      txSource = parsed.name
                      txCat = parsed.category || 'General'
                    }
                  } catch {
                    // plain string source
                  }
                  const Icon = CategoryIcons[txCat] || <Briefcase className="w-4.5 h-4.5" />
                  const dateStr = new Date(tx.transaction_date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })

                  return (
                    <Link
                      href={`/dashboard/transactions/${tx.id}`}
                      key={tx.id}
                      className="flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isCredit
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                          }`}
                        >
                          {Icon}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                            {txSource}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">{dateStr}</p>
                        </div>
                      </div>
                      <span
                        className={`font-bold text-sm tabular-nums ${
                          isCredit
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {formatCurrency(Math.abs(tx.amount))}
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
