import { createClient } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from '@/components/icons'

export default async function AccountSettingsPage({ params }: { params: Promise<{ id: string }> }) {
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

  return (
    <div className="max-w-lg mx-auto pb-12">
      {/* Header */}
      <header className="px-1 py-3 flex items-center justify-between border-b border-border mb-4">
         <Link href={`/dashboard/wallets/${wallet.id}`} aria-label="Back to account" className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-muted text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
         </Link>
         <div className="flex flex-col items-center">
            <h1 className="text-base font-semibold text-foreground">Account Settings</h1>
         </div>
         <div className="w-10" />
      </header>

      <div className="px-5 py-6 space-y-5">
        
        <div className="space-y-6">
           <div className="bg-card border border-border rounded-lg p-6 space-y-6">
              <div>
                 <p className="text-xs text-muted-foreground font-semibold  tracking-wider mb-1">Account Name</p>
                 <p className="font-semibold text-foreground text-sm">{wallet.name}</p>
              </div>
              <div>
                 <p className="text-xs text-muted-foreground font-semibold  tracking-wider mb-1">Account Type</p>
                 <p className="font-semibold text-foreground text-sm">Joint Checking</p>
              </div>
              <div className="pt-4 border-t border-border">
                 <p className="text-xs text-muted-foreground font-semibold  tracking-wider mb-1">Account Number</p>
                 <p className="font-mono text-foreground font-medium text-sm ">1234 5678 9012 3456</p>
              </div>
           </div>
        </div>

        {isAdmin && (
            <div className="pt-8 text-center">
               <button className="text-sm font-semibold text-destructive hover:underline transition-all">
                  Close Account
               </button>
            </div>
        )}
      </div>
    </div>
  )
}
