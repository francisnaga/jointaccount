
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { checkAdmin } from '@/utils/supabase/auth'

export async function createWallet(formData: FormData) {
  const supabase = await createClient()
  const name = formData.get('name') as string
  
  if (!name) {
    throw new Error('Name is required')
  }

  const user = await checkAdmin()

  // 1. Create Wallet
  const { data: wallet, error: walletError } = await supabase
    .from('wallets')
    .insert({ name, created_by: user.id })
    .select()
    .single()

  if (walletError) {
    throw new Error(walletError.message)
  }

  // 2. Add Admin as Member (Required for them to see it in views/dashboard)
  const { error: memberError } = await supabase
    .from('wallet_members')
    .insert({ wallet_id: wallet.id, user_id: user.id })

  if (memberError) {
     // potential cleanup if transaction fails
  }

  revalidatePath('/admin/wallets')
  redirect('/admin/wallets')
}

export async function deleteWallet(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  await checkAdmin()
    if (!id) throw new Error('ID is required')

    const { error } = await supabase.from('wallets').delete().eq('id', id)

    if (error) throw new Error(error.message)
    revalidatePath('/admin/wallets')
}

export async function updateWallet(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string
  const name = formData.get('name') as string

  await checkAdmin()
  
  if (!id || !name) {
    throw new Error('ID and Name are required')
  }

  const { error } = await supabase
    .from('wallets')
    .update({ name })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/admin/wallets')
  revalidatePath(`/admin/wallets/${id}`)
  revalidatePath('/dashboard')
}
