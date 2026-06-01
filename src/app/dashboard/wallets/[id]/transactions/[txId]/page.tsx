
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
    <div className="max-w-2xl mx-auto space-y-12 pb-24 px-4 sm:px-0">
      <Link href={`/dashboard/wallets/${id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-[10px] font-bold uppercase tracking-[0.2em] group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Account Statement
      </Link>

      <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-2xl relative">
        {/* Subtle Gradient Accent */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 blur-[80px] rounded-full opacity-10 -mt-20 ${isCredit ? 'bg-primary' : 'bg-muted'}`} />
        
        <div className="p-10 sm:p-16 space-y-12 relative z-10">
            {/* Header */}
            <div className="text-center space-y-4">
                <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center border shadow-sm ${isCredit ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-secondary border-border text-muted-foreground'}`}>
                    <Receipt className="w-10 h-10" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground uppercase">Transaction Advice</h1>
                    <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.4em] mt-2 opacity-60">Official Record of Transaction</p>
                </div>
            </div>

            {/* Main Stats */}
            <div className="text-center">
                <p className={`text-6xl font-bold tracking-tight tabular-nums ${isCredit ? 'text-primary' : 'text-rose-600'}`}>
                <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
                    <span>{isCredit ? '+' : '-'}</span>
                    <span>${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </span>
            </p>
                <div className="flex items-center justify-center gap-3 mt-6">
                    <span className={`px-4 py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest border ${isCredit ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-secondary border-border text-muted-foreground'}`}>
                        {tx.type} Movement
                    </span>
                    <span className="w-1.5 h-1.5 bg-border rounded-full" />
                    <span className="text-primary text-[9px] font-bold uppercase tracking-widest">{tx.status}</span>
                </div>
            </div>

            {/* Details List */}
            <div className="space-y-6 pt-12 border-t border-dashed border-border">
                <DetailRow icon={<CreditCard className="w-4 h-4" />} label="Asset Account" value={tx.wallets?.name || 'Collective Portfolio'} />
                <DetailRow icon={<ShieldCheck className="w-4 h-4" />} label="Authorized Source" value={tx.source || 'Verified Transfer'} />
                <DetailRow icon={<Calendar className="w-4 h-4" />} label="Transaction Date" value={new Date(tx.transaction_date).toLocaleString()} />
                <DetailRow icon={<Activity className="w-4 h-4" />} label="Reference Number" value={tx.id.slice(0, 16).toUpperCase()} mono />
            </div>

            {/* Footer */}
            <div className="pt-12 text-center">
                <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-muted-foreground opacity-40">Validated by Reserve Systems</p>
                <div className="w-24 h-0.5 bg-border mx-auto rounded-full mt-6" />
            </div>
        </div>
      </div>

      <PrintButton />
    </div>
  )
}

function DetailRow({ icon, label, value, mono }: { icon: any, label: string, value: string, mono?: boolean }) {
    return (
        <div className="flex justify-between items-center gap-4">
            <div className="flex items-center gap-3 text-muted-foreground">
                {icon}
                <span className="text-[10px] font-bold uppercase tracking-widest leading-none">{label}</span>
            </div>
            <span className={`text-sm font-bold text-foreground ${mono ? 'font-mono tracking-tight text-primary' : ''}`}>
                {value}
            </span>
        </div>
    )
}
