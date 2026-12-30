
import { createWallet } from '../actions'
import Link from 'next/link'
import { ArrowLeft, CreditCard, ShieldCheck } from 'lucide-react'
import { SubmitButton } from '@/components/SubmitButton'

export default function CreateWalletPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-24">
      <Link href="/admin/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-xs font-semibold   group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Portfolios
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground  px-1">Open</h1>
          <p className="text-muted-foreground mt-2 font-medium   text-xs px-1 ">Open a new account</p>
        </div>
        <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary ">
            <CreditCard className="w-8 h-8" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg p-5 md:p-16  relative overflow-hidden">
        
        <form action={createWallet} className="space-y-5 relative z-10">
          <div className="space-y-4">
            <label className="text-xs font-semibold   text-muted-foreground ml-1">Account name</label>
            <input
              name="name"
              required
              className="w-full bg-secondary border border-border rounded-lg px-8 py-6 text-2xl font-semibold text-foreground focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/20"
              placeholder="e.g. CORE EQUITY FUND"
              autoFocus
            />
            <p className="text-xs text-muted-foreground font-medium   px-1 flex items-center gap-2 ">
                <ShieldCheck className="w-3 h-3 text-primary" />
                This identifier will be visible to all authorized entities.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 p-5 bg-secondary border border-border rounded-lg">
             <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                </div>
                <div>
                    <p className="text-xs font-semibold text-foreground  ">Administrator access</p>
                    <p className="text-xs text-muted-foreground font-medium   mt-1 ">An administrator is added automatically.</p>
                </div>
             </div>
          </div>

          <SubmitButton
            loadingText="Opening account…"
            className="w-full py-6 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs   rounded-lg  transition-all"
          >
            Provision Account
          </SubmitButton>
        </form>
      </div>
    </div>
  )
}
