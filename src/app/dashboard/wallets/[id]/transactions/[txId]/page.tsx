
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, CreditCard, ShieldCheck, Calendar, Activity, Receipt } from 'lucide-react'

import PrintButton from '@/components/PrintButton'

export default async function TransactionReceiptPage({ 
  params 
}: { 
  params: Promise<{ id: string, txId: string }> 
}) {
  const supabase = await createClient()
  const { id, txId } = await params

  const { data: tx } = await supabase
    .from('transactions')
    .select('*, wallets(name)')
    .eq('id', txId)
    .single()

  if (!tx) notFound()

  const isCredit = tx.type === 'credit'

  return (
    <div className="max-w-xl mx-auto space-y-5 pb-24 px-4 sm:px-0   ">
      <Link href={`/dashboard/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-xs font-semibold   group mt-6">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Account
      </Link>

      <div className="relative">
        {/* Receipt Container */}
        <div className="bg-card border border-border  relative z-10 mx-auto" style={{
            borderRadius: '24px',
            clipPath: 'polygon(0% 0%, 100% 0%, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0% calc(100% - 12px))'
        }}>
            
            {/* Header */}
            <div className="p-5 pb-6 border-b border-dashed border-border flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center border  ${isCredit ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-secondary/10 border-border text-foreground'}`}>
                      <Receipt className="w-6 h-6" />
                  </div>
                  <div>
                      <h1 className="text-lg font-semibold tracking-tight text-foreground ">Transaction Receipt</h1>
                      <p className="text-muted-foreground text-xs font-semibold   mt-0.5 ">Verified Record</p>
                  </div>
               </div>
               <span className={`px-3 py-1.5 rounded-md text-xs font-semibold   border ${isCredit ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-secondary/10 border-border text-foreground'}`}>
                   {tx.status}
               </span>
            </div>

            {/* Main Stats */}
            <div className="p-5 text-center bg-secondary/5">
                <p className="text-muted-foreground text-xs font-semibold   mb-3">Transaction Amount</p>
                <p className={`text-5xl font-semibold tracking-tighter tabular-nums ${isCredit ? 'text-primary' : 'text-foreground'}`}>
                <span className="inline-flex items-baseline gap-1 whitespace-nowrap">
                    <span className="text-3xl opacity-70">{isCredit ? '+' : '-'}</span>
                    <span>${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </span>
            </p>
            </div>

            {/* Details List */}
            <div className="p-5 space-y-5 border-t border-dashed border-border bg-card">
                <DetailRow label="Account Name" value={tx.wallets?.name || 'Joint Account'} />
                <DetailRow label="Description" value={tx.source || 'Transfer'} />
                <DetailRow label="Date & Time" value={new Date(tx.transaction_date).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })} />
                <DetailRow label="Reference No." value={tx.id.toUpperCase()} mono />
                <DetailRow label="Transaction Type" value={isCredit ? 'Deposit / Credit' : 'Payment / Debit'} />
            </div>

            {/* Footer */}
            <div className="p-5 pt-4 text-center bg-card rounded-b-lg">
                <div className="w-full border-t border-border border-dashed mb-6 opacity-50" />
            </div>
        </div>

        {/* Decorative background shadow */}
      </div>

      <div className="flex justify-center mt-8">
         <PrintButton />
      </div>
    </div>
  )
}

function DetailRow({ label, value, mono }: { label: string, value: string, mono?: boolean }) {
    return (
        <div className="flex justify-between items-center gap-4">
            <span className="text-xs font-semibold   text-muted-foreground leading-none">{label}</span>
            <span className={`text-sm font-semibold text-foreground text-right ${mono ? 'font-mono tracking-tight text-primary' : ''}`}>
                {value}
            </span>
        </div>
    )
}
