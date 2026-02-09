
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { checkAdmin } from '@/utils/supabase/auth'

export async function createProfile(formData: FormData) {
  await checkAdmin()
  const supabase = await createClient()
  const userId = formData.get('userId') as string
  const role = formData.get('role') as string

  if (!userId) throw new Error('User ID is required')

  const { error } = await supabase
    .from('profiles')
    .insert([{ id: userId, role }])

  if (error) throw new Error(error.message)
  
  revalidatePath('/admin/users')
}

export async function updateUserRole(formData: FormData) {
  await checkAdmin()
  const supabase = await createClient()
// ...
  const userId = formData.get('userId') as string
  const role = formData.get('role') as string

  if (!userId || !role) throw new Error('User ID and Role are required')

  const { error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)

  if (error) throw new Error(error.message)
  revalidatePath('/admin/users')
}

export async function deleteUserProfile(formData: FormData) {
  await checkAdmin()
  const supabase = await createClient()
  const userId = formData.get('userId') as string

  if (!userId) throw new Error('User ID is required')

  // Note: We only delete from 'profiles'. 
  // Deleting from 'auth.users' usually requires Service Role keys or Dashboard.
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', userId)

  if (error) throw new Error(error.message)
  revalidatePath('/admin/users')
}
