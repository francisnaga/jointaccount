import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Landmark, Layers, Shield, ArrowUpRight, ArrowDownLeft, CreditCard } from '@/components/icons'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default async function ViewerWalletHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  // RLS ensures viewer can only see this if they are a member!
  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('id', id)
    .single()

  if (!wallet) notFound()

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('wallet_id', id)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-20 px-4 md:px-0">
      {/* Header */}
      <section className="space-y-6">
        <Link href={`/dashboard/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm font-semibold group px-1">
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            Back to Account Overview
        </Link>

        <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground leading-tight">History</h1>
            <p className="text-muted-foreground mt-1 text-sm">All transactions for {wallet.name}</p>
        </div>
      </section>

      <div className="space-y-5">
        <Card className="border-border rounded-lg overflow-hidden  p-0">
            <CardContent className="p-0">
                <div className="divide-y divide-border">
                    {transactions?.map((tx) => {
                        let txName = tx.source || 'Transfer'
                        try { txName = JSON.parse(txName).name || txName } catch { /* plain text */ }
                        return (
                        <Link 
                            key={tx.id} 
                            href={`/dashboard/wallets/${wallet.id}/transactions/${tx.id}`}
                            className="p-5 flex flex-row items-center justify-between hover:bg-muted transition-colors gap-4"
                        >
                            <div className="flex items-center gap-4 min-w-0">
                                <div className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-muted text-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-foreground text-base font-semibold tracking-tight truncate">{txName}</p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
                                        <span>{new Date(tx.transaction_date).toLocaleDateString()}</span>
                                        <span className="w-1 h-1 bg-border rounded-full" />
                                        <span className="capitalize">{tx.status}</span>
                                    </div>
                                </div>
                            </div>
                            <p className={`text-base sm:text-lg font-semibold tabular-nums text-right shrink-0 ${tx.type === 'credit' ? 'text-success' : 'text-foreground'}`}>
                                {tx.type === 'credit' ? '+' : '−'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                        </Link>
                        )
                    })}
                    {(!transactions || transactions.length === 0) && (
                        <div className="py-8 text-center text-muted-foreground  font-semibold   text-xs ">
                            No transactions recorded.
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
