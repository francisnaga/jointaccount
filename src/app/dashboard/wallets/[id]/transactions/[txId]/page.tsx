
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Wallet, ShieldCheck, Calendar, Activity, Receipt } from 'lucide-react'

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
      <Link href={`/dashboard/wallets/${id}`} className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-[0.2em] group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Wallet
      </Link>

      <div className="bg-black/80 border border-emerald-900/30 rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-3xl relative">
        {/* Glow Effect */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 blur-[80px] rounded-full opacity-20 -mt-20 ${isCredit ? 'bg-emerald-500' : 'bg-white'}`} />
        
        <div className="p-10 sm:p-16 space-y-12 relative z-10">
            {/* Header */}
            <div className="text-center space-y-4">
                <div className={`w-20 h-20 mx-auto rounded-[2rem] flex items-center justify-center border ${isCredit ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-white'}`}>
                    <Receipt className="w-10 h-10" />
                </div>
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-white uppercase italic">Receipt</h1>
                    <p className="text-emerald-500/40 text-[10px] font-black uppercase tracking-[0.4em] mt-1">Authorized Verification</p>
                </div>
            </div>

            {/* Main Stats */}
            <div className="text-center">
                <p className={`text-6xl font-black tracking-tighter tabular-nums ${isCredit ? 'text-emerald-400' : 'text-white'}`}>
                    {isCredit ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
                <div className="flex items-center justify-center gap-3 mt-4">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${isCredit ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        {tx.type} flow
                    </span>
                    <span className="w-1.5 h-1.5 bg-emerald-900/40 rounded-full" />
                    <span className="text-emerald-500/60 text-[10px] font-black uppercase tracking-widest">{tx.status}</span>
                </div>
            </div>

            {/* Details List */}
            <div className="space-y-6 pt-12 border-t border-dashed border-emerald-900/20">
                <DetailRow icon={<Wallet className="w-4 h-4" />} label="Origin Channel" value={tx.wallets?.name || 'Collective'} />
                <DetailRow icon={<ShieldCheck className="w-4 h-4" />} label="Source ID" value={tx.source || 'Standard Entry'} />
                <DetailRow icon={<Calendar className="w-4 h-4" />} label="Timestamp" value={new Date(tx.transaction_date).toLocaleString()} />
                <DetailRow icon={<Activity className="w-4 h-4" />} label="Global Entry ID" value={tx.id.slice(0, 16)} mono />
            </div>

            {/* Footer */}
            <div className="pt-12 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-900/40">Verified by Supabase OS</p>
                <div className="w-32 h-1 bg-emerald-500/10 mx-auto rounded-full mt-6" />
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
            <div className="flex items-center gap-3 text-emerald-500/60">
                {icon}
                <span className="text-[10px] font-black uppercase tracking-widest leading-none">{label}</span>
            </div>
            <span className={`text-sm font-black text-white ${mono ? 'font-mono tracking-tight text-emerald-400' : ''}`}>
                {value}
            </span>
        </div>
    )
}
