import Link from 'next/link'
import { Users } from 'lucide-react'

export default function SplashPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-6 max-w-[400px] mx-auto text-center relative overflow-hidden">
       {/* Background decorative blobs */}
       
       <div className="flex-1 flex flex-col justify-center items-center w-full z-10 pt-20">
          <div className="w-24 h-24 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-6 ">
             <Users className="w-12 h-12" />
          </div>
          
          <h1 className="text-4xl font-semibold tracking-tight text-foreground mb-4">
             Bank together.<br/>Grow together.
          </h1>
          
          <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
             Manage your shared finances with trust and transparency.
          </p>
       </div>

       <div className="w-full z-10 pb-8 space-y-6 px-4">
          <Link 
            href="/login" 
            className="flex items-center justify-center w-full py-4 bg-primary text-primary-foreground rounded-full font-semibold  hover:  transition-all"
          >
             Log In to Dashboard
          </Link>
       </div>
    </div>
  )
}
