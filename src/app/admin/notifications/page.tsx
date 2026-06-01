'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Bell, Send, Loader2, Users, CreditCard, AlertCircle } from 'lucide-react'

export default function AdminNotificationsPage() {
  const supabase = createClient()
  const [wallets, setWallets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{type: 'success'|'error', msg: string} | null>(null)

  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [targetType, setTargetType] = useState('global') // global, wallet, user
  const [targetId, setTargetId] = useState('')

  useEffect(() => {
    async function loadWallets() {
      const { data } = await supabase.from('wallets').select('id, name').order('name')
      if (data) setWallets(data)
      setLoading(false)
    }
    loadWallets()
  }, [])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setStatus(null)

    if (!title.trim() || !message.trim()) {
      setStatus({ type: 'error', msg: 'Title and message are required.' })
      setSending(false)
      return
    }

    if (targetType !== 'global' && !targetId) {
      setStatus({ type: 'error', msg: 'Please provide a target ID or select an account.' })
      setSending(false)
      return
    }

    try {
      const payload = {
        title: title.trim(),
        message: message.trim(),
        targetUserId: targetType === 'user' ? targetId : undefined,
        targetWalletId: targetType === 'wallet' ? targetId : undefined
      }

      const res = await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Failed to send notification')

      setStatus({ type: 'success', msg: `Notification sent successfully to ${data.sent} device(s)!` })
      setTitle('')
      setMessage('')
      setTargetId('')
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.message })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 pb-20 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Announcements</h1>
        <p className="text-muted-foreground mt-2">Send push notifications to all users or specific joint accounts.</p>
      </div>

      <div className="bg-card border border-border rounded-3xl p-6 md:p-10 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] rounded-full -mr-32 -mt-32 pointer-events-none" />
        
        {status && (
          <div className={`mb-8 p-4 rounded-2xl text-sm font-bold flex items-center gap-3 ${status.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400' : 'bg-destructive/10 border border-destructive/20 text-destructive'}`}>
            <AlertCircle className="w-5 h-5" />
            {status.msg}
          </div>
        )}

        <form onSubmit={handleSend} className="space-y-6 relative z-10">
          <div className="space-y-3">
            <label className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">Target Audience</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setTargetType('global')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${targetType === 'global' ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-card hover:bg-secondary/10 text-muted-foreground'}`}
              >
                <Users className="w-6 h-6" />
                <span className="font-bold text-xs uppercase tracking-widest text-center">All Users</span>
              </button>
              <button
                type="button"
                onClick={() => setTargetType('wallet')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${targetType === 'wallet' ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-card hover:bg-secondary/10 text-muted-foreground'}`}
              >
                <CreditCard className="w-6 h-6" />
                <span className="font-bold text-xs uppercase tracking-widest text-center">Specific Account</span>
              </button>
              <button
                type="button"
                onClick={() => setTargetType('user')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${targetType === 'user' ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-card hover:bg-secondary/10 text-muted-foreground'}`}
              >
                <Bell className="w-6 h-6" />
                <span className="font-bold text-xs uppercase tracking-widest text-center">Specific User</span>
              </button>
            </div>
          </div>

          {targetType === 'wallet' && (
            <div className="space-y-2 animate-in fade-in zoom-in-95 duration-200">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">Select Account</label>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full px-4 py-4 bg-background border border-border rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all appearance-none text-foreground"
                disabled={loading}
              >
                <option value="">-- Choose Joint Account --</option>
                {wallets.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          )}

          {targetType === 'user' && (
            <div className="space-y-2 animate-in fade-in zoom-in-95 duration-200">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">User UUID</label>
              <input
                type="text"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full px-4 py-4 bg-background border border-border rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-foreground"
                placeholder="Enter User UUID..."
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">Notification Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Important Update"
              className="w-full px-4 py-4 bg-background border border-border rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">Message</label>
            <textarea
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your announcement here..."
              rows={4}
              className="w-full px-4 py-4 bg-background border border-border rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none text-foreground"
            />
          </div>

          <button
            type="submit"
            disabled={sending || loading}
            className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold disabled:opacity-50 mt-8 flex justify-center items-center gap-2 hover:scale-[1.02] transition-transform shadow-lg"
          >
            {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Send Announcement</>}
          </button>
        </form>
      </div>
    </div>
  )
}
