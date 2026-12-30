
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

import { ReceiptSheet } from '@/components/ReceiptSheet'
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

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <Link href={`/dashboard/wallets/${id}`} className="inline-block py-2 font-semibold text-primary print:hidden">Back to account</Link>
      <ReceiptSheet tx={tx} accountName={tx.wallets?.name} />
      <div className="flex justify-center print:hidden"><PrintButton /></div>
      <style>{`@media print { header, nav { display: none !important; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>
    </div>
  )
}
