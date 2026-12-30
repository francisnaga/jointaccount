'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { ChevronRight, Settings, Bell, Moon, Sun, MessageCircle, LogOut } from '@/components/icons'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { signOutAction } from '../settings/actions'
import { SubmitButton } from '@/components/SubmitButton'

export default function ProfilePage() {
  const supabase = createClient()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted')
    }
    async function checkRole() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        if (data?.role === 'admin') setIsAdmin(true)
      }
    }
    checkRole()
  }, [])

  const toggleNotifications = async () => {
    if (!('Notification' in window)) {
      alert("This browser does not support notifications.")
      return
    }
    
    if (!notificationsEnabled) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        setNotificationsEnabled(true)
        new Notification("Notifications Enabled!", {
          body: "You'll now receive alerts for new transactions."
        })
      } else {
        alert("Please allow notifications in your browser settings.")
      }
    } else {
      setNotificationsEnabled(false)
      alert("Notifications muted. You can also disable them in your browser settings.")
    }
  }

  const supportUrl = process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM_URL || 'https://t.me/betaratatr'

  return (
    <div className="flex flex-col space-y-6 pb-20 max-w-xl">
       <div>
         <h1 className="font-semibold text-foreground text-2xl tracking-tight font-heading">Settings</h1>
         <p className="text-sm text-muted-foreground mt-1">Manage your account preferences</p>
       </div>

       {isAdmin && (
         <Link href="/admin/dashboard" className="w-full flex items-center justify-between p-4 bg-primary/10 border border-primary/20 rounded-lg group hover:bg-primary/20 transition-colors">
            <div className="flex flex-col">
               <span className="font-semibold text-sm text-primary  ">Admin Portal</span>
               <span className="text-xs text-muted-foreground mt-1">Manage users, accounts, and send announcements</span>
            </div>
            <ChevronRight className="w-5 h-5 text-primary" />
         </Link>
       )}

       <div className="space-y-4">
          
          <div className="p-4 bg-card border border-border rounded-lg">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                   <Bell className="w-5 h-5 text-primary" />
                   <span className="font-semibold text-sm text-foreground">Notifications</span>
                </div>
                
                <div 
                  onClick={toggleNotifications}
                  className={`w-14 h-8 rounded-full p-1 cursor-pointer transition-colors  flex items-center ${notificationsEnabled ? 'bg-primary' : 'bg-muted'}`}
                >
                  <div className={`w-6 h-6 bg-white rounded-full  transform transition-transform ${notificationsEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
                
             </div>
             <p className="text-xs text-muted-foreground mt-2 ml-9">Receive alerts for new transactions and account changes.</p>
          </div>

          <button
            type="button"
            className="w-full p-4 bg-card border border-border rounded-lg flex items-center justify-between text-left hover:bg-muted/60 transition-colors"
            onClick={() => mounted && setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
             <div className="flex items-center gap-4">
                {mounted && theme === 'dark' ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-primary" />}
                <span className="font-semibold text-sm text-foreground">Theme</span>
             </div>
             <span className="text-xs font-semibold text-muted-foreground bg-muted px-3 py-1 rounded-md">
                {mounted ? (theme === 'dark' ? 'Dark' : 'Light') : '…'}
             </span>
          </button>

          <Link href="/dashboard/settings/password" className="w-full flex items-center justify-between p-4 bg-card border border-border rounded-lg group hover:border-primary/50 transition-colors">
             <div className="flex items-center gap-4">
                <Settings className="w-5 h-5 text-primary" />
                <span className="font-semibold text-sm text-foreground">Change Password</span>
             </div>
             <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </Link>

          <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-between p-4 bg-card border border-border rounded-lg group hover:border-primary/50 transition-colors">
             <div className="flex items-center gap-4">
                <MessageCircle className="w-5 h-5 text-primary" />
                <span className="font-semibold text-sm text-foreground">Contact Support</span>
             </div>
             <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </a>
       </div>

       <form action={signOutAction} className="mt-8">
          <SubmitButton
            loadingText="Signing out…"
            className="w-full justify-between p-4 bg-destructive/5 border border-destructive/20 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
          >
             <span className="flex items-center gap-4">
                <LogOut className="w-5 h-5 text-destructive" />
                <span className="font-semibold text-sm text-destructive">Sign out</span>
             </span>
          </SubmitButton>
       </form>
    </div>
  )
}
