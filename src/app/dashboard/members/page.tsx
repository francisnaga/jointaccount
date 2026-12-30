'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ChevronLeft, Loader2, UserPlus, Users, ShieldCheck, ShieldPlus, Mail, KeyRound, Trash2 } from '@/components/icons'
import Link from 'next/link'
import { getCookie } from 'cookies-next'
import { inviteUserToWallet, resetUserPassword, promoteToAdmin } from '@/app/actions'

export default function MembersPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  const [email, setEmail] = useState('')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [members, setMembers] = useState<any[]>([])
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    async function loadMembers() {
      try {
        const activeWalletId = getCookie('active_wallet_id')
        if (!activeWalletId) throw new Error("No active account selected.")

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error("Not authenticated")
        setUserEmail(user.email || null)

        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        const admin = profile?.role === 'admin'
        setIsAdmin(admin)

        if (!admin) return

        // Fetch wallet members
        const { data: memberData, error: memberError } = await supabase
          .from('wallet_members')
          .select(`
             wallet_id,
             user_id,
             profiles ( email, full_name, username, role )
          `)
          .eq('wallet_id', activeWalletId)

        if (memberError) throw memberError
        setMembers(memberData || [])

      } catch (err: any) {
        setError(err.message)
      } finally {
        setFetching(false)
      }
    }
    loadMembers()
  }, [])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)
    
    try {
      const activeWalletId = getCookie('active_wallet_id')
      if (!activeWalletId) throw new Error("No active account selected.")

      const result = await inviteUserToWallet(email, activeWalletId as string)
      if (result.isNewUser) {
        setSuccess(`Invited! Temp password for ${email}: ${result.tempPassword}`)
      } else {
        setSuccess(`User ${email} was added to the account.`)
      }
      setEmail('')
      
      // Reload members
      const { data: memberData } = await supabase.from('wallet_members').select('wallet_id, user_id, profiles(email, full_name, username, role)').eq('wallet_id', activeWalletId)
      if (memberData) setMembers(memberData)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (userId: string, email: string) => {
     if (!confirm(`Are you sure you want to reset the password for ${email}?`)) return
     setLoading(true)
     setError(null)
     setSuccess(null)
     try {
       const newPass = await resetUserPassword(userId)
       setSuccess(`Password reset! New temp password for ${email}: ${newPass}`)
     } catch (e: any) {
       setError(e.message)
     } finally {
       setLoading(false)
     }
  }

  const handlePromoteToAdmin = async (userId: string, email: string) => {
     if (!confirm(`Are you sure you want to promote ${email} to Admin? They will have full access.`)) return
     setLoading(true)
     setError(null)
     setSuccess(null)
     try {
       await promoteToAdmin(userId)
       setSuccess(`Successfully promoted ${email} to Admin!`)
       
       const activeWalletId = getCookie('active_wallet_id')
       const { data: memberData } = await supabase.from('wallet_members').select('wallet_id, user_id, profiles(email, full_name, username, role)').eq('wallet_id', activeWalletId)
       if (memberData) setMembers(memberData)
     } catch (e: any) {
       setError(e.message)
     } finally {
       setLoading(false)
     }
  }

  const handleRemoveMember = async (userId: string) => {
     if (!confirm("Are you sure you want to remove this member?")) return
     try {
       const activeWalletId = getCookie('active_wallet_id')
       await supabase.from('wallet_members').delete().match({ wallet_id: activeWalletId, user_id: userId })
       setMembers(members.filter(m => m.user_id !== userId))
     } catch (e: any) {
       setError(e.message)
     }
  }

  return (
    <div className="flex flex-col    pb-20">
       <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard" aria-label="Back to accounts" className="w-10 h-10 flex items-center justify-center bg-card border border-border rounded-lg text-foreground hover:bg-muted transition-colors shrink-0">
             <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
             <h1 className="font-semibold text-foreground text-lg">{isAdmin ? 'Account Members' : 'Account Email'}</h1>
             <p className="text-xs text-muted-foreground">{isAdmin ? 'Manage people with access' : 'Your signed-in email address'}</p>
          </div>
       </div>

       {error && <div className="p-4 mb-4 bg-destructive/10 text-destructive rounded-lg text-sm font-semibold">{error}</div>}
       {success && (
          <div className="p-4 mb-4 bg-success/10 text-success rounded-lg text-sm font-semibold flex flex-col gap-1">
             <span>{success}</span>
             {success.includes('Temp password') && <span className="text-xs font-normal">Please copy and send this password to the user. They can change it in their Profile Settings later.</span>}
          </div>
       )}

       {isAdmin && (
           <div className="bg-card border border-border p-5 rounded-lg mb-8">
               <h2 className="text-sm font-semibold flex items-center gap-2 mb-4">
                  <UserPlus className="w-4 h-4 text-primary" /> Invite New Member
               </h2>
               <form onSubmit={handleInvite} className="space-y-4">
                  <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full bg-background border border-border py-3 pl-12 pr-4 rounded-lg text-foreground text-sm font-medium focus:outline-none focus:border-primary transition-colors" 
                        placeholder="Enter email address"
                      />
                  </div>
                  <button type="submit" disabled={loading || !email} className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm  hover: transition-all disabled:opacity-50 flex justify-center items-center gap-2">
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Invite'}
                  </button>
               </form>
           </div>
       )}

       <div>
          <h2 className="text-xs font-semibold text-muted-foreground tracking-wider mb-4 ml-1">
            {isAdmin ? 'Current Members' : 'Account Email'}
          </h2>
          
          {fetching ? (
             <div className="flex justify-center p-5"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : !isAdmin ? (
             <div className="bg-card border border-border rounded-lg p-4">
                <p className="font-semibold text-sm text-foreground break-all">{userEmail || 'No email on file'}</p>
             </div>
          ) : (
             <div className="space-y-3">
                 {members.map(member => {
                    const profileObj = member.profiles || {}
                    const profile = Array.isArray(profileObj) ? profileObj[0] || {} : profileObj
                    const name = profile.full_name || profile.username || (profile.email ? profile.email.split('@')[0] : 'Unknown')
                    const isManager = profile.role === 'admin'

                    return (
                        <div key={member.user_id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                                    <Users className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-semibold text-sm text-foreground">{name}</p>
                                    <p className="text-xs text-muted-foreground">{profile.email || 'No email'}</p>
                                </div>
                            </div>
                           {isManager ? (
                               <div className="flex items-center gap-1 text-primary text-xs font-semibold bg-primary/10 px-2 py-1 rounded-md">
                                   <ShieldCheck className="w-3 h-3" /> Admin
                               </div>
                           ) : (
                               <div className="flex items-center gap-3">
                                  {isAdmin && (
                                     <>
                                        <button onClick={() => handlePromoteToAdmin(member.user_id, profile.email)} title="Make Admin" className="w-9 h-9 min-h-0 flex items-center justify-center text-success hover:bg-success/10 rounded-md transition-colors">
                                           <ShieldPlus className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => handleResetPassword(member.user_id, profile.email)} title="Reset Password" className="w-9 h-9 min-h-0 flex items-center justify-center text-primary hover:bg-primary/10 rounded-md transition-colors">
                                           <KeyRound className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => handleRemoveMember(member.user_id)} title="Remove Member" className="w-9 h-9 min-h-0 flex items-center justify-center text-destructive hover:bg-destructive/10 rounded-md transition-colors">
                                           <Trash2 className="w-4 h-4" />
                                        </button>
                                     </>
                                  )}
                               </div>
                           )}
                       </div>
                   )
                })}
             </div>
          )}
       </div>
    </div>
  )
}
