'use client'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, Eye, EyeOff } from '@/components/icons'
import { LogoMark } from '@/components/Logo'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.refresh()
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground relative overflow-hidden p-6 transition-colors duration-500">
      <div className="relative z-10 w-full max-w-[400px]">
        
        <div className="mb-6">
          <div className="inline-flex items-center gap-2.5 mb-4">
            <span className="w-10 h-10 rounded-lg bg-[#0A2F5C] dark:bg-[#1C1C1E] border border-transparent dark:border-border inline-flex items-center justify-center shrink-0">
              <LogoMark size={18} color="#FFFFFF" accent="#5AA2E6" />
            </span>
            <span className="text-2xl font-semibold text-foreground tracking-tight">Joint Bank</span>
          </div>
          <h1>Sign in</h1>
        </div>

        {/* Form */}
        <div className="w-full bg-card border border-border rounded-lg p-6">
          <form onSubmit={handleAuth} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="text-sm font-medium text-foreground ml-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/40 text-base md:text-sm font-medium text-foreground"
                  placeholder=""
                  suppressHydrationWarning
                />
              </div>
              
              <div className="space-y-1.5 text-left relative">
                <label className="text-sm font-medium text-foreground ml-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/40 text-base md:text-sm font-medium text-foreground pr-12"
                    placeholder="••••••••"
                    suppressHydrationWarning
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 min-h-0 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            {error && (
               <div role="alert" className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm font-medium flex items-center gap-2">
                  {error}
               </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              suppressHydrationWarning
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span>Sign in</span>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  )
}
