
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserPlus, FileText, ArrowUpRight, ArrowDownLeft, Trash2, Wallet, Layers, Shield } from 'lucide-react'
import { deleteTransaction } from './actions'
import AddMemberForm from './_components/AddMemberForm'
import BalanceCorrectionForm from './_components/BalanceCorrectionForm'
import DeleteWalletButton from './_components/DeleteWalletButton'

export default async function WalletDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('id', id)
    .single()

  if (!wallet) notFound()

  const { data: balanceData } = await supabase
    .from('wallet_balance_view')
    .select('balance')
    .eq('wallet_id', id)
    .single()

  const { data: members } = await supabase
    .from('wallet_members')
    .select('user_id, profiles(role, email)')
    .eq('wallet_id', id)

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('wallet_id', id)
    .order('transaction_date', { ascending: false })

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20">
      {/* Header & Back Link */}
      <section className="space-y-6">
        <Link href="/admin/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-emerald-500 transition-colors text-[10px] font-black uppercase tracking-[0.2em] group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Return to Registry
        </Link>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
            <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] flex items-center justify-center text-emerald-500 shadow-2xl">
                    <Wallet className="w-10 h-10" />
                </div>
                <div>
                     <div className="flex items-center gap-4">
                        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase italic">{wallet.name}</h1>
                        <DeleteWalletButton id={id} />
                     </div>
                     <p className="text-emerald-500/40 text-[10px] uppercase font-black tracking-[0.3em] mt-2 block">Cid: {wallet.id.slice(0, 8)}</p>
                </div>
            </div>
            
            <div className="w-full lg:w-auto bg-card border border-border px-10 py-8 rounded-[2.5rem] flex flex-col items-end shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[40px] rounded-full -mr-10 -mt-10" />
                <p className="text-[10px] text-emerald-500/40 font-black uppercase tracking-[0.3em] mb-2 relative z-10">Liquidity Status</p>
                <p className="text-5xl font-black text-foreground tracking-tighter tabular-nums relative z-10">
                    ${Number(balanceData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
                <div className="relative z-10 mt-4 w-full">
                    <BalanceCorrectionForm walletId={wallet.id} currentBalance={Number(balanceData?.balance || 0)} />
                </div>
            </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
            <div className="flex justify-between items-center px-2">
                <h2 className="text-2xl font-black text-foreground flex items-center gap-3 uppercase italic">
                    <Layers className="w-6 h-6 text-emerald-500" />
                    Ledger
                </h2>
                <Link 
                    href={`/admin/wallets/${wallet.id}/transactions/create`}
                    className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
                >
                    Post Transaction
                </Link>
            </div>

            <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="divide-y divide-border">
                    {transactions?.map((tx) => (
                        <div key={tx.id} className="p-8 flex items-center justify-between hover:bg-emerald-500/5 transition-colors group">
                            <div className="flex items-center gap-6">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border border-border transition-transform group-hover:scale-110 ${tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-secondary text-muted-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-7 h-7" /> : <ArrowUpRight className="w-7 h-7" />}
                                </div>
                                <div>
                                    <p className="text-foreground text-lg font-black tracking-tight">{tx.source || 'Standard Entry'}</p>
                                    <div className="flex items-center gap-3 text-[10px] text-emerald-500/40 font-black uppercase tracking-widest mt-1">
                                        <span>{new Date(tx.transaction_date).toLocaleDateString()}</span>
                                        <span className="w-1.5 h-1.5 bg-border rounded-full" />
                                        <span className={tx.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'}>{tx.status}</span>
                                    </div>
                                </div>
                            </div>
                                <div className="flex items-center gap-4">
                                    <p className={`text-2xl font-black tabular-nums ${tx.type === 'credit' ? 'text-emerald-500' : 'text-foreground'}`}>
                                        {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </p>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Link 
                                            href={`/admin/wallets/${wallet.id}/transactions/${tx.id}/edit`}
                                            className="p-3 text-emerald-900/40 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all"
                                        >
                                            <FileText className="w-5 h-5" />
                                        </Link>
                                        <form action={deleteTransaction}>
                                            <input type="hidden" name="id" value={tx.id} />
                                            <input type="hidden" name="wallet_id" value={wallet.id} />
                                            <button type="submit" className="p-3 text-emerald-900/40 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </form>
                                    </div>
                                </div>
                        </div>
                    ))}
                    {(!transactions || transactions.length === 0) && (
                        <div className="py-20 text-center text-emerald-900/40 italic font-black uppercase tracking-widest text-[10px]">
                            Ledger is currently empty.
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Sidebar - Members */}
        <div className="space-y-8">
            <h2 className="text-2xl font-black text-foreground flex items-center gap-3 px-2 uppercase italic">
                <Shield className="w-6 h-6 text-emerald-500" />
                Access
            </h2>
            
            <div className="bg-card border border-border rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[40px] rounded-full -mr-10 -mt-10" />
                <div className="relative z-10">
                    <AddMemberForm walletId={wallet.id} />
                </div>

                <div className="space-y-4 mt-10">
                    <p className="text-[10px] text-emerald-500/40 font-black uppercase tracking-[0.3em] mb-4">Authorized Entities</p>
                    {members?.map((member: any) => (
                        <div key={member.user_id} className="flex items-center justify-between p-4 bg-secondary border border-border rounded-2xl group transition-all">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-background border border-border rounded-xl flex items-center justify-center text-emerald-500">
                                    <UserPlus className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-black text-foreground truncate">{member.user_id.slice(0, 12)}...</p>
                                    <p className="text-[10px] text-emerald-500/40 font-black uppercase tracking-widest leading-none mt-1 opacity-60">{member.profiles?.role}</p>
                                </div>
                            </div>
                            {member.profiles?.role === 'admin' && (
                                <Shield className="w-4 h-4 text-emerald-500/50" />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}
