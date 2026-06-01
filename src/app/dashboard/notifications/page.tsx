import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Bell } from 'lucide-react'
import { cookies } from 'next/headers'
import { PushPermissionBanner } from '@/components/PushPermissionBanner'

export default async function NotificationsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const cookieStore = await cookies()
  const activeWalletId = cookieStore.get('active_wallet_id')?.value

  // Fetch notifications
  // Conditions: global (user_id is null, wallet_id is null)
  // OR specific to user (user_id = user.id)
  // OR specific to active wallet (wallet_id = activeWalletId)
  
  // Since supabase-js `or` syntax can be tricky with nulls and variables, let's build the OR string carefully
  let orQuery = `and(user_id.is.null,wallet_id.is.null),user_id.eq.${user.id}`
  if (activeWalletId) {
    orQuery += `,wallet_id.eq.${activeWalletId}`
  }

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .or(orQuery)
    .order('created_at', { ascending: false })

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground p-4 md:p-6 pb-24 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between mb-8">
         <Link href="/dashboard" className="p-2 -ml-2 rounded-full hover:bg-secondary/20 transition-colors">
            <ArrowLeft className="w-6 h-6 text-foreground" />
         </Link>
         <h1 className="text-lg font-bold">Notifications</h1>
         <button className="text-primary font-bold text-sm">Clear All</button>
      </div>

      <PushPermissionBanner />

      <div className="flex flex-col">
         {!notifications || notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center mt-20 text-muted-foreground">
               <Bell className="w-12 h-12 mb-4 opacity-50" />
               <p>No notifications yet</p>
            </div>
         ) : (
            notifications.map((notif) => {
               const date = new Date(notif.created_at)
               const isRead = notif.read_by?.includes(user.id)
               const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
               const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase()

               return (
                  <div key={notif.id} className={`flex items-start gap-4 py-4 border-b border-border ${!isRead ? 'bg-primary/5' : ''}`}>
                     <div className="w-12 h-12 shrink-0 bg-primary/10 rounded-full flex items-center justify-center text-primary shadow-sm mt-1">
                        <Bell className="w-5 h-5 fill-current" />
                     </div>
                     <div className="flex flex-col">
                        <h3 className="font-bold text-[15px] mb-1 flex items-center gap-2">
                           {notif.title}
                           {!isRead && <span className="w-2 h-2 bg-primary rounded-full inline-block"></span>}
                        </h3>
                        <p className="text-muted-foreground text-[14px] leading-relaxed mb-1.5">
                           {notif.message}
                        </p>
                        <span className="text-xs text-muted-foreground opacity-70 font-medium tracking-wide">
                           {dateStr} • {timeStr}
                        </span>
                     </div>
                  </div>
               )
            })
         )}
      </div>
    </div>
  )
}
