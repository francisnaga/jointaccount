'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { inviteUserToWallet } from '@/app/actions'
import { ChevronLeft, Loader2, Users, CheckCircle2, ShieldCheck, HelpCircle } from 'lucide-react'
import Link from 'next/link'

export default function CreateAccountPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  
  // Form State
  const [accountName, setAccountName] = useState('')
  const [accountType, setAccountType] = useState('Joint Checking')
  const [partnerEmail, setPartnerEmail] = useState('')
  const [agreed, setAgreed] = useState(false)

  const handleCreateAccount = async () => {
    if (!agreed) {
      setError('You must agree to the Terms & Conditions')
      return
    }

    setLoading(true)
    setError(null)

    if (partnerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(partnerEmail)) {
      setError('Please enter a valid partner email address.')
      setLoading(false)
      return
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // 1. Create Wallet
      const { data: wallet, error: walletError } = await supabase
        .from('wallets')
        .insert({ name: accountName, created_by: user.id })
        .select()
        .single()

      if (walletError) throw walletError

      // 2. Add self as member (Optional because created_by is manager, but good practice for RLS views)
      await supabase.from('wallet_members').insert({ wallet_id: wallet.id, user_id: user.id })

      // 3. Invite Partner
      if (partnerEmail) {
        const inviteRes = await inviteUserToWallet(partnerEmail, wallet.id)
        if (inviteRes.error) {
           throw new Error(inviteRes.error)
        }
        if (inviteRes.isNewUser && inviteRes.tempPassword) {
           setTempPassword(inviteRes.tempPassword)
        }
      }

      setStep(4) // Success
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message || 'Something went wrong while creating the joint account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header Area */}
      <div className="pt-6 px-4 mb-8 max-w-2xl mx-auto flex items-center justify-between">
        {step < 4 ? (
          <button onClick={() => step > 1 ? setStep(step - 1) : router.back()} className="p-2 -ml-2 rounded-full hover:bg-secondary/5 transition-colors">
            <ChevronLeft className="w-6 h-6 text-foreground" />
          </button>
        ) : <div />}
        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          {step === 1 ? 'Step 1 of 3: Details' : step === 2 ? 'Step 2 of 3: Partner' : step === 3 ? 'Step 3 of 3: Review' : 'Success'}
        </span>
        <div className="w-10" />
      </div>

      <div className="max-w-100 mx-auto px-4">
        {error && (
          <div className="p-4 mb-6 bg-destructive/10 border border-destructive/20 rounded-2xl text-destructive text-sm font-bold flex items-center gap-2">
             <HelpCircle className="w-5 h-5" />
             {error}
          </div>
        )}

        {/* STEP 1: Details */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4">
            <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Let&apos;s create your joint account</h1>
            <p className="text-muted-foreground mb-8 text-sm">Set up your shared financial space.</p>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">Account Name</label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="e.g. Our Home Account"
                  className="w-full px-4 py-4 bg-card border border-border rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">Account Type</label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full px-4 py-4 bg-card border border-border rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all appearance-none"
                >
                  <option value="Joint Checking">Joint Checking</option>
                  <option value="Joint Savings">Joint Savings</option>
                  <option value="Investment">Investment</option>
                </select>
              </div>

              <div className="p-4 bg-secondary/10 rounded-2xl border border-secondary/20">
                 <p className="text-xs text-muted-foreground text-center">You can update these details later anytime.</p>
              </div>

              <button
                type="button"
                disabled={!accountName}
                onClick={() => setStep(2)}
                className="w-full py-4 bg-primary text-primary-foreground rounded-full font-bold disabled:opacity-50 mt-8"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Partner */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-8">
            <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Add Partner</h1>
            <p className="text-muted-foreground mb-8 text-sm">Invite someone to manage finances with you.</p>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">Partner Email</label>
                <input
                  type="email"
                  value={partnerEmail}
                  onChange={(e) => setPartnerEmail(e.target.value)}
                  placeholder="partner@email.com"
                  className="w-full px-4 py-4 bg-card border border-border rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div className="mt-8 space-y-4">
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider ml-1">Invitation Permissions</h3>
                <div className="p-5 bg-card border border-border rounded-2xl flex items-start gap-4">
                  <ShieldCheck className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-foreground text-sm">You (Manager)</p>
                    <p className="text-xs text-muted-foreground mt-1">You will be the account manager with full access to edit and delete.</p>
                  </div>
                </div>
                <div className="p-5 bg-card border border-border rounded-2xl flex items-start gap-4 opacity-75">
                  <Users className="w-6 h-6 text-muted-foreground shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-foreground text-sm">Partner (Viewer)</p>
                    <p className="text-xs text-muted-foreground mt-1">Your partner will have view-only access to transactions and balance.</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={!partnerEmail}
                onClick={() => setStep(3)}
                className="w-full py-4 bg-primary text-primary-foreground rounded-full font-bold disabled:opacity-50 mt-8"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Review */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-8">
            <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Review & Confirm</h1>
            <p className="text-muted-foreground mb-8 text-sm">Check details before creating the account.</p>

            <div className="space-y-6">
              <div className="p-6 bg-card border border-border rounded-2xl space-y-6">
                <div>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Account Name</p>
                  <p className="font-bold text-foreground">{accountName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Account Type</p>
                  <p className="font-bold text-foreground">{accountType}</p>
                </div>
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-2">Members</p>
                  <div className="space-y-3">
                     <div className="flex justify-between items-center text-sm">
                        <span className="font-semibold">You (Manager)</span>
                        <span className="text-muted-foreground">Manager</span>
                     </div>
                     <div className="flex justify-between items-center text-sm">
                        <span className="font-semibold truncate pr-4">{partnerEmail}</span>
                        <span className="text-muted-foreground">Viewer</span>
                     </div>
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-3 p-2 cursor-pointer group">
                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${agreed ? 'bg-primary border-primary' : 'border-muted-foreground/30 group-hover:border-primary/50'}`}>
                   {agreed && <CheckCircle2 className="w-4 h-4 text-white" />}
                </div>
                <input type="checkbox" className="hidden" checked={agreed} onChange={() => setAgreed(!agreed)} />
                <span className="text-xs text-muted-foreground font-medium leading-relaxed">
                  I agree to the Terms & Conditions and Privacy Policy for joint accounts.
                </span>
              </label>

              <button
                type="button"
                disabled={loading || !agreed}
                onClick={handleCreateAccount}
                className="w-full py-4 bg-primary text-primary-foreground rounded-full font-bold disabled:opacity-50 mt-8 flex justify-center items-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Success */}
        {step === 4 && (
          <div className="animate-in zoom-in-95 text-center pt-10">
            <div className="w-24 h-24 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight mb-3">Account created!</h1>
            <p className="text-muted-foreground mb-10 text-sm">Your joint account is ready to manage together.</p>

            <div className="p-6 bg-card border border-border rounded-2xl space-y-4 mb-10 text-left">
                <div>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Account Name</p>
                  <p className="font-bold text-foreground">{accountName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Account Number</p>
                  <p className="font-mono text-foreground font-medium">1234 5678 9012 3456</p>
                </div>
                {tempPassword && (
                  <div className="pt-4 border-t border-border mt-4">
                    <p className="text-xs text-primary font-bold uppercase tracking-wider mb-1">Partner&apos;s Temp Password</p>
                    <p className="font-mono text-foreground font-medium">{tempPassword}</p>
                    <p className="text-xs text-muted-foreground mt-1">Share this securely with {partnerEmail}. They can log in immediately.</p>
                  </div>
                )}
            </div>

            <Link href="/dashboard" className="block w-full py-4 bg-primary text-primary-foreground rounded-full font-bold transition-transform hover:scale-[1.02]">
               Go to Dashboard
            </Link>
          </div>
        )}

      </div>
    </div>
  )
}
