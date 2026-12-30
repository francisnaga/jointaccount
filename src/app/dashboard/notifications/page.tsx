import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Bell } from '@/components/icons'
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
    <div className="flex flex-col pb-12 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
         <Link href="/dashboard" aria-label="Back to accounts" className="w-10 h-10 flex items-center justify-center -ml-2 rounded-md hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground" />
         </Link>
         <h1 className="text-lg font-semibold">Alerts</h1>
         <div className="w-10" />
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
                     <div className="w-12 h-12 shrink-0 bg-primary/10 rounded-full flex items-center justify-center text-primary  mt-1">
                        <Bell className="w-5 h-5 fill-current" />
                     </div>
                     <div className="flex flex-col">
                        <h3 className="font-semibold text-[15px] mb-1 flex items-center gap-2">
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
