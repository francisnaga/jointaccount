
import { createClient } from '@/utils/supabase/server'
import { User, Bell, Shield, Palette, Sparkles, LogOut, ExternalLink } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeToggle'
import Link from 'next/link'
import { updateProfile, signOutAction } from './actions'
import { SubmitButton } from '@/components/SubmitButton'

export default async function SettingsPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20 px-4 md:px-0">
      <div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase italic px-1">Settings</h1>
        <p className="text-emerald-500/60 mt-2 font-black uppercase tracking-[0.3em] text-[10px] px-1">System & Identity Configuration</p>
      </div>

      <div className="grid gap-8">
        {/* Profile Card */}
        <section className="bg-card border border-border rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-all">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[40px] rounded-full -mr-10 -mt-10" />
            <div className="flex items-center gap-6 mb-12">
                <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-center justify-center text-emerald-500 shadow-inner">
                    <User className="w-8 h-8" />
                </div>
                <div>
                    <h2 className="text-2xl font-black tracking-tight text-foreground uppercase italic">Profile identity</h2>
                    <p className="text-[10px] text-emerald-500/40 font-black uppercase tracking-[0.2em] mt-1">Authorized Node Information</p>
                </div>
            </div>
            
            <form action={updateProfile} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="group/field">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 mb-2 block group-focus-within/field:text-emerald-500 transition-colors">Full Name</label>
                        <input 
                            name="full_name"
                            type="text" 
                            defaultValue={profile?.full_name || ''}
                            placeholder="Authorized Identity" 
                            className="w-full bg-secondary border border-border rounded-2xl px-5 py-4 text-sm font-bold text-foreground focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all placeholder:text-muted-foreground/30" 
                        />
                    </div>
                    <div className="group/field">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 mb-2 block group-focus-within/field:text-emerald-500 transition-colors">Username</label>
                        <input 
                            name="username"
                            type="text" 
                            defaultValue={profile?.username || ''}
                            placeholder="@handle" 
                            className="w-full bg-secondary border border-border rounded-2xl px-5 py-4 text-sm font-bold text-foreground focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all placeholder:text-muted-foreground/30" 
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Verified Email</label>
                    <div className="relative group/email">
                        <input 
                            type="email" 
                            disabled 
                            value={user.email} 
                            className="w-full bg-background border border-border rounded-2xl px-5 py-4 text-sm text-muted-foreground font-bold cursor-not-allowed opacity-50" 
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[8px] font-black uppercase text-emerald-500 tracking-widest">
                            Authenticated
                        </div>
                    </div>
                </div>

                <SubmitButton 
                    loadingText="Updating registry..."
                    className="bg-emerald-500 hover:bg-emerald-400 text-white px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 shadow-emerald-510/20"
                >
                    Update Registry
                </SubmitButton>
            </form>
        </section>

        {/* Customization Grid */}
        <div className="grid md:grid-cols-2 gap-8">
            {/* Appearance */}
            <section className="bg-card border border-border rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-[30px] rounded-full -mr-8 -mt-8" />
                <div className="flex items-center gap-4 mb-8 relative z-10">
                    <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center text-blue-500">
                        <Palette className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-black uppercase italic text-foreground tracking-tight">Visual Style</h2>
                </div>
                
                <div className="space-y-6 relative z-10">
                    <div>
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-3 block">Application Theme</label>
                        <ThemeToggle />
                    </div>
                    <div className="pt-4 border-t border-border">
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-40 leading-relaxed">System preference is automatically mirrored across all your devices.</p>
                    </div>
                </div>
            </section>

            {/* Support/Dev Note */}
            <section className="bg-secondary/50 border border-border rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group hover:border-emerald-500/20 transition-all">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-[30px] rounded-full -mr-8 -mt-8" />
                <div className="flex items-center gap-4 mb-4 text-emerald-500 relative z-10">
                    <Sparkles className="w-6 h-6" />
                    <h2 className="text-xl font-black tracking-tight text-foreground uppercase italic underline decoration-emerald-500/30 decoration-4 underline-offset-8">Support</h2>
                </div>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest leading-relaxed mb-8 relative z-10 opacity-60">
                    Facing status delays? Ensure your network layer is optimized. Check historical transaction receipts in your shared wallets for forensic verification.
                </p>
                <Link href="#" className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-5 py-4 rounded-xl border border-emerald-500/20 hover:bg-emerald-500/20 transition-all group-hover:scale-[1.02] active:scale-95">
                    Open Documentation
                    <ExternalLink className="w-4 h-4" />
                </Link>
            </section>
        </div>

        {/* Mobile-Only Session & Preferences */}
        <div className="md:hidden space-y-8">
            <section className="bg-card border border-border rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-[30px] rounded-full -mr-8 -mt-8" />
                <div className="flex items-center gap-4 mb-8 relative z-10">
                    <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-500">
                        <Sparkles className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-black uppercase italic text-foreground tracking-tight">Preferences</h2>
                </div>
                
                <div className="space-y-6 relative z-10">
                    <div className="flex items-center justify-between p-4 bg-secondary rounded-2xl border border-border">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">App Theme</span>
                        <ThemeToggle />
                    </div>

                    <form action={signOutAction}>
                        <SubmitButton 
                            loadingText="Deauthorizing..."
                            className="w-full bg-secondary hover:bg-red-500/10 text-muted-foreground hover:text-red-500 px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-border transition-all flex items-center justify-center gap-3"
                        >
                            <LogOut className="w-4 h-4" />
                            Sign Out from Terminal
                        </SubmitButton>
                    </form>
                </div>
            </section>
        </div>
      </div>
    </div>
  )
}
