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

export async function sendAnnouncement({
  title,
  message,
  targetUserId,
  targetWalletId,
}: {
  title: string
  message: string
  targetUserId?: string
  targetWalletId?: string
}) {
  try {
    const supabaseServer = await createServerClient()
    const { data: { user: adminUser } } = await supabaseServer.auth.getUser()
    if (!adminUser) return { error: 'Unauthorized' }

    const { data: profile } = await supabaseServer.from('profiles').select('role').eq('id', adminUser.id).single()
    if (profile?.role !== 'admin') return { error: 'Forbidden: Only admins can send announcements.' }

    // 1. Save to notifications table
    const { error: notifErr } = await supabaseServer.from('notifications').insert({
      title,
      message,
      user_id: targetUserId || null,
      wallet_id: targetWalletId || null,
    })
    if (notifErr) return { error: 'Failed to save notification: ' + notifErr.message }

    // 2. Fetch relevant push subscriptions
    let userIds: string[] = []
    if (targetUserId) {
      userIds = [targetUserId]
    } else if (targetWalletId) {
      const { data: members } = await supabaseServer.from('wallet_members').select('user_id').eq('wallet_id', targetWalletId)
      userIds = members?.map((m: any) => m.user_id) || []
    }
    // if no target = global, fetch all subscriptions

    let subsQuery = supabaseServer.from('push_subscriptions').select('*')
    if (userIds.length > 0) {
      subsQuery = subsQuery.in('user_id', userIds)
    } else if (targetUserId || targetWalletId) {
      // specific target but no members found
      return { success: true, sent: 0 }
    }

    const { data: subs } = await subsQuery
    if (!subs || subs.length === 0) return { success: true, sent: 0 }

    // 3. Send web push
    const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    const privateVapidKey = process.env.VAPID_PRIVATE_KEY
    if (!publicVapidKey || !privateVapidKey) return { error: 'Push keys not configured on server.' }

    const webpush = (await import('web-push')).default
    webpush.setVapidDetails('mailto:support@jointbank.com', publicVapidKey, privateVapidKey)

    const payload = JSON.stringify({ title, body: message, url: '/dashboard/notifications' })

    let sentCount = 0
    await Promise.all(subs.map(async (sub: any) => {
      try {
        await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload)
        sentCount++
      } catch (e: any) {
        if (e.statusCode === 410 || e.statusCode === 404) {
          await supabaseServer.from('push_subscriptions').delete().eq('id', sub.id)
        }
      }
    }))

    return { success: true, sent: sentCount }
  } catch (err: any) {
    console.error("sendAnnouncement exception:", err)
    return { error: err.message || 'An unexpected error occurred.' }
  }
}
