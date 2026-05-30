'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Plus, Briefcase, ChevronRight, Loader2 } from 'lucide-react'
import Link from 'next/link'

export default function JointAccountsPage() {
  const supabase = createClient()
  const router = useRouter()
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAccounts() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      // Fetch wallets managed by this admin
      const { data } = await supabase
        .from('wallets')
        .select('*')
        .eq('created_by', user.id)
        .order('created_at', { ascending: false })

      setAccounts(data || [])
      setLoading(false)
    }

    fetchAccounts()
  }, [router, supabase])

  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-bottom-4 pb-24">
      <div className="flex items-center justify-between mb-8">
        <div>
           <h1 className="font-bold text-foreground text-2xl mb-1">Joint Accounts</h1>
           <p className="text-sm text-muted-foreground">Manage all your shared finances</p>
        </div>
        <Link 
          href="/dashboard/create-account"
          className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:-translate-y-1 transition-all active:scale-95"
        >
           <Plus className="w-6 h-6" />
        </Link>
      </div>

      {loading ? (
         <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : accounts.length === 0 ? (
         <div className="text-center bg-card border border-border rounded-3xl p-8 mt-4">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
               <Briefcase className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-lg mb-2">No Accounts Found</h3>
            <p className="text-sm text-muted-foreground mb-6">You haven't created any joint accounts yet.</p>
            <Link href="/dashboard/create-account" className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold inline-block">
               Create First Account
            </Link>
         </div>
      ) : (
         <div className="space-y-4">
            {accounts.map(account => (
               <Link 
                 href={`/dashboard/accounts/${account.id}`} 
                 key={account.id}
                 className="block bg-card border border-border p-5 rounded-3xl hover:border-primary/50 transition-colors group"
               >
                  <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                           <Briefcase className="w-6 h-6" />
                        </div>
                        <div>
                           <h3 className="font-bold text-foreground">{account.name}</h3>
                           <p className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">Joint Account</p>
                        </div>
                     </div>
                     <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  
                  <div className="pt-4 border-t border-border flex justify-between items-center text-sm">
                     <span className="text-muted-foreground font-medium">Created</span>
                     <span className="font-semibold text-foreground">
                        {new Date(account.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                     </span>
                  </div>
               </Link>
            ))}
         </div>
      )}
    </div>
  )
}
