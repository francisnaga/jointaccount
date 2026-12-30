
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
    <div className="space-y-5 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground  flex items-center gap-4">
            Clients
            <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-lg text-primary text-xs  font-semibold ">Overview</div>
          </h1>
          <p className="text-muted-foreground mt-2 font-medium   text-xs ">People with access</p>
        </div>
        <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input type="text" placeholder="Search client directory..." className="w-full bg-card border border-border rounded-lg pl-12 pr-4 py-4 text-sm font-semibold text-foreground focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/40" />
        </div>
      </div>

      {/* Add User Profile Form */}
      <section className="bg-card border border-border rounded-lg p-5  relative overflow-hidden group hover:border-primary/20 transition-all">
        <div className="relative z-10">
            <h2 className="text-xl font-semibold tracking-tight mb-6 flex items-center gap-3 ">
                <UserPlus className="w-5 h-5 text-primary" />
                Onboard Client
            </h2>
            <form action={createProfile} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="group/field">
                    <label className="text-xs font-semibold   text-muted-foreground mb-2 block px-1 group-focus-within/field:text-primary transition-colors">Email</label>
                    <div className="relative">
                        <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within/field:text-primary transition-colors" />
                        <input name="userId" required placeholder="Authenticated ID" className="w-full bg-secondary border border-border rounded-lg pl-12 pr-4 py-3 text-sm font-semibold text-foreground focus:border-primary outline-none transition-all" />
                    </div>
                </div>
                <div className="group/field">
                    <label className="text-xs font-semibold   text-muted-foreground mb-2 block px-1 group-focus-within/field:text-primary transition-colors">Access level</label>
                    <select name="role" className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-sm font-semibold text-foreground focus:border-primary outline-none transition-all appearance-none cursor-pointer text-primary">
                        <option value="viewer">Account holder</option>
                        <option value="admin">System Controller</option>
                    </select>
                </div>
                <div className="flex items-end">
                    <SubmitButton 
                        loadingText="Processing..."
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold   text-xs py-4 rounded-lg  transition-all"
                    >
                        Authorize Access
                    </SubmitButton>
                </div>
            </form>
        </div>
      </section>

      <div className="bg-card border border-border rounded-lg overflow-hidden  relative">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
                <tr className="border-b border-border bg-secondary/30">
                <th className="px-8 py-6 text-[11px] font-semibold text-muted-foreground   w-1/3">Your details</th>
                <th className="px-8 py-6 text-[11px] font-semibold text-muted-foreground  ">Authorization</th>
                <th className="px-8 py-6 text-[11px] font-semibold text-muted-foreground  ">Opened</th>
                <th className="px-8 py-6 text-[11px] font-semibold text-muted-foreground   text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-border">
                {users?.map((user) => (
                <tr key={user.id} className="hover:bg-primary/[0.02] transition-colors group">
                    <td className="px-8 py-10">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-lg bg-secondary border border-border flex items-center justify-center text-primary group-hover:border-primary/50 transition-all  shrink-0">
                        <User className="w-7 h-7" />
                        </div>
                        <div className="min-w-0">
                        <p className="text-base md:text-lg font-semibold text-primary truncate max-w-[200px] lg:max-w-xs group-hover:text-foreground transition-colors">
                          {user.email || 'PENDING IDENTITY SYNC'}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-semibold   mt-2 ">
                          {user.email ? 'Validated Client Identity' : `ID: ${user.id.slice(0, 8).toUpperCase()}...`}
                        </p>
                        </div>
                    </div>
                    </td>
                    <td className="px-8 py-10">
                    <span className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg text-[11px] font-semibold   border transition-all ${
                        user.role === 'admin' 
                        ? 'bg-primary/20 text-primary border-primary/40 shadow-[0_0_20px_rgba(197,160,89,0.15)]' 
                        : 'bg-secondary text-muted-foreground border-border'
                    }`}>
                        {user.role === 'admin' ? <Shield className="w-4 h-4" /> : <Landmark className="w-4 h-4 opacity-40" />}
                        {user.role === 'admin' ? 'System Controller' : 'Executive Client'}
                    </span>
                    </td>
                    <td className="px-8 py-10">
                        <p className="text-base font-semibold text-foreground">{new Date(user.created_at).toLocaleDateString()}</p>
                        <p className="text-[11px] font-semibold text-muted-foreground   mt-1.5 ">Transaction</p>
                    </td>
                    <td className="px-8 py-8 text-right">
                        <div className="flex items-center justify-end gap-3">
                             <form action={updateUserRole}>
                                <input type="hidden" name="userId" value={user.id} />
                                <input type="hidden" name="role" value={user.role === 'admin' ? 'viewer' : 'admin'} />
                                <SubmitButton 
                                    className={`p-3 rounded-lg transition-all border border-transparent ${user.role === 'admin' ? 'text-amber-500 hover:bg-amber-500/10 hover:border-amber-500/20' : 'text-primary hover:bg-primary/10 hover:border-primary/20'}`}
                                    title={user.role === 'admin' ? 'Revoke Control Authority' : 'Provision System Access'}
                                >
                                    <Shield className="w-6 h-6" />
                                </SubmitButton>
                            </form>
                            
                            <form action={deleteUserProfile}>
                                <input type="hidden" name="userId" value={user.id} />
                                <SubmitButton 
                                    className="p-3 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/20 rounded-lg transition-all border border-transparent"
                                    title="Decommission Access"
                                >
                                    <Trash2 className="w-6 h-6" />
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
