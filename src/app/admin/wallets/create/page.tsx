
import { createWallet } from '../actions'
import Link from 'next/link'
import { ArrowLeft, Wallet, Sparkles, ShieldCheck } from 'lucide-react'
import { SubmitButton } from '@/components/SubmitButton'

export default function CreateWalletPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-12 pb-24">
      <Link href="/admin/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-emerald-500 transition-colors text-[10px] font-black uppercase tracking-[0.2em] group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Registry
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase italic px-1">Initialize</h1>
          <p className="text-emerald-500/60 mt-2 font-black uppercase tracking-[0.2em] text-[10px] px-1">Create a new financial environment</p>
        </div>
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-center justify-center text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
            <Wallet className="w-8 h-8" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-[3rem] p-10 md:p-16 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full -mr-20 -mt-20" />
        
        <form action={createWallet} className="space-y-10 relative z-10">
          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500/40 ml-1">Channel Label</label>
            <input
              name="name"
              required
              className="w-full bg-secondary border border-border rounded-3xl px-8 py-6 text-2xl font-black text-foreground focus:ring-8 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all placeholder:text-muted-foreground/20"
              placeholder="e.g. CAPITAL FUND"
              autoFocus
            />
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest px-1 flex items-center gap-2 opacity-50">
                <Sparkles className="w-3 h-3 text-emerald-500" />
                This name will be visible to all assigned members.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 p-8 bg-secondary border border-border rounded-[2rem]">
             <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>
                <div>
                    <p className="text-[10px] font-black text-foreground uppercase tracking-widest">Auto-Auth</p>
                    <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-1 opacity-60">Admin is automatically added.</p>
                </div>
             </div>
             <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>
                <div>
                    <p className="text-[10px] font-black text-foreground uppercase tracking-widest">Isolated</p>
                    <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-1 opacity-60">Unique RLS policies applied.</p>
                </div>
             </div>
          </div>

          <SubmitButton
            loadingText="Deploying..."
            className="w-full py-6 bg-emerald-500 hover:bg-emerald-400 text-white font-black text-[10px] uppercase tracking-[0.3em] rounded-3xl shadow-2xl shadow-emerald-500/20"
          >
            Deploy Environment
            <Sparkles className="w-5 h-5 group-hover:scale-125 transition-transform ml-3" />
          </SubmitButton>
        </form>
      </div>
    </div>
  )
}
