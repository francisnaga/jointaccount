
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
    <div className="max-w-xl mx-auto space-y-8 pb-24 px-4 sm:px-0 animate-in fade-in slide-in-from-bottom-4">
      <Link href={`/dashboard/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-[10px] font-bold uppercase tracking-[0.2em] group mt-6">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Account
      </Link>

      <div className="relative">
        {/* Receipt Container */}
        <div className="bg-card border border-border shadow-xl relative z-10 mx-auto" style={{
            borderRadius: '24px',
            clipPath: 'polygon(0% 0%, 100% 0%, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0% calc(100% - 12px))'
        }}>
            
            {/* Header */}
            <div className="p-8 pb-6 border-b border-dashed border-border flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-sm ${isCredit ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-secondary/10 border-border text-foreground'}`}>
                      <Receipt className="w-6 h-6" />
                  </div>
                  <div>
                      <h1 className="text-lg font-bold tracking-tight text-foreground uppercase">Transaction Receipt</h1>
                      <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] mt-0.5 opacity-60">Verified Record</p>
                  </div>
               </div>
               <span className={`px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-widest border ${isCredit ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-secondary/10 border-border text-foreground'}`}>
                   {tx.status}
               </span>
            </div>

            {/* Main Stats */}
            <div className="p-8 text-center bg-secondary/5">
                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] mb-3">Transaction Amount</p>
                <p className={`text-5xl font-bold tracking-tighter tabular-nums ${isCredit ? 'text-primary' : 'text-foreground'}`}>
                <span className="inline-flex items-baseline gap-1 whitespace-nowrap">
                    <span className="text-3xl opacity-70">{isCredit ? '+' : '-'}</span>
                    <span>${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </span>
            </p>
            </div>

            {/* Details List */}
            <div className="p-8 space-y-5 border-t border-dashed border-border bg-card">
                <DetailRow label="Account Name" value={tx.wallets?.name || 'Joint Account'} />
                <DetailRow label="Description" value={tx.source || 'Transfer'} />
                <DetailRow label="Date & Time" value={new Date(tx.transaction_date).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })} />
                <DetailRow label="Reference No." value={tx.id.toUpperCase()} mono />
                <DetailRow label="Transaction Type" value={isCredit ? 'Deposit / Credit' : 'Payment / Debit'} />
            </div>

            {/* Footer */}
            <div className="p-8 pt-4 text-center bg-card rounded-b-3xl">
                <div className="w-full border-t border-border border-dashed mb-6 opacity-50" />
                <div className="flex items-center justify-center gap-2 text-muted-foreground opacity-50">
                   <ShieldCheck className="w-4 h-4" />
                   <p className="text-[9px] font-bold uppercase tracking-[0.3em]">Secured by Joint Bank Auth</p>
                </div>
            </div>
        </div>

        {/* Decorative background shadow */}
        <div className={`absolute top-10 left-1/2 -translate-x-1/2 w-4/5 h-full blur-[60px] rounded-[3rem] -z-10 opacity-30 ${isCredit ? 'bg-primary' : 'bg-secondary'}`} />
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
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground leading-none">{label}</span>
            <span className={`text-sm font-bold text-foreground text-right ${mono ? 'font-mono tracking-tight text-primary' : ''}`}>
                {value}
            </span>
        </div>
    )
}
