'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ChevronLeft, Download, Loader2, CheckCircle2, FileDown, Image } from 'lucide-react'
import Link from 'next/link'
import { use } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export default function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const txId = resolvedParams.id
  
  const router = useRouter()
  const supabase = createClient()
  const receiptRef = useRef<HTMLDivElement>(null)
  
  const [tx, setTx] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [showDownloadOptions, setShowDownloadOptions] = useState(false)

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

  const downloadAsImage = async () => {
    if (!receiptRef.current) return
    setDownloading(true)
    try {
      const canvas = await html2canvas(receiptRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
      })
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = `receipt-${tx.id}.png`
      link.click()
    } catch (error) {
      console.error('Error downloading image:', error)
    } finally {
      setDownloading(false)
      setShowDownloadOptions(false)
    }
  }

  const downloadAsPDF = async () => {
    if (!receiptRef.current) return
    setDownloading(true)
    try {
      const canvas = await html2canvas(receiptRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
      })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })
      const imgWidth = 190
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight)
      pdf.save(`receipt-${tx.id}.pdf`)
    } catch (error) {
      console.error('Error downloading PDF:', error)
    } finally {
      setDownloading(false)
      setShowDownloadOptions(false)
    }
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
          <div className="relative">
             <button 
               onClick={() => setShowDownloadOptions(!showDownloadOptions)}
               disabled={downloading}
               className="w-10 h-10 flex items-center justify-center bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors disabled:opacity-50"
             >
                {downloading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
             </button>
             
             {showDownloadOptions && (
               <>
                 <div className="fixed inset-0 z-40" onClick={() => setShowDownloadOptions(false)} />
                 <div className="absolute top-12 right-0 bg-card border border-border rounded-2xl shadow-lg z-50 overflow-hidden min-w-[200px]">
                   <button
                     onClick={downloadAsImage}
                     className="w-full flex items-center gap-3 px-4 py-3 text-foreground hover:bg-foreground/5 transition-colors text-left"
                   >
                     <Image className="w-4 h-4" />
                     <span className="text-sm font-medium">Download as Image</span>
                   </button>
                   <button
                     onClick={downloadAsPDF}
                     className="w-full flex items-center gap-3 px-4 py-3 text-foreground hover:bg-foreground/5 transition-colors border-t border-border text-left"
                   >
                     <FileDown className="w-4 h-4" />
                     <span className="text-sm font-medium">Download as PDF</span>
                   </button>
                 </div>
               </>
             )}
          </div>
       </div>

       {/* Receipt Card */}
       <div ref={receiptRef} className="bg-white border-2 border-gray-200 rounded-3xl p-8 relative overflow-hidden shadow-sm">
          {/* Decorative Top */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-blue-600"></div>
          
          <div className="text-center mb-8 mt-4">
             <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
             </div>
             <h2 className="font-bold text-2xl text-black mb-1">Transaction Successful</h2>
             <p className="text-sm text-gray-600">{dateStr} at {timeStr}</p>
          </div>

          <div className="text-center mb-10 pb-8 border-b border-gray-300 border-dashed">
             <p className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">Amount</p>
             <h3 className={`text-5xl font-bold ${isCredit ? 'text-green-600' : 'text-black'}`}>
                 ${Math.abs(Number(tx.amount)).toFixed(2)}
             </h3>
          </div>

          <div className="space-y-6">
             <div className="flex justify-between items-start">
                <span className="text-sm text-gray-700 font-medium">To / From</span>
                <span className="text-sm font-bold text-black text-right max-w-[150px] break-words">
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
                <span className="text-sm text-gray-700 font-medium">Category</span>
                <span className="text-sm font-bold text-black text-right">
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
                <span className="text-sm text-gray-700 font-medium">Account</span>
                <span className="text-sm font-bold text-black text-right">{tx.wallet?.name}</span>
             </div>
             <div className="flex justify-between items-start">
                <span className="text-sm text-gray-700 font-medium">Ref ID</span>
                <span className="text-sm font-bold text-black text-right uppercase tracking-wider">{tx.reference_id || tx.id.slice(0, 8)}</span>
             </div>
          </div>
       </div>

       <style dangerouslySetInnerHTML={{__html: `
         @media print {
            * { margin: 0 !important; padding: 0 !important; }
            body { 
               background-color: white !important; 
               color: black !important;
               margin: 0 !important;
               padding: 0 !important;
            }
            html {
               margin: 0 !important;
               padding: 0 !important;
            }
            .print\\:hidden { display: none !important; }
            nav { display: none !important; }
            [class*="pb-"] { padding-bottom: 0 !important; }
            .fixed { position: static !important; }
            div[class*="bottom"] { display: none !important; }
         }
       `}} />
    </div>
  )
}
