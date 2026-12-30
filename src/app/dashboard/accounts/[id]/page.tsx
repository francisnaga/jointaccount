'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ChevronLeft, Loader2, Users, FileText, Settings, Trash2, ShieldCheck, Mail, ArrowRight, Save, ReceiptText, KeyRound } from '@/components/icons'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import { use } from 'react'
import { inviteUserToWallet, resetUserPassword } from '@/app/actions'

export default function AccountManagementPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const walletId = resolvedParams.id
  
  const router = useRouter()
  const supabase = createClient()
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [account, setAccount] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [saving, setSaving] = useState(false)
  
  // Invite State
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting, setInviting] = useState(false)

  useEffect(() => {
    loadData()
  }, [walletId])

  async function loadData() {
    try {
      setLoading(true)
      
      // Load Wallet
      const { data: walletData, error: walletError } = await supabase
        .from('wallets')
        .select('*')
        .eq('id', walletId)
        .single()
        
      if (walletError) throw walletError
      setAccount(walletData)
      setEditName(walletData.name)

      // Load Members
      const { data: memberData } = await supabase
        .from('wallet_members')
        .select(`
             wallet_id,
             user_id,
             profiles ( email, full_name, username, role )
        `)
        .eq('wallet_id', walletId)
      
      if (memberData) setMembers(memberData)

      // Load Transactions
      const { data: txData } = await supabase
        .from('transactions')
        .select('*')
        .eq('wallet_id', walletId)
        .order('transaction_date', { ascending: false })
        
      if (txData) setTransactions(txData)

    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveAccount = async () => {
    if (!editName.trim()) return
    setSaving(true)
    try {
       await supabase.from('wallets').update({ name: editName }).eq('id', walletId)
       setAccount({ ...account, name: editName })
       setIsEditing(false)
    } catch (e) {
       console.error(e)
    } finally {
       setSaving(false)
    }
  }

  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null)
  
  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setInviting(true)
    setInviteSuccess(null)
    try {
      const result = await inviteUserToWallet(inviteEmail, walletId)
      if (result.error) {
         throw new Error(result.error)
      }
      if (result.isNewUser) {
        setInviteSuccess(`Invited! Temp password for ${inviteEmail}: ${result.tempPassword}`)
      } else {
        setInviteSuccess(`User ${inviteEmail} was added to the account.`)
      }
      setInviteEmail('')
      // Reload members
      const { data: memberData } = await supabase.from('wallet_members').select('wallet_id, user_id, profiles(email, full_name, username, role)').eq('wallet_id', walletId)
      if (memberData) setMembers(memberData)
    } catch (err: any) {
      alert(err.message)
    } finally {
      setInviting(false)
    }
  }

  const handleRemoveMember = async (userId: string) => {
     if (!confirm("Are you sure you want to remove this member?")) return
     try {
       await supabase.from('wallet_members').delete().match({ wallet_id: walletId, user_id: userId })
       setMembers(members.filter(m => m.user_id !== userId))
     } catch (e) {
       console.error(e)
     }
  }

  const handleResetPassword = async (userId: string, email: string) => {
     if (!confirm(`Are you sure you want to reset the password for ${email}?`)) return
     setInviting(true)
     setInviteSuccess(null)
     try {
       const result = await resetUserPassword(userId)
       if (result.error) {
         alert(result.error)
       } else {
         setInviteSuccess(`Password reset! New temp password for ${email}: ${result.newPass}`)
       }
     } catch (e: any) {
       alert(e.message)
     } finally {
       setInviting(false)
     }
  }

  const handleDeleteTransaction = async (txId: string) => {
     if (!confirm("Delete transaction permanently?")) return
     try {
        await supabase.from('transactions').delete().eq('id', txId)
        setTransactions(transactions.filter(t => t.id !== txId))
     } catch (e) {
        console.error(e)
     }
  }

  const handleDeleteAccount = async () => {
     if (!confirm("Are you absolutely sure you want to delete this ENTIRE account and all transactions? This cannot be undone.")) return
     try {
        await supabase.from('wallets').delete().eq('id', walletId)
        router.push('/dashboard/accounts')
     } catch (e) {
        console.error(e)
     }
  }

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  if (error || !account) return <div className="p-5 text-center text-destructive">Failed to load account.</div>

  const computedBalance = transactions.reduce((acc, tx) => acc + (tx.type === 'credit' ? Number(tx.amount) : -Number(tx.amount)), 0)

  return (
    <div className="flex flex-col    pb-24">
       {/* Header */}
       <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard/accounts" className="w-10 h-10 flex items-center justify-center bg-card border border-border rounded-lg text-foreground hover:bg-foreground/5 transition-colors">
             <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
             <h1 className="font-semibold text-foreground text-lg">Manage Account</h1>
             <p className="text-xs text-muted-foreground">{account.name}</p>
          </div>
       </div>

       {/* Edit Details Section */}
       <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
             <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Settings className="w-4 h-4 text-primary" /> Account Details
             </h2>
             {!isEditing ? (
                 <button onClick={() => setIsEditing(true)} className="text-xs font-semibold text-primary">Edit</button>
             ) : (
                 <button onClick={() => setIsEditing(false)} className="text-xs font-semibold text-muted-foreground">Cancel</button>
             )}
          </div>
          
          <div className="bg-card border border-border p-5 rounded-lg">
             {isEditing ? (
                <div className="space-y-4">
                   <div>
                      <label className="text-xs font-semibold text-muted-foreground  tracking-wider ml-1">Account Name</label>
                      <input 
                         type="text" 
                         value={editName}
                         onChange={e => setEditName(e.target.value)}
                         className="w-full mt-1 bg-background border border-border py-3 px-4 rounded-lg text-foreground text-sm font-medium focus:outline-none focus:border-primary"
                      />
                   </div>
                   <button onClick={handleSaveAccount} disabled={saving} className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4"/> Save Changes</>}
                   </button>
                </div>
             ) : (
                <div className="flex justify-between items-center">
                   <div>
                      <p className="text-xs text-muted-foreground  tracking-wider font-semibold mb-1">Name</p>
                      <p className="font-semibold text-foreground text-lg">{account.name}</p>
                   </div>
                   <div className="text-right">
                      <p className="text-xs text-muted-foreground  tracking-wider font-semibold mb-1">Balance</p>
                      <p className="font-semibold text-foreground text-lg">{formatCurrency(computedBalance)}</p>
                   </div>
                </div>
             )}
          </div>
       </section>

       {/* Members Section */}
       <section className="mb-6">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
             <Users className="w-4 h-4 text-primary" /> Manage Members
          </h2>

          {inviteSuccess && (
              <div className="p-4 mb-4 bg-success/10 text-success border border-success/20 rounded-lg text-sm font-semibold flex flex-col gap-1">
                 <span>{inviteSuccess}</span>
                 {inviteSuccess.includes('Temp password') && <span className="text-xs font-normal">Please copy and send this password to the user. They can change it in their Profile Settings later.</span>}
              </div>
          )}

          <form onSubmit={handleInvite} className="relative mb-4">
             <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
             <input 
                type="email" 
                required
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                className="w-full bg-card border border-border py-3 pl-12 pr-24 rounded-lg text-foreground text-sm font-medium focus:outline-none focus:border-primary transition-colors" 
                placeholder="Invite via email..."
             />
             <button type="submit" disabled={inviting || !inviteEmail} className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground px-4 py-1.5 rounded-lg font-semibold text-xs">
                 Invite
             </button>
          </form>

          <div className="space-y-3">
             {members.map(member => {
                const profileObj = member.profiles || {}
                const profile = Array.isArray(profileObj) ? profileObj[0] || {} : profileObj
                const isManager = profile.role === 'admin'
                return (
                   <div key={member.user_id} className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                            <Users className="w-5 h-5" />
                         </div>
                         <div>
                            <p className="font-semibold text-sm">{profile.full_name || profile.username || (profile.email ? profile.email.split('@')[0] : 'Unknown')}</p>
                            <p className="text-xs text-muted-foreground">{profile.email || 'No email'}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-3">
                         {isManager ? (
                             <span className="text-primary text-xs font-semibold bg-primary/10 px-2 py-1 rounded-md flex items-center gap-1"><ShieldCheck className="w-3 h-3"/> Admin</span>
                         ) : (
                             <>
                               <button onClick={() => handleResetPassword(member.user_id, profile.email)} title="Reset Password" className="w-9 h-9 min-h-0 flex items-center justify-center text-primary hover:bg-primary/10 rounded-md transition-colors">
                                  <KeyRound className="w-4 h-4" />
                               </button>
                               <button onClick={() => handleRemoveMember(member.user_id)} title="Remove Member" className="w-9 h-9 min-h-0 flex items-center justify-center text-destructive hover:bg-destructive/10 rounded-md transition-colors">
                                  <Trash2 className="w-4 h-4" />
                               </button>
                             </>
                         )}
                      </div>
                   </div>
                )
             })}
          </div>
       </section>

       {/* Transactions Section */}
       <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
             <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Transactions
             </h2>
             <span className="text-xs font-semibold text-muted-foreground">{transactions.length} Total</span>
          </div>
          
          {transactions.length === 0 ? (
             <p className="text-sm text-muted-foreground text-center p-6 bg-card border border-border rounded-lg">No transactions yet.</p>
          ) : (
             <div className="space-y-3">
                {transactions.slice(0,5).map(tx => (
                   <div key={tx.id} className="bg-card border border-border p-4 rounded-lg flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type==='credit'?'bg-[#10B981]/10 text-[#10B981]':'bg-foreground/10 text-foreground'}`}>
                               <ReceiptText className="w-4 h-4" />
                            </div>
                            <span className="font-semibold text-sm">
                              {(() => {
                                try {
                                  const parsed = JSON.parse(tx.source || '{}')
                                  return parsed.name || tx.source
                                } catch {
                                  return tx.source
                                }
                              })()}
                            </span>
                         </div>
                         <span className={`font-semibold text-sm inline-flex items-baseline gap-1 whitespace-nowrap ${tx.type==='credit' ? 'text-[#10B981]' : 'text-rose-600'}`}>
                            <span>{tx.type==='credit' ? '+' : '-'}</span>
                            <span>{formatCurrency(Math.abs(tx.amount))}</span>
                         </span>
                      </div>
                      <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
                         <Link href={`/dashboard/transactions/${tx.id}`} className="text-xs font-semibold text-primary px-3 py-1.5 hover:bg-primary/10 rounded-lg">View</Link>
                         <button onClick={() => handleDeleteTransaction(tx.id)} className="text-xs font-semibold text-destructive px-3 py-1.5 hover:bg-destructive/10 rounded-lg">Delete</button>
                      </div>
                   </div>
                ))}
                {transactions.length > 5 && (
                   <Link href="/dashboard/transactions" className="block text-center text-xs font-semibold text-primary p-3 hover:underline">
                      View all in Transactions tab
                   </Link>
                )}
             </div>
          )}
       </section>
       
       <button onClick={handleDeleteAccount} className="w-full py-4 border-2 border-destructive/20 text-destructive font-semibold rounded-lg hover:bg-destructive/5 transition-colors flex justify-center items-center gap-2">
          <Trash2 className="w-5 h-5" /> Delete Entire Account
       </button>
    </div>
  )
}
