'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users, Shield, TrendingUp, ChevronRight } from 'lucide-react'

export default function OnboardingPage() {
  const [step, setStep] = useState(1)
  const router = useRouter()

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1)
    } else {
      router.push('/login')
    }
  }

  const handleSkip = () => {
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between p-6 max-w-[400px] mx-auto relative overflow-hidden transition-colors duration-500">
      
      {/* Visual background elements based on step */}
      <div className="absolute top-0 right-0 w-full h-[50vh] flex items-center justify-center -mt-10 opacity-10 pointer-events-none">
         {step === 1 && <Users className="w-64 h-64 text-primary" />}
         {step === 2 && <Shield className="w-64 h-64 text-primary" />}
         {step === 3 && <TrendingUp className="w-64 h-64 text-primary" />}
      </div>

      <div className="flex-1 flex flex-col justify-center items-center text-center z-10 pt-20">
        
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary mb-8 animate-in zoom-in duration-500">
           {step === 1 && <Users className="w-10 h-10" />}
           {step === 2 && <Shield className="w-10 h-10" />}
           {step === 3 && <TrendingUp className="w-10 h-10" />}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {step === 1 && "Built for Two"}
          {step === 2 && "Secure & Private"}
          {step === 3 && "Stay in Sync"}
        </h1>
        
        <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
          {step === 1 && "A better way to manage shared expenses, goals, and everything in between."}
          {step === 2 && "Your data is protected with bank-level security and strict read-only permissions."}
          {step === 3 && "Track spending, set budgets, and reach your goals together seamlessly."}
        </p>
      </div>

      <div className="z-10 pb-8 space-y-8">
        <div className="flex justify-center gap-2">
           <div className={`w-2 h-2 rounded-full transition-all ${step === 1 ? 'w-6 bg-primary' : 'bg-primary/20'}`} />
           <div className={`w-2 h-2 rounded-full transition-all ${step === 2 ? 'w-6 bg-primary' : 'bg-primary/20'}`} />
           <div className={`w-2 h-2 rounded-full transition-all ${step === 3 ? 'w-6 bg-primary' : 'bg-primary/20'}`} />
        </div>

        <div className="flex items-center justify-between">
           <button 
             onClick={handleSkip}
             className="text-muted-foreground font-bold text-sm hover:text-foreground transition-colors px-4 py-2"
           >
              Skip
           </button>
           <button 
             onClick={handleNext}
             className="bg-primary text-primary-foreground font-bold px-8 py-3.5 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
           >
              {step === 3 ? 'Get Started' : 'Next'}
              {step < 3 && <ChevronRight className="w-4 h-4" />}
           </button>
        </div>
      </div>
    </div>
  )
}
