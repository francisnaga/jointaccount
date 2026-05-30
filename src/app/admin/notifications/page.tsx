'use client'

import { useState } from 'react'
import { Send, AlertCircle } from 'lucide-react'

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [targetType, setTargetType] = useState('global') // global, user, wallet
  const [targetId, setTargetId] = useState('')
  
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{type: 'success'|'error', msg: string} | null>(null)

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    const payload = {
      title,
      message,
      targetUserId: targetType === 'user' ? targetId : null,
      targetWalletId: targetType === 'wallet' ? targetId : null
    }

    try {
      const res = await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await res.json()

      if (res.ok && data.success) {
        setStatus({ type: 'success', msg: `Notification sent to ${data.sent} device(s)!` })
        setTitle('')
        setMessage('')
        setTargetId('')
      } else {
        setStatus({ type: 'error', msg: data.error || 'Failed to send notification' })
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'An unexpected error occurred' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Send Push Notification</h1>
      
      {status && (
        <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 ${status.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <AlertCircle className="w-5 h-5" />
          <p className="font-medium text-sm">{status.msg}</p>
        </div>
      )}

      <form onSubmit={handleSend} className="space-y-5 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">Notification Title</label>
          <input 
            type="text" 
            required 
            value={title} 
            onChange={e => setTitle(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="e.g. Deposit Update"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">Message Body</label>
          <textarea 
            required 
            value={message} 
            onChange={e => setMessage(e.target.value)}
            rows={4}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Write your message here..."
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">Target Audience</label>
          <select 
            value={targetType} 
            onChange={e => setTargetType(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="global">Entire Platform (All Users)</option>
            <option value="user">Specific User</option>
            <option value="wallet">Specific Joint Account (Wallet)</option>
          </select>
        </div>

        {targetType !== 'global' && (
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">
              {targetType === 'user' ? 'User ID' : 'Wallet ID'}
            </label>
            <input 
              type="text" 
              required 
              value={targetId} 
              onChange={e => setTargetId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Enter UUID..."
            />
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? 'Sending...' : <><Send className="w-5 h-5" /> Send Notification</>}
        </button>
      </form>
    </div>
  )
}
