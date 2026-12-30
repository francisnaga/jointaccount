// Inline hex colours on purpose: the sheet must look the same on screen, in print and in html2canvas exports.
type Tx = {
  id: string; wallet_id: string; amount: number; type: string; status: string
  source?: string | null; category?: string | null; notes?: string | null
  reference_id?: string | null; transaction_date: string
}

const navy = '#0A2F5C', ink = '#14181F', grey = '#5C6470', line = '#E3E7ED'

export function ReceiptSheet({ tx, accountName }: { tx: Tx; accountName?: string }) {
  let name = tx.source || 'Transaction', category = tx.category || 'General', memo = tx.notes || ''
  try { const p = JSON.parse(name); name = p.name || name; category = p.category || category; memo = p.notes || memo } catch { /* plain text */ }
  const credit = tx.type === 'credit'
  const pending = tx.status === 'pending'
  const amount = Math.abs(Number(tx.amount)).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
  const status = tx.status.charAt(0).toUpperCase() + tx.status.slice(1)

  const rows = [
    [credit ? 'From' : 'Paid to', name],
    [credit ? 'To account' : 'From account', `${accountName || 'Joint account'} (...${tx.wallet_id.slice(4, 8).toUpperCase()})`],
    ['Transaction type', credit ? 'Deposit' : 'Transfer out'],
    ['Category', category],
    ['Date and time', new Date(tx.transaction_date).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })],
    ...(memo ? [['Memo', memo]] : []),
    ['Reference number', tx.reference_id || tx.id.toUpperCase()],
  ]

  return (
    <div style={{ background: '#FFFFFF', color: ink, border: `1px solid ${line}`, borderRadius: 8, overflow: 'hidden' }}>
      <div style={{ background: navy, color: '#FFFFFF', padding: '20px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="33" height="22" viewBox="0 0 60 40" fill="none" aria-hidden="true">
            <circle cx="21" cy="20" r="13.5" stroke="#FFFFFF" strokeWidth="4.5" />
            <circle cx="39" cy="20" r="13.5" stroke="#FFFFFF" strokeWidth="4.5" />
            <path d="M 30 9.94 A 13.5 13.5 0 0 1 30 30.06" stroke="#5AA2E6" strokeWidth="4.5" />
            <path d="M 30 9.94 A 13.5 13.5 0 0 0 30 30.06" stroke="#5AA2E6" strokeWidth="4.5" />
          </svg>
          <span style={{ fontSize: 22, fontWeight: 600 }}>Joint Bank</span>
        </span>
        <span style={{ fontSize: 14 }}>Transaction receipt</span>
      </div>

      <div style={{ padding: '28px 28px 24px', borderBottom: `3px solid ${navy}` }}>
        <div style={{ fontSize: 14, color: grey }}>{credit ? 'Amount received' : 'Amount sent'}</div>
        <div style={{ fontSize: 44, fontWeight: 300, lineHeight: 1.25, fontVariantNumeric: 'tabular-nums' }}>{amount}</div>
        <div style={{ fontSize: 15, fontWeight: 600, color: pending ? '#8A5300' : '#1B7A3E' }}>{status}</div>
      </div>

      <div style={{ padding: '4px 28px 16px' }}>
        {rows.map(([label, value], i) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 24, padding: '13px 0', borderTop: i ? `1px solid ${line}` : 'none', fontSize: 15 }}>
            <span style={{ color: grey, flexShrink: 0 }}>{label}</span>
            <span style={{ fontWeight: 600, textAlign: 'right', minWidth: 0, overflowWrap: 'anywhere' }}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
