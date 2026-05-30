import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing environment variables")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function main() {
  console.log("=== USERS ===")
  const { data: users } = await supabase.auth.admin.listUsers()
  console.log(users.users.map(u => ({ id: u.id, email: u.email })))

  console.log("\n=== PROFILES ===")
  const { data: profiles } = await supabase.from('profiles').select('*')
  console.log(profiles)

  console.log("\n=== WALLETS ===")
  const { data: wallets } = await supabase.from('wallets').select('*')
  console.log(wallets)

  console.log("\n=== WALLET MEMBERS ===")
  const { data: members } = await supabase.from('wallet_members').select('*')
  console.log(members)
}

main()
