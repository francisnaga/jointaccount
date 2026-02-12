
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserPlus, FileText, ArrowUpRight, ArrowDownLeft, Trash2, CreditCard, Layers, Shield, History, Landmark } from 'lucide-react'
import { deleteTransaction } from './actions'
import AddMemberForm from './_components/AddMemberForm'
import BalanceCorrectionForm from './_components/BalanceCorrectionForm'
import DeleteWalletButton from './_components/DeleteWalletButton'
import RenameWalletForm from './_components/RenameWalletForm'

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
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20">
      {/* Header & Back Link */}
      <section className="space-y-6">
        <Link href="/admin/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-[10px] font-bold uppercase tracking-[0.2em] group px-1">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Return to Portfolio List
        </Link>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
            <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center text-primary shadow-xl">
                    <CreditCard className="w-10 h-10" />
                </div>
                 <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-4">
                         <RenameWalletForm walletId={id} currentName={wallet.name} />
                         <DeleteWalletButton id={id} />
                      </div>
                      <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-[0.3em] mt-2 block opacity-60">Portfolio ID: {wallet.id.toUpperCase()}</p>
                 </div>
            </div>
            
            <div className="w-full lg:w-auto bg-card border border-border px-10 py-8 rounded-3xl flex flex-col items-end shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full -mr-10 -mt-10" />
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.3em] mb-2 relative z-10 opacity-60">Account Balance</p>
                <p className="text-5xl font-bold text-foreground tracking-tight tabular-nums relative z-10">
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
                <h2 className="text-xl font-bold text-foreground flex items-center gap-3 uppercase tracking-wide">
                    <History className="w-5 h-5 text-primary" />
                    Recent Transactions
                </h2>
                <Link 
                    href={`/admin/wallets/${wallet.id}/transactions/create`}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-lg active:scale-95"
                >
                    New Entry
                </Link>
            </div>

            <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xl">
                <div className="divide-y divide-border">
                    {transactions?.map((tx) => (
                        <div key={tx.id} className="p-6 md:p-8 flex flex-row items-center justify-between hover:bg-primary/[0.02] transition-colors group gap-4">
                            <div className="flex items-center gap-4 md:gap-6 min-w-0">
                                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center border border-border transition-transform group-hover:scale-110 shrink-0 ${tx.type === 'credit' ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-6 h-6 md:w-7 md:h-7" /> : <ArrowUpRight className="w-6 h-6 md:w-7 md:h-7" />}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-foreground text-sm md:text-lg font-bold tracking-tight truncate group-hover:text-primary transition-colors">{tx.source || 'Authorized Transfer'}</p>
                                    <div className="flex items-center gap-3 text-[10px] md:text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1.5 opacity-60 flex-wrap">
                                        <span>{new Date(tx.transaction_date).toLocaleDateString()}</span>
                                        <span className="w-1 md:w-1.5 h-1 md:h-1.5 bg-border rounded-full" />
                                        <span className={tx.status === 'completed' ? 'text-primary' : ''}>{tx.status}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 shrink-0">
                                <p className={`text-lg md:text-2xl font-bold tabular-nums text-right ${tx.type === 'credit' ? 'text-primary' : 'text-foreground'}`}>
                                    {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </p>
                                <div className="hidden md:flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Link 
                                        href={`/admin/wallets/${wallet.id}/transactions/${tx.id}/edit`}
                                        className="p-3 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                                    >
                                        <FileText className="w-5 h-5" />
                                    </Link>
                                    <form action={deleteTransaction}>
                                        <input type="hidden" name="id" value={tx.id} />
                                        <input type="hidden" name="wallet_id" value={wallet.id} />
                                        <button type="submit" className="p-3 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    ))}
                    {transactions && transactions.length > 0 && (
                        <Link 
                            href={`/admin/wallets/${wallet.id}/history`}
                            className="block p-6 text-center text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground hover:text-primary hover:bg-primary/[0.02] transition-all border-t border-border"
                        >
                            View Entire Audit History
                        </Link>
                    )}
                    {(!transactions || transactions.length === 0) && (
                        <div className="py-20 text-center text-muted-foreground italic font-black uppercase tracking-widest text-xs">
                            Ledger is currently empty.
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Sidebar - Members */}
        <div className="space-y-8">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-3 px-2 uppercase tracking-wide">
                <Shield className="w-5 h-5 text-primary" />
                Authorization
            </h2>
            
            <div className="bg-card border border-border rounded-3xl p-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full -mr-10 -mt-10" />
                <div className="relative z-10">
                    <AddMemberForm walletId={wallet.id} />
                </div>

                <div className="space-y-4 mt-10">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.3em] mb-4 opacity-60">Authorized Clients</p>
                    {members?.map((member: any) => (
                        <div key={member.user_id} className="flex items-center justify-between p-4 bg-secondary border border-border rounded-xl group transition-all">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 bg-card border border-border rounded-lg flex items-center justify-center text-primary shrink-0">
                                    <UserPlus className="w-5 h-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold text-primary truncate leading-tight">
                                      {member.profiles?.email || 'PENDING SYNC'}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest leading-none mt-1.5 opacity-40">
                                      {member.profiles?.role} Access
                                    </p>
                                </div>
                            </div>
                            {member.profiles?.role === 'admin' && (
                                <Shield className="w-4 h-4 text-primary/40 shrink-0" />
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
