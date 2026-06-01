'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ChevronLeft, Download, Loader2, CheckCircle2, FileDown, Image } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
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
        allowTaint: true,
        useCORS: true,
        imageTimeout: 0,
      })
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = `receipt-${tx.id.slice(0, 8)}.png`
      link.click()
      alert('Receipt downloaded successfully!')
    } catch (error) {
      console.error('Error downloading image:', error)
      alert('Failed to download receipt. Please try again.')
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
        allowTaint: true,
        useCORS: true,
        imageTimeout: 0,
      })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 10
      let imgWidth = 190
      let imgHeight = (canvas.height * imgWidth) / canvas.width
      if (imgHeight > pageHeight - margin * 2) {
        imgHeight = pageHeight - margin * 2
        imgWidth = (canvas.width * imgHeight) / canvas.height
      }
      pdf.addImage(imgData, 'PNG', margin, margin, imgWidth, imgHeight)
      pdf.save(`receipt-${tx.id.slice(0, 8)}.pdf`)
      alert('Receipt downloaded successfully!')
    } catch (error) {
      console.error('Error downloading PDF:', error)
      alert('Failed to download receipt. Please try again.')
    } finally {
      setDownloading(false)
      setShowDownloadOptions(false)
    }
  }

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-slate-700" /></div>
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
               className="w-10 h-10 flex items-center justify-center bg-slate-100 text-slate-900 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50"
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
       <div 
         ref={receiptRef} 
         style={{
           backgroundColor: '#ffffff',
           border: '2px solid #d1d5db',
           borderRadius: '24px',
           padding: '32px',
           position: 'relative',
           overflow: 'hidden',
           boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
         }}
       >
          {/* Decorative Top */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '6px',
            backgroundColor: '#e5e7eb',
          }}></div>
          
          <div style={{ textAlign: 'center', marginBottom: '32px', marginTop: '16px' }}>
             <div style={{
               width: '64px',
               height: '64px',
               backgroundColor: '#f3f4f6',
               color: '#111827',
               borderRadius: '9999px',
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'center',
               margin: '0 auto 16px auto',
               boxShadow: '0 6px 18px rgba(15, 23, 42, 0.08)',
             }}>
                <CheckCircle2 style={{ width: '32px', height: '32px' }} />
             </div>
             <h2 style={{ fontWeight: 'bold', fontSize: '24px', color: '#000000', marginBottom: '4px' }}>Transaction Successful</h2>
             <p style={{ fontSize: '14px', color: '#4b5563' }}>{dateStr} at {timeStr}</p>
          </div>

          <div style={{
            textAlign: 'center',
            marginBottom: '40px',
            paddingBottom: '32px',
            borderBottom: '1px solid #e5e7eb',
          }}>
             <p style={{ fontSize: '14px', fontWeight: '600', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.025em', marginBottom: '8px' }}>Amount</p>
             <h3 style={{
               fontSize: '48px',
               fontWeight: 'bold',
               color: isCredit ? '#16a34a' : '#000000',
             }}>
                 {formatCurrency(Math.abs(tx.amount))}
             </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '14px', color: '#4b5563', fontWeight: '500' }}>To / From</span>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#000000', textAlign: 'right', maxWidth: '150px', wordBreak: 'break-word' }}>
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
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '14px', color: '#4b5563', fontWeight: '500' }}>Category</span>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#000000', textAlign: 'right' }}>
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
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '14px', color: '#4b5563', fontWeight: '500' }}>Account</span>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#000000', textAlign: 'right' }}>{tx.wallet?.name}</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '14px', color: '#4b5563', fontWeight: '500' }}>Ref ID</span>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#000000', textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.025em', maxWidth: '100%', overflowWrap: 'anywhere', wordBreak: 'break-word', minWidth: 0 }}>{tx.reference_id || tx.id.slice(0, 8)}</span>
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
