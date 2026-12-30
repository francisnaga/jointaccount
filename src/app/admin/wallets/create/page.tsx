
import { createWallet } from '../actions'
import Link from 'next/link'
import { ArrowLeft, CreditCard, ShieldCheck } from '@/components/icons'
import { SubmitButton } from '@/components/SubmitButton'

export default function CreateWalletPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-24">
      <Link href="/admin/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm font-semibold px-1">
            <ArrowLeft className="w-4 h-4" />
            Back to accounts
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground px-1">Open account</h1>
          <p className="text-muted-foreground mt-1 text-sm px-1">Create a new joint account</p>
        </div>
        <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary">
            <CreditCard className="w-7 h-7" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 md:p-10">
        
        <form action={createWallet} className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-foreground block">Account name</label>
            <input
              name="name"
              required
              className="w-full bg-secondary border border-border rounded-md px-4 py-3.5 text-lg font-semibold text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-colors placeholder:text-muted-foreground/50"
              placeholder="e.g. Household Account"
              autoFocus
            />
            <p className="text-xs text-muted-foreground flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                This name is visible to everyone on this account.
            </p>
          </div>

          <div className="p-4 bg-secondary border border-border rounded-lg">
             <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-foreground">Administrator access</p>
                    <p className="text-xs text-muted-foreground mt-0.5">You will be added as an administrator automatically.</p>
                </div>
             </div>
          </div>

          <SubmitButton
            loadingText="Creating account…"
            className="w-full py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm rounded-md transition-colors"
          >
            Create account
          </SubmitButton>
        </form>
      </div>
    </div>
  )
}
