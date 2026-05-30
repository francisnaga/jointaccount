import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Home, Activity, MoreHorizontal, Briefcase, Bell, Eye } from 'lucide-react'
import { MobileLink } from '@/components/Navigation'
import { WalletDropdown } from '@/components/WalletDropdown'
import { CookieSync } from '@/components/CookieSync'
import { cookies } from 'next/headers'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return redirect('/login')
  }

  // Fetch user role and email
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, email')
    .eq('id', user.id)
    .single()

  // Auto-heal missing emails (since Supabase triggers often miss this)
  if (profile && !profile.email && user.email) {
     await supabase.from('profiles').update({ email: user.email }).eq('id', user.id)
  }

  const isAdmin = profile?.role === 'admin'

  // Fetch wallets the user has access to
  const { data: wallets, error } = await supabase
    .from('wallets')
    .select(`
      id, name,
      wallet_members!inner(user_id)
    `)
    .eq('wallet_members.user_id', user.id)

  if (error || !wallets || wallets.length === 0) {
    // If Admin, they should create an account first. But for now we just show empty state
    // We'll handle this in the page component
  }

  // Read active wallet ID from cookie, or default to first
  const cookieStore = await cookies()
  const activeWalletCookie = cookieStore.get('active_wallet_id')?.value
  const activeWallet = wallets?.find(w => w.id === activeWalletCookie) || wallets?.[0] || null

  return (
    <div className="min-h-screen bg-background transition-colors duration-300 flex flex-col pb-20">
      <CookieSync activeWalletId={activeWallet?.id} />
      
      {/* Mobile Nav Top Bar (Screen 11 Style) */}
      <div className="fixed top-0 left-0 right-0 h-16 pt-safe bg-background/80 backdrop-blur-md flex items-center justify-between px-4 md:px-6 z-50 border-b border-border">
        <div className="flex-1">
           {activeWallet ? (
              <WalletDropdown wallets={wallets || []} activeWallet={activeWallet} />
           ) : (
              <span className="font-bold text-lg text-foreground">No Account</span>
           )}
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
            {!isAdmin && (
               <div className="flex flex-col items-end mr-2">
                  <span className="text-[10px] font-bold text-primary flex items-center gap-1 tracking-wider uppercase">
                     <Eye className="w-3 h-3" /> ROLE: VIEWER
                  </span>
                  <span className="text-[8px] text-muted-foreground font-medium uppercase tracking-widest mt-0.5">
                     View Only Access
                  </span>
               </div>
            )}
            <button className="w-10 h-10 flex items-center justify-center text-foreground hover:bg-primary/5 rounded-full transition-colors relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
        </div>
      </div>

      <main className="flex-1 p-4 md:p-8 lg:p-12 mt-16 max-w-lg mx-auto w-full relative">
        {children}
      </main>

      {/* Mobile Bottom Navigation (Screen 11 Style) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border flex items-center justify-around p-3 z-50 pb-safe-bottom">
          <MobileLink href="/dashboard" icon={<Home className="w-6 h-6" />} label="Home" />
          <MobileLink href="/dashboard/transactions" icon={<Activity className="w-6 h-6" />} label="Transactions" />
          {isAdmin && <MobileLink href="/dashboard/accounts" icon={<Briefcase className="w-6 h-6" />} label="Joint Accounts" />}
          <MobileLink href="/dashboard/profile" icon={<MoreHorizontal className="w-6 h-6" />} label="Profile" />
      </nav>
    </div>
  )
}
