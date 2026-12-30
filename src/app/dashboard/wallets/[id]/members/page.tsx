import { createClient } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Users, ShieldCheck, ChevronRight } from '@/components/icons'

export default async function AccountMembersPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  // 1. Get Wallet
  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('id', id)
    .single()

  if (!wallet) notFound()

  // 2. Get current user profile
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
    
  const isAdmin = profile?.role === 'admin'

  // 3. Get Members
  const { data: membersData } = await supabase
    .from('wallet_members')
    .select('user_id, joined_at, profiles(email, full_name, username)')
    .eq('wallet_id', id)

  // Map members to Manager/Viewer (Admin is Manager, others Viewer)
  // Actually, we can just say the Wallet Creator (Admin) is Manager, everyone else is Viewer.
  const managerId = wallet.created_by
  const manager = membersData?.find(m => m.user_id === managerId)
  const viewers = membersData?.filter(m => m.user_id !== managerId)

  return (
    <div className="max-w-lg mx-auto pb-12">
      {/* Header */}
      <header className="px-1 py-3 flex items-center justify-between border-b border-border mb-4">
         <Link href={`/dashboard/wallets/${wallet.id}`} aria-label="Back to account" className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-muted text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
         </Link>
         <div className="flex flex-col items-center">
            <h1 className="text-base font-semibold text-foreground">{isAdmin ? 'Account Members' : 'Account Email'}</h1>
         </div>
         <div className="w-10" />
      </header>

      <div className="px-5 py-6 space-y-5">
        {!isAdmin ? (
          <div className="bg-card border border-border rounded-lg p-4 space-y-1">
            <p className="text-xs font-semibold text-muted-foreground">Account email</p>
            <p className="text-sm font-semibold text-foreground break-all">{user.email || 'No email on file'}</p>
          </div>
        ) : (
        <>
        {/* Manager Section */}
        <div className="space-y-4">
           <h3 className="text-xs font-semibold   text-muted-foreground ml-2">Manager (Full Access)</h3>
           <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                    <ShieldCheck className="w-6 h-6" />
                 </div>
                 <div>
                    <p className="font-semibold text-foreground text-sm">
                        {(manager?.profiles as any)?.full_name || (manager?.profiles as any)?.username || (manager?.profiles as any)?.email?.split('@')[0]} {isAdmin && "(You)"}
                    </p>
                    <p className="text-xs text-muted-foreground">{(manager?.profiles as any)?.email}</p>
                 </div>
              </div>
           </div>
        </div>

        {/* Viewers Section */}
        <div className="space-y-4">
           <h3 className="text-xs font-semibold   text-muted-foreground ml-2">Viewers (Read Only)</h3>
           <div className="space-y-3">
              {viewers?.map(v => (
                 <div key={v.user_id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between group cursor-pointer hover:border-primary/30 transition-colors">
                    <div className="flex items-center gap-4">
                       <div className="w-11 h-11 bg-muted rounded-full flex items-center justify-center text-foreground shrink-0">
                          <Users className="w-5 h-5" />
                       </div>
                       <div>
                          <p className="font-semibold text-foreground text-sm">
                             {(v.profiles as any)?.full_name || (v.profiles as any)?.username || (v.profiles as any)?.email?.split('@')[0]} {!isAdmin && "(You)"}
                          </p>
                          <p className="text-xs text-muted-foreground">{(v.profiles as any)?.email}</p>
                       </div>
                    </div>
                    {isAdmin && (
                        <ChevronRight className="w-5 h-5 text-muted-foreground  group-hover:opacity-100 group-hover:text-primary transition-all" />
                    )}
                 </div>
              ))}
              
              {(!viewers || viewers.length === 0) && (
                 <div className="p-6 text-center border border-dashed border-border rounded-lg">
                    <p className="text-sm font-semibold text-muted-foreground ">No viewers added yet.</p>
                 </div>
              )}
           </div>
        </div>

        {/* Footer info */}
        <div className="text-center mt-8">
           <p className="text-xs   font-semibold text-muted-foreground/50">Only the manager can make changes to the account.</p>
        </div>
        </>
        )}
      </div>
    </div>
  )
}
