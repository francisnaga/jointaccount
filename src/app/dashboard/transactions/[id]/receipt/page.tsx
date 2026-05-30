'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ChevronLeft, Download, Loader2, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import { use } from 'react'

export default function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const txId = resolvedParams.id
  
  const router = useRouter()
  const supabase = createClient()
  
  const [tx, setTx] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadTx() {
       const { data, error } = await supabase.from('transactions').select('*, wallet:wallets(name)').eq('id', txId).single()
       if (!error && data) {
          setTx(data)
       }
       setLoading(false)
    }
    loadTx()
  }, [txId])

  const handlePrint = () => {
     window.print()
  }

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  if (!tx) return <div className="p-8 text-center text-destructive">Transaction not found.</div>

  const isCredit = tx.type === 'credit'
  const dateObj = new Date(tx.transaction_date)
  const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-bottom-4 pb-24 max-w-md mx-auto w-full">
       
       {/* UI Header - Hidden when printing */}
       <div className="flex items-center justify-between mb-8 print:hidden">
          <Link href={`/dashboard/transactions/${txId}`} className="w-10 h-10 flex items-center justify-center bg-card border border-border rounded-xl text-foreground hover:bg-foreground/5 transition-colors">
             <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-foreground text-lg">E-Receipt</h1>
          <button onClick={handlePrint} className="w-10 h-10 flex items-center justify-center bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors">
             <Download className="w-5 h-5" />
          </button>
       </div>

       {/* Receipt Card */}
       <div className="bg-card border border-border rounded-3xl p-8 relative overflow-hidden shadow-sm print:shadow-none print:border-none print:p-0">
          {/* Decorative Top */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-primary"></div>
          
          <div className="text-center mb-8 mt-4">
             <div className="w-16 h-16 bg-[#10B981]/10 text-[#10B981] rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
             </div>
             <h2 className="font-bold text-2xl text-foreground mb-1">Transaction Successful</h2>
             <p className="text-sm text-muted-foreground">{dateStr} at {timeStr}</p>
          </div>

          <div className="text-center mb-10 pb-8 border-b border-border border-dashed">
             <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Amount</p>
             <h3 className={`text-5xl font-bold ${isCredit ? 'text-[#10B981]' : 'text-foreground'}`}>
                 ${Math.abs(Number(tx.amount)).toFixed(2)}
             </h3>
          </div>

          <div className="space-y-6">
             <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground font-medium">To / From</span>
                <span className="text-sm font-bold text-foreground text-right max-w-[150px] break-words">
                  {(() => {
                    try {
                      const parsed = JSON.parse(tx.source || '{}')
                      return parsed.name || tx.source
                    } catch {
                      return tx.source
                    }
                  })()}
                </span>
             </div>
             <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground font-medium">Category</span>
                <span className="text-sm font-bold text-foreground text-right">
                  {(() => {
                    try {
                      const parsed = JSON.parse(tx.payment_method || '{}')
                      return parsed.category || tx.category || tx.payment_method || 'General'
                    } catch {
                      return tx.payment_method || tx.category || 'General'
                    }
                  })()}
                </span>
             </div>
             <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground font-medium">Account</span>
                <span className="text-sm font-bold text-foreground text-right">{tx.wallet?.name}</span>
             </div>
             <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground font-medium">Ref ID</span>
                <span className="text-sm font-bold text-foreground text-right uppercase tracking-wider">{tx.reference_id || tx.id.slice(0, 8)}</span>
             </div>
          </div>
       </div>

       <style dangerouslySetInnerHTML={{__html: `
         @media print {
            body { background-color: white !important; color: black !important; }
            .print\\:hidden { display: none !important; }
            .print\\:shadow-none { box-shadow: none !important; }
            .print\\:border-none { border: none !important; }
            .print\\:p-0 { padding: 0 !important; }
            .bg-card { background-color: transparent !important; border-color: #e5e7eb !important; }
         }
       `}} />
    </div>
  )
}
