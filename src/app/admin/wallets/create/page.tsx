
import { createWallet } from '../actions'
import Link from 'next/link'
import { ArrowLeft, CreditCard, ShieldCheck } from 'lucide-react'
import { SubmitButton } from '@/components/SubmitButton'

export default function CreateWalletPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-12 pb-24">
      <Link href="/admin/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-[10px] font-bold uppercase tracking-[0.2em] group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Portfolios
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground uppercase px-1">Provision</h1>
          <p className="text-muted-foreground mt-2 font-medium uppercase tracking-[0.4em] text-[10px] px-1 opacity-60">Establish new financial portfolio</p>
        </div>
        <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center text-primary shadow-sm">
            <CreditCard className="w-8 h-8" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-3xl p-10 md:p-16 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full -mr-20 -mt-20" />
        
        <form action={createWallet} className="space-y-10 relative z-10">
          <div className="space-y-4">
            <label className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground ml-1">Portfolio Label</label>
            <input
              name="name"
              required
              className="w-full bg-secondary border border-border rounded-xl px-8 py-6 text-2xl font-bold text-foreground focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/20"
              placeholder="e.g. CORE EQUITY FUND"
              autoFocus
            />
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest px-1 flex items-center gap-2 opacity-50">
                <ShieldCheck className="w-3 h-3 text-primary" />
                This identifier will be visible to all authorized entities.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 p-8 bg-secondary border border-border rounded-2xl">
             <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                </div>
                <div>
                    <p className="text-[10px] font-bold text-foreground uppercase tracking-widest">Controller Access</p>
                    <p className="text-[9px] text-muted-foreground font-medium uppercase tracking-widest mt-1 opacity-60">System Controller is automatically assigned.</p>
                </div>
             </div>
             <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-accent" />
                </div>
                <div>
                    <p className="text-[10px] font-bold text-foreground uppercase tracking-widest">Encryption</p>
                    <p className="text-[9px] text-muted-foreground font-medium uppercase tracking-widest mt-1 opacity-60">RSA-4096 equivalent security active.</p>
                </div>
             </div>
          </div>

          <SubmitButton
            loadingText="Provisioning..."
            className="w-full py-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-[10px] uppercase tracking-[0.4em] rounded-xl shadow-xl transition-all"
          >
            Provision Account
          </SubmitButton>
        </form>
      </div>
    </div>
  )
}
