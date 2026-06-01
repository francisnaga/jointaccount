'use server'

import { createClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/utils/supabase/server'

export async function inviteUserToWallet(email: string, walletId: string) {
  try {
    // 1. Verify caller is Admin
    const supabaseServer = await createServerClient()
    const { data: { user: adminUser } } = await supabaseServer.auth.getUser()
    if (!adminUser) return { error: 'Unauthorized' }

    const { data: profile } = await supabaseServer
      .from('profiles')
      .select('role')
      .eq('id', adminUser.id)
      .single()

    if (profile?.role !== 'admin') {
      return { error: 'Only administrators can invite users.' }
    }

    // 2. Setup Admin client to bypass broken email links
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !supabaseServiceKey) return { error: 'Server configuration missing supabase keys.' }
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

    // 3. Check if user already exists
    let targetUserId: string | null = null
    let tempPassword = ''
    let isNewUser = false
    const { data: existingUserId } = await supabaseServer.rpc('get_user_id_by_email', { email })

    if (existingUserId) {
      targetUserId = existingUserId
    } else {
      // 4. User doesn't exist, create them with admin API to bypass email confirmation link issues
      tempPassword = Math.random().toString(36).slice(-8) + 'A1!'
      const { data: signUpData, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
      })

      if (signUpError) {
        return { error: 'Failed to create account for invited user: ' + signUpError.message }
      }
      
      targetUserId = signUpData.user.id
      isNewUser = true
    }

    if (!targetUserId) {
       return { error: 'Could not resolve user ID for the invitation.' }
    }

    // Explicitly update the profiles table with the email since the trigger might not have done it
    await supabaseAdmin.from('profiles').update({ email }).eq('id', targetUserId)

    // 5. Add to wallet_members using the Admin's authenticated server client
    const { error: memberError } = await supabaseServer
      .from('wallet_members')
      .upsert({
        wallet_id: walletId,
        user_id: targetUserId,
      }, { onConflict: 'wallet_id,user_id' })

    if (memberError) {
      return { error: 'Failed to add user to joint account: ' + memberError.message }
    }

    return { 
      success: true, 
      message: 'User successfully invited and added to the joint account.',
      isNewUser,
      tempPassword
    }
  } catch (err: any) {
    console.error("inviteUserToWallet exception:", err)
    return { error: err.message || 'An unexpected error occurred during invitation.' }
  }
}

export async function resetUserPassword(userId: string) {
  try {
    // 1. Verify caller is Admin
    const supabaseServer = await createServerClient()
    const { data: { user: adminUser } } = await supabaseServer.auth.getUser()
    if (!adminUser) return { error: 'Unauthorized' }

    const { data: profile } = await supabaseServer
      .from('profiles')
      .select('role')
      .eq('id', adminUser.id)
      .single()

    if (profile?.role !== 'admin') {
      return { error: 'Only administrators can reset passwords.' }
    }

    // 2. Setup Admin client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

    // 3. Generate new temp password
    const tempPassword = Math.random().toString(36).slice(-8) + 'R2@'

    // 4. Update the user
    const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: tempPassword,
    })

    if (error) {
      return { error: 'Failed to reset password: ' + error.message }
    }

    return { success: true, newPass: tempPassword }
  } catch (err: any) {
    console.error("resetUserPassword exception:", err)
    return { error: err.message || 'An unexpected error occurred during password reset.' }
  }
}

export async function promoteToAdmin(userId: string) {
  try {
    const supabaseServer = await createServerClient()
    const { data: { user: adminUser } } = await supabaseServer.auth.getUser()
    if (!adminUser) return { error: 'Unauthorized' }

    const { data: profile } = await supabaseServer
      .from('profiles')
      .select('role')
      .eq('id', adminUser.id)
      .single()

    if (profile?.role !== 'admin') {
      return { error: 'Only administrators can promote other users.' }
    }

    // Use service role to update the profile role
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !supabaseServiceKey) return { error: 'Server configuration missing supabase keys.' }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)
    const { error } = await supabaseAdmin.from('profiles').update({ role: 'admin' }).eq('id', userId)

    if (error) {
      return { error: 'Failed to promote user: ' + error.message }
    }

    return { success: true }
  } catch (err: any) {
    console.error("promoteToAdmin exception:", err)
    return { error: err.message || 'An unexpected error occurred during promotion.' }
  }
}
