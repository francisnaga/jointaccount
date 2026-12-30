import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ShoppingCart, Zap, DollarSign, Coffee, Utensils, Briefcase } from '@/components/icons'
import { formatCurrency } from '@/lib/utils'

const CategoryIcons: Record<string, React.ReactNode> = {
  'Groceries': <ShoppingCart className="w-6 h-6" />,
  'Utilities': <Zap className="w-6 h-6" />,
  'Salary': <DollarSign className="w-6 h-6" />,
  'Food & Dining': <Utensils className="w-6 h-6" />,
  'Coffee': <Coffee className="w-6 h-6" />,
  'General': <Briefcase className="w-6 h-6" />
}

export default async function TransactionDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const txId = (await params).id

  const { data: tx, error } = await supabase.from('transactions').select('*, wallet:wallets(name)').eq('id', txId).single()

  if (error || !tx) return <div className="text-center mt-20 text-muted-foreground">Transaction not found.</div>

  const isCredit = tx.type === 'credit'
  const Icon = CategoryIcons[tx.category || 'General'] || <Briefcase className="w-6 h-6" />
  const dateStr = new Date(tx.transaction_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })

  // Check admin role to show/hide Edit button logic
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const isAdmin = profile?.role === 'admin'

  return (
    <div className="flex flex-col    pb-24">
       {/* Top Nav for Details */}
       <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard/transactions" className="w-10 h-10 flex items-center justify-center bg-card border border-border rounded-lg text-foreground hover:bg-foreground/5 transition-colors">
             <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
             <h1 className="font-semibold text-foreground text-lg">Transaction Details</h1>
          </div>
       </div>

       {/* Header / Main Details */}
       <div className="flex items-center gap-4 mb-8">
          <div className={`w-14 h-14 shrink-0 rounded-full flex items-center justify-center ${isCredit ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
             {isCredit ? <DollarSign className="w-7 h-7" /> : <ShoppingCart className="w-7 h-7" />}
          </div>
          <div className="min-w-0">
             <h2 className="font-semibold text-xl sm:text-2xl text-foreground break-words">
               {(() => {
                 try {
                   const parsed = JSON.parse(tx.source || '{}')
                   return parsed.name || tx.source
                 } catch {
                   return tx.source
                 }
               })()}
             </h2>
             <p className="text-xs text-muted-foreground">{dateStr}</p>
          </div>
       </div>

       {/* Big Amount */}
       <div className="flex flex-col items-center justify-center mb-8">
          <h2 className={`text-3xl sm:text-4xl font-semibold mb-3 tabular-nums ${isCredit ? 'text-success' : 'text-destructive'}`}>
             {isCredit ? '+' : '−'}{formatCurrency(Math.abs(tx.amount))}
          </h2>
          <div className="px-3 py-1 bg-muted text-foreground text-xs font-semibold rounded-md capitalize">
             {tx.status}
          </div>
       </div>

       {/* Details List */}
       <div className="bg-card border border-border rounded-lg p-6 space-y-5 mb-8">
          <div className="flex items-center justify-between gap-4">
             <span className="text-sm font-semibold text-muted-foreground">Category</span>
             <span className="text-sm font-semibold text-foreground text-right">
               {(() => {
                 try {
                   const parsed = JSON.parse(tx.source || '{}')
                   return parsed.category || tx.category || 'General'
                 } catch {
                   return tx.category || 'General'
                 }
               })()}
             </span>
          </div>
          <div className="flex items-center justify-between">
             <span className="text-sm font-semibold text-muted-foreground">Payment Method</span>
             <span className="text-sm font-semibold text-foreground">{tx.payment_method || 'Bank Transfer'}</span>
          </div>
          <div className="flex items-center justify-between">
             <span className="text-sm font-semibold text-muted-foreground">Account</span>
             <span className="text-sm font-semibold text-foreground">{tx.wallet?.name}</span>
          </div>
          <div className="flex items-center justify-between">
             <span className="text-sm font-semibold text-muted-foreground">Reference ID</span>
             <span className="text-sm font-semibold text-foreground">{tx.reference_id || tx.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <div className="flex flex-col space-y-2 border-t border-border pt-6">
             <span className="text-sm font-semibold text-muted-foreground">Notes</span>
             <p className="text-sm text-foreground">
               {(() => {
                 try {
                   const parsed = JSON.parse(tx.source || '{}')
                   return parsed.notes || tx.notes || 'No notes provided.'
                 } catch {
                   return tx.notes || 'No notes provided.'
                 }
               })()}
             </p>
          </div>
       </div>

       {/* Buttons */}
       <div className="space-y-3 max-w-lg">
          <Link href={`/dashboard/transactions/${txId}/receipt`} className="w-full block py-3.5 border border-border bg-card text-foreground rounded-md font-semibold text-center hover:bg-muted transition-colors">
             View receipt
          </Link>
          
          {isAdmin && (
            <Link href={`/dashboard/transactions/${txId}/edit`} className="w-full block py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md font-semibold text-center transition-colors">
               Edit transaction
            </Link>
          )}
       </div>
    </div>
  )
}
