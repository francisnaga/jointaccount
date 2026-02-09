
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Wallet, Settings, LogOut, Menu, X, ShieldCheck } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeToggle'
import { NavLink, MobileLink } from '@/components/Navigation'
import { signOutAction } from './settings/actions'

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

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin'

  // signOut removed - now using shared signOutAction

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-72 h-screen sticky top-0 border-r border-border p-8 flex-col bg-card/40 backdrop-blur-3xl">
        <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Wallet className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-2xl tracking-tight text-foreground uppercase italic">Supabase</span>
        </div>

        <nav className="flex-1 space-y-1.5">
            <NavLink href="/dashboard" icon={<LayoutDashboard />}>Overview</NavLink>
            <NavLink href="/dashboard/wallets" icon={<Wallet />}>My Wallets</NavLink>
            <NavLink href="/dashboard/settings" icon={<Settings />}>Settings</NavLink>
        </nav>

        <div className="pt-8 border-t border-border space-y-4">
             <ThemeToggle />
             {isAdmin && (
                <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all font-semibold">
                    <span className="[&>svg]:w-5 [&>svg]:h-5 text-emerald-500"><Wallet /></span>
                    <span>Admin Mode</span>
                </Link>
             )}
             <form action={signOutAction}>
                <button className="flex items-center gap-3 px-4 py-3 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all w-full font-medium text-left">
                    <LogOut className="w-5 h-5" />
                    <span>Sign Out</span>
                </button>
            </form>
        </div>
      </aside>

      {/* Mobile Nav Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-[calc(4rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-6 z-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                <Wallet className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-foreground uppercase italic">Supabase</span>
          </div>
          <ThemeToggle />
      </div>

      <main className="flex-1 p-4 md:p-8 mt-16 md:mt-0 max-w-7xl mx-auto w-full">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border flex items-center justify-around p-3 z-50 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <MobileLink href="/dashboard" icon={<LayoutDashboard />} label="Home" />
          <MobileLink href="/dashboard/wallets" icon={<Wallet />} label="Wallets" />
          {isAdmin && <MobileLink href="/admin/dashboard" icon={<ShieldCheck />} label="Admin" />}
          <MobileLink href="/dashboard/settings" icon={<Settings />} label="Settings" />
      </nav>
    </div>
  )
}
