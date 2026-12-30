import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function ViewerWalletsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  const isAdmin = profile?.role === 'admin'

  // RLS filters these queries automatically!
  const { data: wallets } = await supabase
    .from('wallets')
    .select(`
        *,
        wallet_members (count)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-4">
      <h1>All accounts</h1>
      <div className="panel divide-y divide-border">
        {wallets?.map((wallet) => (
          <Link key={wallet.id} href={`/dashboard/wallets/${wallet.id}`} className="flex justify-between gap-4 px-5 py-4 hover:bg-muted">
            <span className="min-w-0">
              <span className="block font-semibold truncate">{wallet.name} (...{wallet.id.slice(0, 8).slice(-4).toUpperCase()})</span>
              <span className="block text-sm text-muted-foreground truncate">
                {isAdmin ? `People on account: ${wallet.wallet_members?.[0]?.count || 0}` : user.email}
              </span>
            </span>
            <span className="text-primary font-semibold shrink-0">View</span>
          </Link>
        ))}
        {!wallets?.length && <p className="p-5 text-muted-foreground">You aren’t on any accounts yet. Ask an administrator to add you.</p>}
      </div>
    </div>
  )
}
