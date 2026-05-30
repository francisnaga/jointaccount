'use client'

import { useState, useEffect } from 'react'
import { Bell, CheckCircle2, Landmark } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/utils/supabase/client'

export type Notification = {
  id: string
  title: string
  message: string
  type: 'success' | 'info' | 'alert'
  created_at: string
  is_read: boolean
}

export function NotificationCenter({ 
  align = 'right', 
  side = 'bottom' 
}: { 
  align?: 'left' | 'right', 
  side?: 'top' | 'bottom' 
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const supabase = createClient()

  const showWelcome = () => {
    setNotifications([{
        id: 'welcome',
        title: 'Welcome to Reserve',
        message: 'Your premium security clearance is active. You will receive live updates here.',
        type: 'info',
        created_at: new Date().toISOString(),
        is_read: false
    }])
  }

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)
      
      if (data && data.length > 0) {
        setNotifications(data as Notification[])
      } else {
        showWelcome()
      }
    } catch (e) {
      showWelcome()
    }
  }

  useEffect(() => {
    setMounted(true)
    fetchNotifications()

    // Subscribe to real-time changes
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications'
        },
        (payload) => {
          setNotifications(prev => [payload.new as Notification, ...prev])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, []) // Stable subscription on mount

  useEffect(() => {
    // Global click listener to close panel
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (isOpen && !target.closest('.notification-container')) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      window.addEventListener('click', handleClickOutside)
    }

    return () => {
      window.removeEventListener('click', handleClickOutside)
    }
  }, [isOpen])


  const markAsRead = async (id: string) => {
    // Skip DB update for mock welcome notification
    if (id === 'welcome') {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
      return
    }

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
    
    if (!error) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    }
  }

  const markAllAsRead = async () => {
    // Only update DB for non-mock notifications
    const realNotifIds = notifications.filter(n => n.id !== 'welcome' && !n.is_read).map(n => n.id)
    
    if (realNotifIds.length > 0) {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .in('id', realNotifIds)
    }
    
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  // Helper to format time relative to now
  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr)
    const now = new Date()
    const diff = Math.floor((now.getTime() - d.getTime()) / 1000)

    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`
    return d.toLocaleDateString()
  }

  if (!mounted) return (
    <div className="w-10 h-10 flex items-center justify-center text-muted-foreground opacity-50">
      <Bell className="w-5 h-5" />
    </div>
  )

  return (
    <div className="relative notification-container">
      <button 
        onClick={(e) => {
          e.stopPropagation()
          setIsOpen(!isOpen)
        }}
        className="relative w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-95 group rounded-xl hover:bg-primary/5 focus:outline-none"
      >
        <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
        {unreadCount > 0 && (
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary rounded-full border-2 border-background shadow-sm animate-pulse" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ 
              opacity: 0, 
              scale: 0.95, 
              y: side === 'bottom' ? 10 : -10 
            }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ 
              opacity: 0, 
              scale: 0.95, 
              y: side === 'bottom' ? 10 : -10 
            }}
            className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} ${side === 'bottom' ? 'mt-4 top-full' : 'mb-4 bottom-full'} w-80 bg-card border border-border rounded-2xl shadow-2xl z-[100] overflow-hidden ${align === 'left' ? 'md:translate-x-full md:left-2' : ''}`}
          >
              <div className="p-4 border-b border-border bg-secondary/50 flex items-center justify-between">
                <h3 className="text-meta text-muted-foreground">Notifications</h3>
                {unreadCount > 0 && (
                  <button 
                      onClick={markAllAsRead}
                      className="text-micro text-primary hover:underline font-black"
                  >
                      Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[300px] overflow-y-auto divide-y divide-border premium-scroll">
                {notifications.map((notif) => (
                  <div 
                    key={notif.id}
                    onClick={() => !notif.is_read && markAsRead(notif.id)}
                    className={`p-4 hover:bg-primary/[0.02] transition-colors cursor-pointer ${!notif.is_read ? 'bg-primary/[0.02]' : ''}`}
                  >
                    <div className="flex gap-3">
                      <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                        notif.type === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'
                      }`}>
                        {notif.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <Landmark className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between items-start">
                          <p className={`text-xs font-bold ${notif.is_read ? 'text-muted-foreground' : 'text-foreground'}`}>{notif.title}</p>
                          {!notif.is_read && <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5" />}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">{notif.message}</p>
                        <p className="text-[8px] text-muted-foreground/40 mt-2 font-medium uppercase tracking-widest">
                          {formatTime(notif.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {notifications.length === 0 && (
                  <div className="p-16 text-center">
                    <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center mx-auto mb-4 opacity-20">
                      <Bell className="w-5 h-5" />
                    </div>
                    <p className="text-micro text-muted-foreground opacity-40">Awaiting significant activity...</p>
                  </div>
                )}
              </div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
