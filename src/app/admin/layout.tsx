
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Wallet, Users, ArrowLeft, LogOut, ShieldCheck } from 'lucide-react'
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
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Admin Sidebar - Desktop */}
      <aside className="hidden lg:flex w-72 h-screen sticky top-0 border-r border-border p-8 flex-col bg-card/40 backdrop-blur-3xl">
        <div className="flex items-center gap-3 mb-10 text-emerald-500">
          <ShieldCheck className="w-8 h-8 drop-shadow-[0_0_15px_rgba(16,185,129,0.4)]" />
          <span className="font-bold text-xl tracking-tighter uppercase italic text-foreground">Supabase Admin</span>
        </div>

        <nav className="flex-1 space-y-1.5">
            <NavLink href="/admin/dashboard" icon={<LayoutDashboard />}>Dashboard</NavLink>
            <NavLink href="/admin/wallets" icon={<Wallet />}>Wallets</NavLink>
            <NavLink href="/admin/users" icon={<Users />}>Users</NavLink>
        </nav>

        <div className="pt-8 border-t border-border space-y-4">
            <ThemeToggle />
            <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 text-muted-foreground hover:text-foreground hover:bg-emerald-500/10 rounded-xl transition-all font-medium">
                <ArrowLeft className="w-5 h-5" />
                <span>Exit Admin</span>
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
      <div className="lg:hidden fixed top-0 left-0 right-0 h-[calc(4rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] bg-background/90 backdrop-blur-md border-b border-border flex items-center justify-between px-6 z-50">
          <div className="flex items-center gap-2 text-emerald-500">
            <ShieldCheck className="w-6 h-6" />
            <span className="font-bold tracking-tight text-sm uppercase italic text-foreground">Supabase</span>
          </div>
          <ThemeToggle />
      </div>

      <main className="flex-1 p-6 md:p-10 lg:p-12 mt-16 lg:mt-0 max-w-7xl mx-auto w-full">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border flex items-center justify-around p-3 z-50 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <MobileLink href="/admin/dashboard" icon={<LayoutDashboard />} label="Stats" />
          <MobileLink href="/admin/wallets" icon={<Wallet />} label="Wallets" />
          <MobileLink href="/admin/users" icon={<Users />} label="Users" />
          <MobileLink href="/dashboard" icon={<ArrowLeft />} label="Exit" />
      </nav>
    </div>
  )
}
