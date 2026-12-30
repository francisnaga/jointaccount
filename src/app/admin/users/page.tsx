
import { createClient } from '@/utils/supabase/server'
import { User, Shield, Search, Trash2, UserPlus, Fingerprint, Landmark } from '@/components/icons'
import { updateUserRole, deleteUserProfile, createProfile } from './actions'
import { SubmitButton } from '@/components/SubmitButton'

export default async function UsersManagementPage() {
  const supabase = await createClient()

  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-5 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Clients</h1>
          <p className="text-muted-foreground mt-1 text-sm">People with access to accounts</p>
        </div>
        <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input type="text" placeholder="Search client directory..." className="w-full bg-card border border-border rounded-lg pl-12 pr-4 py-4 text-sm font-semibold text-foreground focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/40" />
        </div>
      </div>

      {/* Add User Profile Form */}
      <section className="bg-card border border-border rounded-lg p-5  relative overflow-hidden group hover:border-primary/20 transition-all">
        <div className="relative z-10">
            <h2 className="text-lg font-semibold tracking-tight mb-5 flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-primary" />
                Add user
            </h2>
            <form action={createProfile} className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="group/field">
                    <label className="text-xs font-semibold text-muted-foreground mb-2 block">User ID</label>
                    <div className="relative">
                        <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input name="userId" required placeholder="Supabase user UUID" className="w-full bg-secondary border border-border rounded-lg pl-11 pr-4 py-3 text-sm text-foreground focus:border-primary outline-none transition-colors" />
                    </div>
                </div>
                <div className="group/field">
                    <label className="text-xs font-semibold text-muted-foreground mb-2 block">Access level</label>
                    <select name="role" className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-sm font-semibold text-foreground focus:border-primary outline-none transition-colors cursor-pointer">
                        <option value="viewer">Member</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
                <div className="flex items-end">
                    <SubmitButton 
                        loadingText="Adding…"
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm py-3 rounded-md transition-colors"
                    >
                        Add user
                    </SubmitButton>
                </div>
            </form>
        </div>
      </section>

      <div className="bg-card border border-border rounded-lg overflow-hidden  relative">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
                <tr className="border-b border-border bg-secondary/50">
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground w-1/3">User</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground">Role</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground">Joined</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-border">
                {users?.map((user) => (
                <tr key={user.id} className="hover:bg-primary/[0.02] transition-colors group">
                    <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-secondary border border-border flex items-center justify-center text-primary shrink-0">
                        <User className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                        <p className="text-sm md:text-base font-semibold text-foreground truncate max-w-[240px] lg:max-w-xs">
                          {user.email || 'Pending email'}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {`ID: ${user.id.slice(0, 8).toUpperCase()}`}
                        </p>
                        </div>
                    </div>
                    </td>
                    <td className="px-6 py-5">
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold border ${
                        user.role === 'admin' 
                        ? 'bg-primary/10 text-primary border-primary/30' 
                        : 'bg-secondary text-muted-foreground border-border'
                    }`}>
                        {user.role === 'admin' ? <Shield className="w-3.5 h-3.5" /> : <Landmark className="w-3.5 h-3.5 opacity-60" />}
                        {user.role === 'admin' ? 'Admin' : 'Member'}
                    </span>
                    </td>
                    <td className="px-6 py-5">
                        <p className="text-sm font-semibold text-foreground">{new Date(user.created_at).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                             <form action={updateUserRole}>
                                <input type="hidden" name="userId" value={user.id} />
                                <input type="hidden" name="role" value={user.role === 'admin' ? 'viewer' : 'admin'} />
                                <SubmitButton 
                                    className={`p-2.5 rounded-md transition-colors border border-transparent ${user.role === 'admin' ? 'text-amber-600 hover:bg-amber-500/10 hover:border-amber-500/20' : 'text-primary hover:bg-primary/10 hover:border-primary/20'}`}
                                    title={user.role === 'admin' ? 'Change to Member' : 'Make Admin'}
                                >
                                    <Shield className="w-5 h-5" />
                                </SubmitButton>
                            </form>
                            
                            <form action={deleteUserProfile}>
                                <input type="hidden" name="userId" value={user.id} />
                                <SubmitButton 
                                    className="p-2.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/20 rounded-md transition-colors border border-transparent"
                                    title="Remove user"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </SubmitButton>
                            </form>
                        </div>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  )
}
