import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import webpush from 'web-push'

export async function POST(req: Request) {
  try {
    const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    const privateVapidKey = process.env.VAPID_PRIVATE_KEY

    if (publicVapidKey && privateVapidKey) {
      webpush.setVapidDetails(
        'mailto:support@jointbank.com',
        publicVapidKey,
        privateVapidKey
      )
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Verify Admin
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { title, message, targetUserId, targetWalletId } = await req.json()
    
    // 1. Save to database notifications table
    const { data: newNotif, error: notifErr } = await supabase.from('notifications').insert({
      title,
      message,
      user_id: targetUserId || null,
      wallet_id: targetWalletId || null,
    }).select().single()

    if (notifErr) {
       console.error("DB Error saving notification:", notifErr)
       return NextResponse.json({ error: 'Failed to create notification record' }, { status: 500 })
    }

    // 2. Fetch relevant push subscriptions
    let query = supabase.from('push_subscriptions').select('*')
    if (targetUserId) {
       query = query.eq('user_id', targetUserId)
    } else if (targetWalletId) {
       // Get all user_ids in the wallet
       const { data: members } = await supabase.from('wallet_members').select('user_id').eq('wallet_id', targetWalletId)
       const userIds = members?.map(m => m.user_id) || []
       if (userIds.length > 0) {
         query = query.in('user_id', userIds)
       } else {
         // No members
         return NextResponse.json({ success: true, sent: 0 })
       }
    }
    // if neither, it's global, query all.

    const { data: subs, error: subErr } = await query
    if (subErr || !subs) {
       console.error("Fetch subs error:", subErr)
       return NextResponse.json({ success: true, sent: 0, warning: 'Failed to fetch subscriptions' })
    }

    // 3. Send Web Push
    const payload = JSON.stringify({
      title,
      body: message,
      url: '/dashboard/notifications'
    })

    let sentCount = 0
    await Promise.all(subs.map(async (sub) => {
      try {
        await webpush.sendNotification({
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth
          }
        }, payload)
        sentCount++
      } catch (e: any) {
         if (e.statusCode === 410 || e.statusCode === 404) {
           // Subscription expired or unsubscribed, delete it
           await supabase.from('push_subscriptions').delete().eq('id', sub.id)
         } else {
           console.error("Push send error for sub:", sub.id, e)
         }
      }
    }))

    return NextResponse.json({ success: true, sent: sentCount })
  } catch (err: any) {
    console.error("Send push error:", err)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
