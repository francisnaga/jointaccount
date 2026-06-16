import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Home, Activity, MoreHorizontal, Briefcase, Bell, LayoutDashboard, Wallet, Users, Settings } from 'lucide-react'
import { MobileLink, DesktopNavLink } from '@/components/Navigation'
import { WalletDropdown } from '@/components/WalletDropdown'
import { CookieSync } from '@/components/CookieSync'
import { ThemeToggle } from '@/components/ThemeToggle'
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

  const initials = user.email ? user.email.slice(0, 2).toUpperCase() : 'JB'

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <CookieSync activeWalletId={activeWallet?.id} />

      {/* ── Desktop Sidebar ─────────────────────────────────────── */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col bg-card border-r border-border z-40">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-foreground rounded-lg flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4 text-background" />
            </div>
            <span className="font-bold text-foreground text-base tracking-tight font-heading">Joint Bank</span>
          </div>
        </div>

        {/* Wallet Switcher */}
        <div className="px-4 py-4 border-b border-border shrink-0">
          {activeWallet ? (
            <WalletDropdown wallets={wallets || []} activeWallet={activeWallet} />
          ) : (
            <span className="text-sm text-muted-foreground px-2">No Account</span>
          )}
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <DesktopNavLink href="/dashboard" icon={<LayoutDashboard className="w-4.5 h-4.5" />}>Overview</DesktopNavLink>
          <DesktopNavLink href="/dashboard/transactions" icon={<Activity className="w-4.5 h-4.5" />}>Transactions</DesktopNavLink>
          <DesktopNavLink href="/dashboard/wallets" icon={<Briefcase className="w-4.5 h-4.5" />}>Accounts</DesktopNavLink>
          <DesktopNavLink href="/dashboard/members" icon={<Users className="w-4.5 h-4.5" />}>Members</DesktopNavLink>
          <DesktopNavLink href="/dashboard/notifications" icon={<Bell className="w-4.5 h-4.5" />}>Notifications</DesktopNavLink>
        </nav>

        {/* Bottom: Settings + User */}
        <div className="px-3 pb-4 space-y-1 border-t border-border pt-4 shrink-0">
          <DesktopNavLink href="/dashboard/profile" icon={<Settings className="w-4.5 h-4.5" />}>Settings</DesktopNavLink>
          <div className="flex items-center gap-3 px-3 py-2.5 mt-2 rounded-xl bg-muted/40">
            <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{user.email}</p>
              <p className="text-[10px] text-muted-foreground capitalize">{isAdmin ? 'Administrator' : 'Member'}</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* ── Desktop Top Header (right of sidebar) ────────────────── */}
      <div className="hidden md:flex fixed top-0 left-64 right-0 h-16 bg-background/95 backdrop-blur-md border-b border-border items-center justify-between px-8 z-30">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Dashboard</span>
        </div>
        <Link
          href="/dashboard/notifications"
          className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </Link>
      </div>

      {/* ── Mobile Top Bar ────────────────────────────────────────── */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 pt-safe bg-background/80 backdrop-blur-md flex items-center justify-between px-4 z-50 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-foreground rounded-lg flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4 text-background" />
          </div>
          {activeWallet ? (
            <WalletDropdown wallets={wallets || []} activeWallet={activeWallet} />
          ) : (
            <span className="font-bold text-lg text-foreground">No Account</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/notifications" className="w-9 h-9 flex items-center justify-center text-foreground hover:bg-primary/5 rounded-full transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </Link>
        </div>
      </div>

      {/* ── Main Content ─────────────────────────────────────────── */}
      <main className="
        /* Mobile: full width, bottom nav padding */
        pt-16 pb-24 px-4
        /* Desktop: offset sidebar + top header */
        md:ml-64 md:pt-24 md:pb-10 md:px-8 lg:px-12
        min-h-screen
      ">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>

      {/* ── Mobile Bottom Nav ─────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border flex items-center justify-around p-3 z-50 pb-safe-bottom">
        <MobileLink href="/dashboard" icon={<Home className="w-6 h-6" />} label="Home" />
        <MobileLink href="/dashboard/transactions" icon={<Activity className="w-6 h-6" />} label="Activity" />
        <MobileLink href="/dashboard/wallets" icon={<Briefcase className="w-6 h-6" />} label="Accounts" />
        <MobileLink href="/dashboard/profile" icon={<MoreHorizontal className="w-6 h-6" />} label="More" />
      </nav>
    </div>
  )
}
