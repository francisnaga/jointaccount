
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Landmark, Settings, LogOut, ShieldCheck, CreditCard, User } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeToggle'
import { NavLink, MobileLink } from '@/components/Navigation'
import { signOutAction } from './settings/actions'
import { NotificationCenter } from '@/components/NotificationCenter'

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
    <div className="min-h-screen bg-background transition-colors duration-300 flex">
      {/* Sidebar - Desktop & Tablet */}
      <aside className="hidden md:flex w-64 lg:w-72 h-screen sticky top-0 border-r border-border p-6 lg:p-8 flex-col bg-card/40 backdrop-blur-3xl shrink-0 z-40">
         <div className="flex items-center gap-3 mb-10 px-2 group">
            <div className="w-10 h-10 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <Landmark className="w-5 h-5 text-primary" />
            </div>
            <span className="font-bold text-xl tracking-widest text-foreground uppercase group-hover:text-primary transition-colors">Reserve</span>
        </div>

        <nav className="flex-1 space-y-1.5">
            <NavLink href="/dashboard" icon={<LayoutDashboard />}>Overview</NavLink>
            <NavLink href="/dashboard/wallets" icon={<CreditCard />}>Accounts</NavLink>
            <NavLink href="/dashboard/settings" icon={<Settings />}>Settings</NavLink>
        </nav>

        <div className="pt-8 border-t border-border space-y-4">
             <div className="px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <NotificationCenter align="left" side="top" />
                    <ThemeToggle />
                </div>
             </div>
             {isAdmin && (
                <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-primary hover:bg-primary/10 rounded-xl transition-all font-semibold">
                    <span className="[&>svg]:w-5 [&>svg]:h-5"><ShieldCheck /></span>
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
      <div className="md:hidden fixed top-0 left-0 right-0 h-[calc(4.5rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-6 z-50">
          <div className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center shadow-sm">
                <Landmark className="w-5 h-5 text-primary" />
            </div>
            <span className="font-bold text-lg text-foreground uppercase tracking-widest leading-none">Reserve</span>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
              <NotificationCenter />
              <Link href="/dashboard/settings" className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 rounded-xl hover:bg-primary/5">
                  <User className="w-4.5 h-4.5" />
              </Link>
          </div>
      </div>

      <main className="flex-1 p-4 md:p-8 lg:p-12 mt-20 md:mt-0 max-w-7xl mx-auto w-full relative">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border flex items-center justify-around p-3 z-50 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <MobileLink href="/dashboard" icon={<LayoutDashboard />} label="Home" />
          <MobileLink href="/dashboard/wallets" icon={<CreditCard />} label="Accounts" />
          {isAdmin && <MobileLink href="/admin/dashboard" icon={<ShieldCheck />} label="Admin" />}
          <MobileLink href="/dashboard/settings" icon={<Settings />} label="Settings" />
      </nav>
    </div>
  )
}
