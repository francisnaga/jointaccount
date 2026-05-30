import { createClient } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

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
    <div className="max-w-[500px] mx-auto min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="px-5 py-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-50 border-b border-border">
         <Link href={`/dashboard/wallets/${wallet.id}`} className="p-2 -ml-2 rounded-full hover:bg-secondary/10 text-foreground transition-colors">
            <ArrowLeft className="w-6 h-6" />
         </Link>
         <div className="flex flex-col items-center">
            <h1 className="text-sm font-bold text-foreground">Account Settings</h1>
         </div>
         <div className="w-10" />
      </header>

      <div className="px-5 py-6 space-y-8">
        
        <div className="space-y-6">
           <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
              <div>
                 <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Account Name</p>
                 <p className="font-bold text-foreground text-sm">{wallet.name}</p>
              </div>
              <div>
                 <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Account Type</p>
                 <p className="font-bold text-foreground text-sm">Joint Checking</p>
              </div>
              <div className="pt-4 border-t border-border">
                 <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Account Number</p>
                 <p className="font-mono text-foreground font-medium text-sm tracking-widest">1234 5678 9012 3456</p>
              </div>
           </div>
        </div>

        {isAdmin && (
            <div className="pt-8 text-center">
               <button className="text-sm font-bold text-destructive hover:underline transition-all">
                  Close Account
               </button>
            </div>
        )}
      </div>
    </div>
  )
}
