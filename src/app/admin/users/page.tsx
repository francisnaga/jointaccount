
import { createClient } from '@/utils/supabase/server'
import { User, Shield, Search, Trash2, UserPlus, Fingerprint, Landmark } from 'lucide-react'
import { updateUserRole, deleteUserProfile, createProfile } from './actions'
import { SubmitButton } from '@/components/SubmitButton'

export default async function UsersManagementPage() {
  const supabase = await createClient()

  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground uppercase flex items-center gap-4">
            Clients
            <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-lg text-primary text-[10px] uppercase font-bold tracking-[0.2em]">Matrix</div>
          </h1>
          <p className="text-muted-foreground mt-2 font-medium uppercase tracking-[0.4em] text-[10px] opacity-60">Authorized Client Access Directory</p>
        </div>
        <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input type="text" placeholder="Search client directory..." className="w-full bg-card border border-border rounded-xl pl-12 pr-4 py-4 text-sm font-bold text-foreground focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/40" />
        </div>
      </div>

      {/* Add User Profile Form */}
      <section className="bg-card border border-border rounded-3xl p-8 shadow-xl relative overflow-hidden group hover:border-primary/20 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full -mr-10 -mt-10" />
        <div className="relative z-10">
            <h2 className="text-xl font-bold tracking-tight mb-6 flex items-center gap-3 uppercase">
                <UserPlus className="w-5 h-5 text-primary" />
                Onboard Client
            </h2>
            <form action={createProfile} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="group/field">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2 block px-1 group-focus-within/field:text-primary transition-colors">Client Identity Key</label>
                    <div className="relative">
                        <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within/field:text-primary transition-colors" />
                        <input name="userId" required placeholder="Authenticated ID" className="w-full bg-secondary border border-border rounded-xl pl-12 pr-4 py-3 text-sm font-bold text-foreground focus:border-primary outline-none transition-all" />
                    </div>
                </div>
                <div className="group/field">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2 block px-1 group-focus-within/field:text-primary transition-colors">Access Tier</label>
                    <select name="role" className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-sm font-bold text-foreground focus:border-primary outline-none transition-all appearance-none cursor-pointer text-primary">
                        <option value="viewer">Executive Client</option>
                        <option value="admin">System Controller</option>
                    </select>
                </div>
                <div className="flex items-end">
                    <SubmitButton 
                        loadingText="Processing..."
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-widest text-[10px] py-4 rounded-xl shadow-lg transition-all"
                    >
                        Authorize Access
                    </SubmitButton>
                </div>
            </form>
        </div>
      </section>

      <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-2xl relative">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
                <tr className="border-b border-border">
                <th className="px-8 py-6 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.4em]">Identity</th>
                <th className="px-8 py-6 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.4em]">Authorization Tier</th>
                <th className="px-8 py-6 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.4em]">Onboarded</th>
                <th className="px-8 py-6 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.4em] text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-border">
                {users?.map((user) => (
                <tr key={user.id} className="hover:bg-primary/[0.02] transition-colors group">
                    <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-secondary border border-border flex items-center justify-center text-muted-foreground group-hover:border-primary transition-all">
                        <User className="w-6 h-6" />
                        </div>
                        <div>
                        <p className="text-sm font-bold text-foreground">{user.id.slice(0, 12)}...</p>
                        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-[0.1em] mt-1 opacity-60">Verified Identity</p>
                        </div>
                    </div>
                    </td>
                    <td className="px-8 py-6">
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest border ${
                        user.role === 'admin' 
                        ? 'bg-primary/10 text-primary border-primary/20' 
                        : 'bg-secondary text-muted-foreground border-border'
                    }`}>
                        {user.role === 'admin' && <Shield className="w-3 h-3" />}
                        {user.role === 'admin' ? 'Controller' : 'Executive'}
                    </span>
                    </td>
                    <td className="px-8 py-6">
                        <p className="text-sm font-bold text-foreground">{new Date(user.created_at).toLocaleDateString()}</p>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5 opacity-40">Entry Established</p>
                    </td>
                    <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                             <form action={updateUserRole}>
                                <input type="hidden" name="userId" value={user.id} />
                                <input type="hidden" name="role" value={user.role === 'admin' ? 'viewer' : 'admin'} />
                                <SubmitButton 
                                    className={`p-2.5 rounded-lg transition-all ${user.role === 'admin' ? 'text-amber-600 hover:bg-amber-600/10' : 'text-primary hover:bg-primary/10'}`}
                                    title={user.role === 'admin' ? 'Revoke Access' : 'Authorize Admin'}
                                >
                                    <Shield className="w-5 h-5" />
                                </SubmitButton>
                            </form>
                            
                            <form action={deleteUserProfile}>
                                <input type="hidden" name="userId" value={user.id} />
                                <SubmitButton 
                                    className="p-2.5 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                    title="Delete Profile"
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
