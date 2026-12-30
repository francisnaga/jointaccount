'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Loader2 } from '@/components/icons'
import { ReceiptSheet } from '@/components/ReceiptSheet'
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
  const [notice, setNotice] = useState('')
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
      setNotice('Receipt saved to your downloads.')
    } catch (error) {
      console.error('Error downloading image:', error)
      setNotice('The receipt didn’t download. Try again.')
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
      setNotice('Receipt saved to your downloads.')
    } catch (error) {
      console.error('Error downloading PDF:', error)
      setNotice('The receipt didn’t download. Try again.')
    } finally {
      setDownloading(false)
      setShowDownloadOptions(false)
    }
  }

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-slate-700" /></div>
  if (!tx) return <div className="p-5 text-center text-destructive">Transaction not found.</div>

  return (
    <div className="max-w-lg mx-auto w-full space-y-4">
      <Link href={`/dashboard/transactions/${txId}`} className="inline-block py-2 font-semibold text-primary print:hidden">Back to transaction</Link>
      <div ref={receiptRef}>
        <ReceiptSheet tx={tx} accountName={tx.wallet?.name} />
      </div>
      {notice && <p role="status" className="text-center text-sm print:hidden">{notice}</p>}
      <div className="flex flex-col sm:flex-row gap-3 print:hidden">
        <button onClick={downloadAsPDF} disabled={downloading} className="btn btn-primary">{downloading ? 'Preparing…' : 'Download PDF'}</button>
        <button onClick={downloadAsImage} disabled={downloading} className="btn btn-secondary">Save image</button>
      </div>
      <style>{`@media print { header, nav { display: none !important; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>
    </div>
  )
}
