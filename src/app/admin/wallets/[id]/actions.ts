
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { checkAdmin } from '@/utils/supabase/auth'

export async function addMember(prevState: any, formData: FormData) {
  await checkAdmin()
  const supabase = await createClient()
  const email = formData.get('email') as string
  const walletId = formData.get('wallet_id') as string

  if (!email || !walletId) return { error: 'Email and Wallet ID are required' }

  // RPC call to get user ID by email
  const { data: userId, error: lookupError } = await supabase.rpc('get_user_id_by_email', { email })
  
  if (lookupError || !userId) {
      return { error: 'User not found or you do not have permission to look them up.' }
  }

  // Check if already a member
  const { data: existingMember } = await supabase
    .from('wallet_members')
    .select()
    .eq('wallet_id', walletId)
    .eq('user_id', userId)
    .single()

  if (existingMember) {
    return { error: 'User is already a member of this wallet' }
  }

  const { error } = await supabase
    .from('wallet_members')
    .insert({ wallet_id: walletId, user_id: userId })

  if (error) return { error: error.message }
  
  revalidatePath(`/admin/wallets/${walletId}`)
  return { success: true }
}

export async function createTransaction(formData: FormData) {
    const supabase = await createClient()
    const walletId = formData.get('wallet_id') as string
    const amount = formData.get('amount')
    const type = formData.get('type')
    const status = formData.get('status')
    const source = formData.get('source')
    const date = formData.get('date')

    if (!walletId || !amount || !type || !status) throw new Error('Missing fields')
    
    const user = await checkAdmin()
    const { error } = await supabase.from('transactions').insert({
        wallet_id: walletId,
        amount: Number(amount),
        type,
        status,
        source,
        transaction_date: date ? new Date(date as string).toISOString() : new Date().toISOString(),
        created_by: user.id
    })

    if (error) throw new Error(error.message)
    revalidatePath(`/admin/wallets/${walletId}`)
    redirect(`/admin/wallets/${walletId}`)
}

export async function updateTransaction(formData: FormData) {
    const supabase = await createClient()
    const id = formData.get('id') as string
    const walletId = formData.get('wallet_id') as string
    const amount = formData.get('amount')
    const type = formData.get('type')
    const status = formData.get('status')
    const source = formData.get('source')
    const date = formData.get('date')

    await checkAdmin()
    if (!id || !walletId) throw new Error('ID and Wallet ID required')

    const { error } = await supabase
        .from('transactions')
        .update({
            amount: Number(amount),
            type,
            status,
            source,
            transaction_date: date ? new Date(date as string).toISOString() : undefined
        })
        .eq('id', id)

    if (error) throw new Error(error.message)
    revalidatePath(`/admin/wallets/${walletId}`)
    redirect(`/admin/wallets/${walletId}`)
}

export async function correctBalance(formData: FormData) {
    const user = await checkAdmin()
    const supabase = await createClient()
    const walletId = formData.get('wallet_id') as string
    const targetBalance = Number(formData.get('target_balance'))
    
    if (!walletId || isNaN(targetBalance)) throw new Error('Valid Wallet ID and Target Balance required')

    // 1. Get current balance
    const { data: current } = await supabase
        .from('wallet_balance_view')
        .select('balance')
        .eq('wallet_id', walletId)
        .single()
    
    const currentBalance = Number(current?.balance || 0)
    const difference = targetBalance - currentBalance

    if (difference === 0) return { success: true }

    // 2. Add adjustment transaction
    const { error } = await supabase.from('transactions').insert({
        wallet_id: walletId,
        amount: Math.abs(difference),
        type: difference > 0 ? 'credit' : 'debit',
        status: 'completed',
        source: 'ADMIN BALANCE CORRECTION',
        transaction_date: new Date().toISOString(),
        created_by: user.id
    })

    if (error) throw new Error(error.message)
    revalidatePath(`/admin/wallets/${walletId}`)
    return { success: true }
}

export async function deleteTransaction(formData: FormData) {
    await checkAdmin()
    const supabase = await createClient()
    const id = formData.get('id') as string
    const walletId = formData.get('wallet_id') as string

    if (!id) throw new Error('ID is required')

    const { error } = await supabase.from('transactions').delete().eq('id', id)
    if (error) throw new Error(error.message)
    revalidatePath(`/admin/wallets/${walletId}`)
}
