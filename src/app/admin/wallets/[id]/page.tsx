
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserPlus, FileText, ArrowUpRight, ArrowDownLeft, Trash2, CreditCard, Layers, Shield, History, Landmark } from '@/components/icons'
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
    <div className="max-w-6xl mx-auto space-y-5 pb-20">
      {/* Header & Back Link */}
      <section className="space-y-6">
        <Link href="/admin/wallets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm font-semibold px-1">
            <ArrowLeft className="w-4 h-4" />
            Back to accounts
        </Link>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-center gap-4 min-w-0 max-w-full">
                <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary shrink-0">
                    <CreditCard className="w-7 h-7" />
                </div>
                 <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 min-w-0">
                         <RenameWalletForm walletId={id} currentName={wallet.name} />
                         <DeleteWalletButton id={id} />
                      </div>
                      <p className="text-muted-foreground text-xs font-medium mt-1 truncate">Account ID: {wallet.id.toUpperCase()}</p>
                 </div>
            </div>
            
            <div className="w-full lg:w-auto bg-card border border-border px-6 py-5 rounded-lg flex flex-col items-start lg:items-end">
                <p className="text-xs text-muted-foreground font-semibold mb-1">Account Balance</p>
                <p className="text-3xl sm:text-4xl font-semibold text-foreground tracking-tight tabular-nums">
                    ${Number(balanceData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
                <div className="mt-3 w-full">
                    <BalanceCorrectionForm walletId={wallet.id} currentBalance={Number(balanceData?.balance || 0)} />
                </div>
            </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
            <div className="flex justify-between items-center px-2">
                <h2 className="text-xl font-semibold text-foreground flex items-center gap-3  tracking-wide">
                    <History className="w-5 h-5 text-primary" />
                    Recent Transactions
                </h2>
                <Link 
                    href={`/admin/wallets/${wallet.id}/transactions/create`}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg text-xs font-semibold   transition-all  "
                >
                    New transaction
                </Link>
            </div>

            <div className="bg-card border border-border rounded-lg overflow-hidden ">
                <div className="divide-y divide-border">
                    {transactions?.map((tx) => {
                        let txName = tx.source || 'Transfer'
                        try { txName = JSON.parse(txName).name || txName } catch { /* plain text */ }
                        return (
                        <div key={tx.id} className="p-4 sm:p-5 flex flex-row items-center justify-between hover:bg-muted/50 transition-colors group gap-3">
                            <div className="flex items-center gap-3.5 min-w-0">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-muted text-foreground'}`}>
                                    {tx.type === 'credit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-foreground text-sm md:text-base font-semibold tracking-tight truncate">{txName}</p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5 flex-wrap">
                                        <span>{new Date(tx.transaction_date).toLocaleDateString()}</span>
                                        <span className="w-1 h-1 bg-border rounded-full" />
                                        <span className="capitalize">{tx.status}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                                <p className={`text-base md:text-lg font-semibold tabular-nums text-right ${tx.type === 'credit' ? 'text-success' : 'text-foreground'}`}>
                                    {tx.type === 'credit' ? '+' : '−'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </p>
                                <div className="hidden md:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Link 
                                        href={`/admin/wallets/${wallet.id}/transactions/${tx.id}/edit`}
                                        className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
                                        aria-label="Edit transaction"
                                    >
                                        <FileText className="w-4 h-4" />
                                    </Link>
                                    <form action={deleteTransaction}>
                                        <input type="hidden" name="id" value={tx.id} />
                                        <input type="hidden" name="wallet_id" value={wallet.id} />
                                        <button type="submit" aria-label="Delete transaction" className="p-2 min-h-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                        )
                    })}
                    {transactions && transactions.length > 0 && (
                        <Link 
                            href={`/admin/wallets/${wallet.id}/history`}
                            className="block p-4 text-center text-sm font-semibold text-primary hover:bg-muted transition-colors border-t border-border"
                        >
                            View all transactions
                        </Link>
                    )}
                    {(!transactions || transactions.length === 0) && (
                        <div className="py-8 text-center text-muted-foreground text-sm">
                            No transactions yet.
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Sidebar - Members */}
        <div className="space-y-5">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2.5 px-1">
                <Shield className="w-5 h-5 text-primary" />
                Members
            </h2>
            
            <div className="bg-card border border-border rounded-lg p-5">
                <div className="relative z-10">
                    <AddMemberForm walletId={wallet.id} />
                </div>

                <div className="space-y-3 mt-6">
                    <p className="text-xs text-muted-foreground font-semibold">Current members</p>
                    {members?.map((member: any) => (
                        <div key={member.user_id} className="flex items-center justify-between p-3.5 bg-secondary border border-border rounded-lg gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 bg-card border border-border rounded-lg flex items-center justify-center text-primary shrink-0">
                                    <UserPlus className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-foreground truncate leading-tight">
                                      {member.profiles?.email || 'Pending email'}
                                    </p>
                                    <p className="text-xs text-muted-foreground capitalize mt-0.5">
                                      {member.profiles?.role === 'admin' ? 'Admin' : 'Member'}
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
