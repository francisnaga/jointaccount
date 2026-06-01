import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Landmark, Users, ArrowLeft, LogOut, ShieldCheck, CreditCard, Bell } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeToggle'
import { NavLink, MobileLink } from '@/components/Navigation'
import { signOutAction } from '../dashboard/settings/actions'

export default async function AdminLayout({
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

  // Strict Role Check
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return redirect('/dashboard')
  }

  // signOut removed - now using shared signOutAction

  return (
    <div className="min-h-screen bg-background transition-colors duration-300 flex">
      {/* Admin Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 lg:w-72 h-screen sticky top-0 border-r border-border p-6 lg:p-8 flex-col bg-card/40 backdrop-blur-3xl shrink-0 z-40">
        <div className="flex items-center gap-3 mb-10 text-primary">
          <ShieldCheck className="w-8 h-8" />
          <span className="font-bold text-xl tracking-widest uppercase text-foreground">Reserve Admin</span>
        </div>

        <nav className="flex-1 space-y-1.5">
            <NavLink href="/admin/dashboard" icon={<LayoutDashboard />}>Dashboard</NavLink>
            <NavLink href="/admin/wallets" icon={<CreditCard />}>Accounts</NavLink>
            <NavLink href="/admin/users" icon={<Users />}>Clients</NavLink>
            <NavLink href="/admin/notifications" icon={<Bell />}>Notifications</NavLink>
        </nav>

        <div className="pt-8 border-t border-border space-y-4">
            <ThemeToggle />
            <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 text-muted-foreground hover:text-foreground hover:bg-primary/10 rounded-xl transition-all font-medium">
                <ArrowLeft className="w-5 h-5" />
                <span>Client Portal</span>
            </Link>
             <form action={signOutAction}>
                <button className="flex items-center gap-3 px-4 py-3 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all w-full font-medium">
                    <LogOut className="w-5 h-5" />
                    <span>Sign Out</span>
                </button>
            </form>
        </div>
      </aside>

      {/* Mobile Nav Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-[calc(4rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] bg-background/90 backdrop-blur-md border-b border-border flex items-center justify-between px-6 z-50">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="w-6 h-6" />
            <span className="font-bold tracking-widest text-sm uppercase text-foreground">Reserve</span>
          </div>
          <ThemeToggle />
      </div>

      <main className="flex-1 p-6 md:p-10 lg:p-12 mt-16 md:mt-0 max-w-7xl mx-auto w-full relative overflow-y-auto">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border flex items-center justify-around p-3 z-50 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <MobileLink href="/admin/dashboard" icon={<LayoutDashboard />} label="Stats" />
          <MobileLink href="/admin/wallets" icon={<CreditCard />} label="Accounts" />
          <MobileLink href="/admin/users" icon={<Users />} label="Clients" />
          <MobileLink href="/admin/notifications" icon={<Bell />} label="Alerts" />
          <MobileLink href="/dashboard" icon={<ArrowLeft />} label="Portal" />
      </nav>
    </div>
  )
}
