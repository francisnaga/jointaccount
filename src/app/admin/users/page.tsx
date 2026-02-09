
import { createClient } from '@/utils/supabase/server'
import { User, Shield, Search, Trash2, UserPlus, Fingerprint } from 'lucide-react'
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
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase italic flex items-center gap-4">
            Registry
            <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-500 text-[10px] uppercase font-black tracking-[0.2em] animate-pulse">Live</div>
          </h1>
          <p className="text-emerald-500/60 mt-2 font-black uppercase tracking-[0.3em] text-[10px]">Access Control Matrix</p>
        </div>
        <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
            <input type="text" placeholder="Search entries..." className="w-full bg-card border border-border rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-foreground focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all placeholder:text-muted-foreground/40" />
        </div>
      </div>

      {/* Add User Profile Form */}
      <section className="bg-card border border-border rounded-[2rem] p-8 shadow-xl relative overflow-hidden group hover:border-emerald-500/30 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[40px] rounded-full -mr-10 -mt-10" />
        <div className="relative z-10">
            <h2 className="text-xl font-black tracking-tight mb-6 flex items-center gap-3">
                <UserPlus className="w-5 h-5 text-emerald-500" />
                Initialize Profile
            </h2>
            <form action={createProfile} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="group/field">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block px-1 group-focus-within/field:text-emerald-500 transition-colors">Supabase User ID</label>
                    <div className="relative">
                        <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within/field:text-emerald-500 transition-colors" />
                        <input name="userId" required placeholder="Paste Auth ID" className="w-full bg-secondary border border-border rounded-xl pl-12 pr-4 py-3 text-sm font-bold text-foreground focus:border-emerald-500 outline-none transition-all" />
                    </div>
                </div>
                <div className="group/field">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block px-1 group-focus-within/field:text-emerald-500 transition-colors">Access Level</label>
                    <select name="role" className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-sm font-bold text-foreground focus:border-emerald-500 outline-none transition-all appearance-none cursor-pointer">
                        <option value="viewer">Standard Viewer</option>
                        <option value="admin">System Admin</option>
                    </select>
                </div>
                <div className="flex items-end">
                    <SubmitButton 
                        loadingText="Commiting..."
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black uppercase tracking-widest text-[10px] py-3.5 rounded-xl shadow-lg shadow-emerald-500/20"
                    >
                        Commit to Registry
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
                <th className="px-8 py-6 text-[10px] font-black text-emerald-500/60 uppercase tracking-[0.3em]">Profile</th>
                <th className="px-8 py-6 text-[10px] font-black text-emerald-500/60 uppercase tracking-[0.3em]">Authorization</th>
                <th className="px-8 py-6 text-[10px] font-black text-emerald-500/60 uppercase tracking-[0.3em]">Registered</th>
                <th className="px-8 py-6 text-[10px] font-black text-emerald-500/60 uppercase tracking-[0.3em] text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-border">
                {users?.map((user) => (
                <tr key={user.id} className="hover:bg-emerald-500/5 transition-colors group">
                    <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-secondary border border-border flex items-center justify-center text-muted-foreground group-hover:border-emerald-500/50 transition-all">
                        <User className="w-6 h-6" />
                        </div>
                        <div>
                        <p className="text-sm font-black text-foreground">{user.id.slice(0, 12)}...</p>
                        <p className="text-[10px] text-emerald-500/40 font-black uppercase tracking-widest mt-1">Authorized Entity</p>
                        </div>
                    </div>
                    </td>
                    <td className="px-8 py-6">
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                        user.role === 'admin' 
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                        : 'bg-secondary text-muted-foreground border-border'
                    }`}>
                        {user.role === 'admin' && <Shield className="w-3 h-3 animate-pulse" />}
                        {user.role}
                    </span>
                    </td>
                    <td className="px-8 py-6">
                        <p className="text-sm font-black text-foreground">{new Date(user.created_at).toLocaleDateString()}</p>
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-0.5 opacity-40">Entry Time</p>
                    </td>
                    <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                             <form action={updateUserRole}>
                                <input type="hidden" name="userId" value={user.id} />
                                <input type="hidden" name="role" value={user.role === 'admin' ? 'viewer' : 'admin'} />
                                <SubmitButton 
                                    className={`p-2.5 rounded-xl transition-all ${user.role === 'admin' ? 'text-amber-500 hover:bg-amber-500/10' : 'text-emerald-500 hover:bg-emerald-500/10'}`}
                                    title={user.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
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
