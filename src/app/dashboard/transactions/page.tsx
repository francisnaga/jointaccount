import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { ShoppingCart, Zap, DollarSign, Coffee, Utensils, Briefcase, WalletCards, Ghost } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Define category icons
export const CategoryIcons: Record<string, React.ReactNode> = {
  'Groceries': <ShoppingCart className="w-5 h-5" />,
  'Utilities': <Zap className="w-5 h-5" />,
  'Salary': <DollarSign className="w-5 h-5" />,
  'Food & Dining': <Utensils className="w-5 h-5" />,
  'Coffee': <Coffee className="w-5 h-5" />,
  'General': <Briefcase className="w-5 h-5" />
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const tab = (await searchParams).tab || 'all'

  // Get active wallet
  const cookieStore = await cookies()
  const activeWalletId = cookieStore.get('active_wallet_id')?.value

  let walletQuery = supabase.from('wallets').select('id, wallet_members!inner(user_id)').eq('wallet_members.user_id', user.id)
  if (activeWalletId) {
    walletQuery = walletQuery.eq('id', activeWalletId)
  }
  const { data: wallets } = await walletQuery.limit(1)
  const walletId = wallets?.[0]?.id

  if (!walletId) {
    return (
       <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4 animate-in fade-in slide-in-from-bottom-4">
         <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-700 mb-6 ring-8 ring-slate-200">
            <WalletCards className="w-10 h-10" />
         </div>
         <h2 className="text-2xl font-bold mb-3 tracking-tight text-foreground">No Portfolios Found</h2>
         <p className="text-muted-foreground max-w-65 text-sm leading-relaxed">You don&apos;t have access to any joint accounts yet.</p>
       </div>
    )
  }

  // Fetch transactions for active wallet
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

  // If no transactions, use empty groups. No mock data.
  const displayGroups = grouped

  return (
    <div className="flex flex-col space-y-6 animate-in fade-in slide-in-from-bottom-4 pb-24">
      {/* Tabs */}
      <div className="flex bg-card border border-border p-1 rounded-full shadow-sm">
         <Link 
           href="/dashboard/transactions?tab=all" 
           className={`flex-1 text-center py-2 text-sm font-bold rounded-full transition-all duration-300 ${tab === 'all' ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
         >
           All
         </Link>
         <Link 
           href="/dashboard/transactions?tab=in" 
           className={`flex-1 text-center py-2 text-sm font-bold rounded-full transition-all duration-300 ${tab === 'in' ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
         >
           Money In
         </Link>
         <Link 
           href="/dashboard/transactions?tab=out" 
           className={`flex-1 text-center py-2 text-sm font-bold rounded-full transition-all duration-300 ${tab === 'out' ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
         >
           Money Out
         </Link>
      </div>

      <div className="space-y-8 mt-4">
         {Object.keys(displayGroups).length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-10 bg-card border border-border rounded-3xl shadow-sm mt-8">
               <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-muted-foreground mb-6">
                  <Ghost className="w-8 h-8 opacity-70" />
               </div>
               <h3 className="font-bold text-xl mb-2 text-foreground">No Transactions Yet</h3>
               <p className="text-sm text-muted-foreground max-w-55 leading-relaxed">It looks a little empty in here. Your activity will appear once you make your first move.</p>
            </div>
         ) : (
           Object.entries(displayGroups).map(([month, txs]) => (
              <div key={month}>
                 <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4 ml-2">{month}</h3>
                 <div className="space-y-3">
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
                         // Ignore, it's just a regular string source
                       }
                       const Icon = CategoryIcons[txCat] || <Briefcase className="w-5 h-5" />
                       const dateStr = new Date(tx.transaction_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })

                       return (
                          <Link href={`/dashboard/transactions/${tx.id}`} key={tx.id} className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between group hover:border-slate-300 transition-all shadow-sm hover:shadow-md">
                             <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isCredit ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                   {Icon}
                                </div>
                                <div>
                                   <p className="font-bold text-sm text-foreground">{txSource}</p>
                                   <p className="text-xs text-muted-foreground">{dateStr}</p>
                                </div>
                             </div>
                             <span className={`font-bold text-sm inline-flex items-baseline gap-1 whitespace-nowrap ${isCredit ? 'text-emerald-700' : 'text-rose-700'}`}>
                                <span>{isCredit ? '+' : '-'}</span>
                                <span>{formatCurrency(Math.abs(tx.amount))}</span>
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
