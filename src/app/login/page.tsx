
'use client'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, ShieldCheck, Wallet, Sparkles, ChevronRight } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSignUp, setIsSignUp] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${location.origin}/auth/callback`,
          },
        })
        if (error) throw error
        setError('Check your email for the confirmation link.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        router.refresh()
        router.push('/dashboard')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground relative overflow-hidden p-6 transition-colors duration-500">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/[0.07] rounded-full blur-[140px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/[0.03] rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative group">
            <div className="absolute -inset-1 bg-emerald-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center shadow-xl mb-4 transform hover:scale-105 transition-all duration-300">
              <Wallet className="w-8 h-8 text-emerald-500" />
            </div>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-foreground glow-emerald italic uppercase">
            Supabase
          </h1>
          <p className="text-emerald-500/60 mt-2 font-black uppercase tracking-[0.3em] text-[10px]">Financial Intelligence</p>
        </div>

        {/* Form Card */}
        <div className="bg-card/80 backdrop-blur-3xl border border-border p-8 md:p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[40px] rounded-full -mr-10 -mt-10" />
          <form onSubmit={handleAuth} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Identity</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-5 py-4 bg-secondary border border-border rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all placeholder:text-muted-foreground/20 text-sm font-bold text-foreground"
                  placeholder="name@email.com"
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Security</label>
                    <button type="button" className="text-[10px] font-black text-emerald-500 hover:text-emerald-400 transition-colors uppercase tracking-widest">Forgot?</button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-5 py-4 bg-secondary border border-border rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all placeholder:text-muted-foreground/20 text-sm font-bold text-foreground"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {isSignUp && (
               <div className="flex items-start gap-3 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                  <Sparkles className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest leading-relaxed opacity-80">
                    Join the ecosystem with viewer-only privileges until authorized.
                  </p>
               </div>
            )}

            {error && (
               <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl text-red-500 text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                  <ShieldCheck className="w-4 h-4" />
                  {error}
               </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4.5 bg-emerald-500 hover:bg-emerald-400 text-white font-black rounded-2xl shadow-xl shadow-emerald-500/20 transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group text-[10px] uppercase tracking-[0.2em]"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                    <span>{isSignUp ? 'Initialize Profile' : 'Access Registry'}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <button
              onClick={() => {
                  setIsSignUp(!isSignUp)
                  setError(null)
              }}
              className="text-muted-foreground hover:text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] transition-colors"
            >
              {isSignUp
                ? 'Authorized Entity? Authenticate'
                : "New Identity? Initialize"}
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <p className="text-center mt-10 text-[9px] text-muted-foreground font-black uppercase tracking-[0.3em] opacity-30">
            Secure • Isolated • Collective
        </p>
      </div>
    </div>
  )
}
