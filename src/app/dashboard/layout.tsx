import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Home, ReceiptText, Landmark, User, Bell } from '@/components/icons'
import { MobileLink, DesktopNavLink } from '@/components/Navigation'
import { WalletDropdown } from '@/components/WalletDropdown'
import { CookieSync } from '@/components/CookieSync'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Logo } from '@/components/Logo'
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

  // Auto-heal missing emails
  if (profile && !profile.email && user.email) {
    await supabase.from('profiles').update({ email: user.email }).eq('id', user.id)
  }


  const isAdmin = profile?.role === 'admin'

  // Fetch wallets
  const { data: wallets } = await supabase
    .from('wallets')
    .select(`id, name, wallet_members!inner(user_id)`)
    .eq('wallet_members.user_id', user.id)

  // Read active wallet ID from cookie
  const cookieStore = await cookies()
  const activeWalletCookie = cookieStore.get('active_wallet_id')?.value
  const activeWallet = wallets?.find(w => w.id === activeWalletCookie) || wallets?.[0] || null


  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <CookieSync activeWalletId={activeWallet?.id} />

      <header className="bg-[#0A2F5C] dark:bg-[#1C1C1E] text-white pt-[env(safe-area-inset-top)] print:hidden">
        <div className="max-w-5xl mx-auto h-16 px-4 flex items-center justify-between gap-3">
          <Link href="/dashboard" className="shrink-0">
            <Logo size={22} textClassName="text-xl font-semibold tracking-tight text-white" />
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden md:inline text-sm text-white/80 truncate">{user.email}</span>
            <ThemeToggle variant="header" />
            <Link href="/dashboard/notifications" aria-label="Alerts" className="w-10 h-10 flex items-center justify-center rounded-md text-white/90 hover:text-white hover:bg-white/10 transition-colors shrink-0"><Bell className="w-5 h-5" /></Link>
          </div>
        </div>
        <nav className="hidden md:flex max-w-5xl mx-auto px-4 gap-7 overflow-x-auto">
            <DesktopNavLink href="/dashboard">Accounts</DesktopNavLink>
            <DesktopNavLink href="/dashboard/transactions">Activity</DesktopNavLink>
            {isAdmin && <DesktopNavLink href="/dashboard/wallets">All accounts</DesktopNavLink>}
            {isAdmin && <DesktopNavLink href="/dashboard/members">Members</DesktopNavLink>}
            <DesktopNavLink href="/dashboard/notifications">Alerts</DesktopNavLink>
            <DesktopNavLink href="/dashboard/profile">Profile & settings</DesktopNavLink>
        </nav>
      </header>

      <div className="bg-card border-b border-border print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-2">
          <div className="max-w-xs">
            {activeWallet ? <WalletDropdown wallets={wallets || []} activeWallet={activeWallet} /> : <span className="text-sm text-muted-foreground">No account</span>}
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 pt-6 pb-28 md:pb-12">{children}</main>

      {/* ── Mobile Bottom Nav ─────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border flex items-center justify-around p-3 z-50 pb-safe-bottom print:hidden">
        <MobileLink href="/dashboard" icon={<Home className="w-6 h-6" />} label="Home" />
        <MobileLink href="/dashboard/transactions" icon={<ReceiptText className="w-6 h-6" />} label="Activity" />
        {isAdmin && <MobileLink href="/dashboard/wallets" icon={<Landmark className="w-6 h-6" />} label="Accounts" />}
        <MobileLink href="/dashboard/profile" icon={<User className="w-6 h-6" />} label="Profile" />
      </nav>
    </div>
  )
}
