'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ChevronLeft, Loader2, KeyRound, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function ChangePasswordPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match")
      setLoading(false)
      return
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters")
      setLoading(false)
      return
    }

    try {
      const { error: updateError } = await supabase.auth.updateUser({
         password: newPassword
      })

      if (updateError) throw updateError
      
      setSuccess(true)
      setNewPassword('')
      setConfirmPassword('')
      
      // Auto-redirect after 2 seconds
      setTimeout(() => {
         router.push('/dashboard/profile')
      }, 2000)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-right-4 pb-20">
       <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard/profile" className="w-10 h-10 flex items-center justify-center bg-card border border-border rounded-xl text-foreground hover:bg-foreground/5 transition-colors">
             <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
             <h1 className="font-bold text-foreground text-lg">Change Password</h1>
             <p className="text-xs text-muted-foreground">Update your account security</p>
          </div>
       </div>

       {error && <div className="p-4 mb-6 bg-destructive/10 text-destructive rounded-2xl text-sm font-bold">{error}</div>}
       
       {success ? (
          <div className="flex flex-col items-center justify-center p-8 bg-card border border-border rounded-3xl text-center">
             <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center text-success mb-4">
                <CheckCircle className="w-8 h-8" />
             </div>
             <h2 className="font-bold text-lg mb-1">Password Updated</h2>
             <p className="text-sm text-muted-foreground">Your password has been successfully changed.</p>
          </div>
       ) : (
          <form onSubmit={handleChangePassword} className="space-y-5">
             <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">New Password</label>
                <div className="relative">
                   <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                   <input suppressHydrationWarning 
                     type="password" 
                     required
                     value={newPassword}
                     onChange={e => setNewPassword(e.target.value)}
                     className="w-full bg-card border border-border py-4 pl-12 pr-4 rounded-2xl text-foreground font-bold focus:outline-none focus:border-primary transition-colors" 
                     placeholder="Enter new password"
                   />
                </div>
             </div>

             <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Confirm New Password</label>
                <div className="relative">
                   <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                   <input suppressHydrationWarning 
                     type="password" 
                     required
                     value={confirmPassword}
                     onChange={e => setConfirmPassword(e.target.value)}
                     className="w-full bg-card border border-border py-4 pl-12 pr-4 rounded-2xl text-foreground font-bold focus:outline-none focus:border-primary transition-colors" 
                     placeholder="Confirm new password"
                   />
                </div>
             </div>

             <div className="pt-4">
                <button suppressHydrationWarning type="submit" disabled={loading || !newPassword || !confirmPassword} className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-center shadow-lg hover:shadow-xl transition-all flex justify-center items-center gap-2">
                   {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Password'}
                </button>
             </div>
          </form>
       )}
    </div>
  )
}
