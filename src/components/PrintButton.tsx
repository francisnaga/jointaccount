
'use client'

import { Printer } from 'lucide-react'

export default function PrintButton() {
  return (
    <button 
      onClick={() => window.print()} 
      className="w-full py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all hide-on-print flex items-center justify-center gap-2 group"
    >
      <Printer className="w-4 h-4 group-hover:scale-110 transition-transform" />
      Download Ledger Artifact
    </button>
  )
}
