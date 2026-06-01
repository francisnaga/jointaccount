import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ShoppingCart, Zap, DollarSign, Coffee, Utensils, Briefcase } from 'lucide-react'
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
    <div className="flex flex-col animate-in fade-in slide-in-from-right-4 pb-24">
       {/* Top Nav for Details */}
       <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard/transactions" className="w-10 h-10 flex items-center justify-center bg-card border border-border rounded-xl text-foreground hover:bg-foreground/5 transition-colors">
             <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
             <h1 className="font-bold text-foreground text-lg">Transaction Details</h1>
          </div>
       </div>

       {/* Header / Main Details */}
       <div className="flex items-center gap-4 mb-8">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${isCredit ? 'bg-[#10B981]/10 text-[#10B981]' : 'bg-primary/10 text-primary'}`}>
             {isCredit ? <DollarSign className="w-8 h-8" /> : <ShoppingCart className="w-8 h-8" />}
          </div>
          <div>
             <h2 className="font-bold text-2xl text-foreground">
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
          <h2 className={`text-4xl font-bold mb-3 ${isCredit ? 'text-[#10B981]' : 'text-foreground'}`}>
             {isCredit ? '+' : '-'}{formatCurrency(Math.abs(tx.amount))}
          </h2>
          <div className="px-3 py-1 bg-[#10B981]/10 text-[#10B981] text-xs font-bold uppercase tracking-wider rounded-full">
             {tx.status}
          </div>
       </div>

       {/* Details List */}
       <div className="bg-card border border-border rounded-3xl p-6 space-y-6 mb-8">
          <div className="flex items-center justify-between">
             <span className="text-sm font-semibold text-muted-foreground">Category</span>
             <span className="text-sm font-bold text-foreground">{tx.category || 'General'}</span>
          </div>
          <div className="flex items-center justify-between">
             <span className="text-sm font-semibold text-muted-foreground">Payment Method</span>
             <span className="text-sm font-bold text-foreground">{tx.payment_method || 'Bank Transfer'}</span>
          </div>
          <div className="flex items-center justify-between">
             <span className="text-sm font-semibold text-muted-foreground">Account</span>
             <span className="text-sm font-bold text-foreground">{tx.wallet?.name}</span>
          </div>
          <div className="flex items-center justify-between">
             <span className="text-sm font-semibold text-muted-foreground">Reference ID</span>
             <span className="text-sm font-bold text-foreground">{tx.reference_id || tx.id.slice(0, 8).toUpperCase()}</span>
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
       <div className="space-y-4">
          <Link href={`/dashboard/transactions/${txId}/receipt`} className="w-full block py-4 border border-border text-foreground rounded-2xl font-bold text-center hover:bg-foreground/5 transition-all">
             View E-Receipt
          </Link>
          
          {isAdmin && (
            <Link href={`/dashboard/transactions/${txId}/edit`} className="w-full block py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-center shadow-lg hover:-translate-y-0.5 hover:shadow-xl transition-all">
               Edit Transaction
            </Link>
          )}
       </div>
    </div>
  )
}
