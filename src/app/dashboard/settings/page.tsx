import { createClient } from '@/utils/supabase/server'
import { User, Bell, Shield, Palette, Sparkles, LogOut, ExternalLink } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeToggle'
import Link from 'next/link'
import { updateProfile, signOutAction } from './actions'
import { SubmitButton } from '@/components/SubmitButton'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default async function SettingsPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-20 px-4 md:px-0">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground ">Settings</h1>
        <p className="text-muted-foreground font-medium   text-sm ">System & Identity Configuration</p>
      </div>

      <div className="grid gap-8">
        {/* Profile Card */}
        <Card className="border-border rounded-lg overflow-hidden  relative group hover:border-primary/30 transition-all">
            <CardHeader className="flex flex-row items-center gap-6 mb-4">
                <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary  shrink-0">
                    <User className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                    <CardTitle className="text-2xl font-semibold tracking-tight text-foreground ">Profile</CardTitle>
                    <CardDescription className="text-sm text-muted-foreground font-semibold   ">Account details</CardDescription>
                </div>
            </CardHeader>
            
            <CardContent>
                <form action={updateProfile} className="space-y-5">
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="group/field space-y-2">
                            <label className="text-sm font-semibold   text-muted-foreground ml-1 group-focus-within/field:text-primary transition-colors ">Full Name</label>
                            <Input 
                                name="full_name"
                                type="text" 
                                defaultValue={profile?.full_name || ''}
                                placeholder="Authorized Identity" 
                                className="bg-secondary border-border h-12 font-semibold px-5"
                            />
                        </div>
                        <div className="group/field space-y-2">
                            <label className="text-sm font-semibold   text-muted-foreground ml-1 group-focus-within/field:text-primary transition-colors ">Username</label>
                            <Input 
                                name="username"
                                type="text" 
                                defaultValue={profile?.username || ''}
                                placeholder="@handle" 
                                className="bg-secondary border-border h-12 font-semibold px-5"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-sm font-semibold   text-muted-foreground ml-1  flex items-center justify-between">
                            Verified Email
                            <span className="px-2 py-0.5 bg-primary/10 border border-primary/20 rounded-md text-xs font-semibold  text-primary ">
                                Authenticated
                            </span>
                        </label>
                        <Input 
                            type="email" 
                            disabled 
                            value={user.email} 
                            className="bg-background border-border h-12 font-semibold opacity-50 cursor-not-allowed"
                        />
                    </div>

                    <SubmitButton 
                        loadingText="Updating Profile..."
                        className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 py-6 rounded-lg text-sm font-semibold     h-auto"
                    >
                        Update Profile
                    </SubmitButton>
                </form>
            </CardContent>
        </Card>

        {/* Customization Grid */}
        <div className="grid md:grid-cols-2 gap-8">
            {/* Appearance */}
            <Card className="border-border rounded-lg  relative overflow-hidden">
                <CardHeader className="flex flex-row items-center gap-4 relative z-10">
                    <div className="w-10 h-10 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary shrink-0">
                        <Palette className="w-5 h-5 opacity-70" />
                    </div>
                    <CardTitle className="text-sm text-foreground  ">Visual Style</CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-6 relative z-10">
                    <div className="space-y-3">
                        <label className="text-sm font-semibold   text-muted-foreground block ">Theme</label>
                        <ThemeToggle />
                    </div>
                    <div className="pt-4 border-t border-border">
                        <p className="text-sm text-muted-foreground ">System preference is automatically mirrored across all your devices.</p>
                    </div>
                </CardContent>
            </Card>

            {/* Support Section */}
            <Card className="bg-secondary/30 border-border rounded-lg  relative overflow-hidden group hover:border-primary/20 transition-all">
                <CardHeader className="flex flex-row items-center gap-4 relative z-10">
                    <div className="w-10 h-10 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary shrink-0">
                        <Shield className="w-5 h-5 opacity-50" />
                    </div>
                    <CardTitle className="text-sm text-foreground  ">Technical Support</CardTitle>
                </CardHeader>
                <CardContent className="relative z-10 space-y-5">
                    <p className="text-sm text-muted-foreground leading-relaxed ">
                        Portfolio latency? Audit network layers. Verified records are available in the persistent ledger.
                    </p>
                    <Link href="#" className="flex items-center justify-between gap-2 text-sm text-primary bg-primary/10 px-5 py-4 rounded-lg border border-primary/20 hover:bg-primary/20 transition-all  group/link">
                        Documentation Registry
                        <ExternalLink className="w-4 h-4" />
                    </Link>
                </CardContent>
            </Card>
        </div>

        {/* Global Account Actions */}
        <Card className="border-border border bg-card/20 rounded-lg  overflow-hidden">
            <CardContent className="p-5">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="text-center md:text-left space-y-1">
                        <h3 className="text-sm text-foreground  ">Sign out</h3>
                        <p className="text-sm text-muted-foreground ">Sign out of this device</p>
                    </div>
                    <form action={signOutAction} className="w-full md:w-auto">
                        <Button 
                            type="submit"
                            variant="secondary"
                            className="w-full md:w-auto bg-red-500/5 hover:bg-red-500/10 text-red-500/80 hover:text-red-500 px-8 py-6 rounded-lg text-sm border border-red-500/10 transition-all flex items-center justify-center gap-3  h-auto group"
                        >
                            <LogOut className="w-4 h-4 shrink-0" />
                            <span className="leading-none mt-0.5">Terminate Session</span>
                        </Button>
                    </form>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
