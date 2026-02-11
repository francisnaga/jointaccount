
'use client'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, ShieldCheck, Landmark, Shield, ChevronRight } from 'lucide-react'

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
      const msg = err.message?.toLowerCase() || ''
      if (msg.includes('already registered') || msg.includes('user already exists') || err.code === 'user_already_exists') {
          setError('This email is already registered. Access restricted to sign-in.')
          setIsSignUp(false) // Force switch to sign in mode
      } else {
          setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground relative overflow-hidden p-6 transition-colors duration-500">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/[0.05] rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/[0.03] rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-12">
          <div className="relative w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center text-primary mb-6 shadow-sm">
            <Landmark className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground uppercase tracking-widest">
            Reserve
          </h1>
          <p className="text-muted-foreground mt-2 font-medium uppercase tracking-[0.4em] text-[10px]">Private Banking Portal</p>
        </div>

        {/* Form Card */}
        <div className="bg-card border border-border p-8 md:p-10 rounded-3xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full -mr-10 -mt-10" />
          <form onSubmit={handleAuth} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-5 py-4 bg-secondary border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/20 text-base md:text-sm font-medium text-foreground"
                  placeholder="name@institution.com"
                  suppressHydrationWarning
                />
              </div>
              
              <div className="space-y-2 text-left">
                <div className="flex justify-between items-center ml-1">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Access Key</label>
                    <button type="button" className="text-[10px] font-bold text-primary hover:underline transition-all uppercase tracking-widest" suppressHydrationWarning>Reset Access</button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-5 py-4 bg-secondary border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/20 text-base md:text-sm font-medium text-foreground"
                  placeholder="••••••••"
                  suppressHydrationWarning
                />
              </div>
            </div>

            {isSignUp && (
               <div className="flex items-start gap-3 p-4 bg-primary/5 border border-primary/10 rounded-2xl">
                  <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest leading-relaxed">
                    New accounts require verification by a systems administrator.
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
              className="w-full py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group text-[10px] uppercase tracking-[0.2em]"
              suppressHydrationWarning
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                    <span>{isSignUp ? 'Request Account' : 'Secure Login'}</span>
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
              className="text-muted-foreground hover:text-primary text-[10px] font-bold uppercase tracking-[0.2em] transition-colors"
              suppressHydrationWarning
            >
              {isSignUp
                ? 'Already a client? Sign In'
                : "New client? Request access"}
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <p className="text-center mt-10 text-[9px] text-muted-foreground font-medium uppercase tracking-[0.4em] opacity-40">
            Professional • Secure • Transparent
        </p>
      </div>
    </div>
  )
}
