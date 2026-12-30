import Link from 'next/link'
import { Users } from '@/components/icons'

export default function SplashPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-6 max-w-[420px] mx-auto text-center">
       <div className="flex-1 flex flex-col justify-center items-center w-full pt-12">
          <div className="w-20 h-20 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-6">
             <Users className="w-10 h-10" />
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-4">
             Bank together.<br/>Grow together.
          </h1>
          
          <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
             Manage your shared finances with trust and transparency.
          </p>
       </div>

       <div className="w-full pb-8 px-4">
          <Link 
            href="/login" 
            className="flex items-center justify-center w-full py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md font-semibold transition-colors"
          >
             Sign in
          </Link>
       </div>
    </div>
  )
}
