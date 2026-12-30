import Link from 'next/link'
import { LogoMark } from '@/components/Logo'

export default function SplashPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-6 max-w-[420px] mx-auto text-center">
       <div className="flex-1 flex flex-col justify-center items-center w-full pt-12">
          <div className="w-24 h-24 rounded-2xl bg-[#0A2F5C] dark:bg-[#1C1C1E] border border-transparent dark:border-border flex items-center justify-center mb-6 shadow-sm">
             <LogoMark size={40} color="#FFFFFF" accent="#5AA2E6" />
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
            className="btn btn-primary"
          >
             Sign in
          </Link>
       </div>
    </div>
  )
}
