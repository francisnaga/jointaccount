
'use client'

import { Printer } from '@/components/icons'

export default function PrintButton() {
  return (
    <button 
      onClick={() => window.print()} 
      className="w-full py-3.5 px-5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md text-sm font-semibold transition-colors print:hidden flex items-center justify-center gap-2"
    >
      <Printer className="w-4 h-4" />
      Print receipt
    </button>
  )
}
