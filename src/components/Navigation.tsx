'use client'

import Link from 'next/link'
import React, { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

export function NavLink({ href, icon, children }: { href: string, icon: React.ReactNode, children: React.ReactNode }) {
    const pathname = usePathname()
    const isActive = pathname === href || pathname?.startsWith(`${href}/`)

    return (
        <Link href={href} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium group ${isActive ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground hover:bg-accent/5'}`}>
            <span className={`[&>svg]:w-5 [&>svg]:h-5 transition-transform ${isActive ? 'scale-105' : 'group-hover:scale-110'}`}>{icon}</span>
            <span className="text-sm tracking-tight">{children}</span>
        </Link>
    )
}

export function MobileLink({ href, icon, label }: { href: string, icon: React.ReactNode, label: string }) {
    const pathname = usePathname()
    const router = useRouter()
    const [isNavigating, setIsNavigating] = useState(false)
    const isActive = pathname === href || (href !== '/dashboard' && pathname?.startsWith(href))

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault()
        setIsNavigating(true)
        router.push(href)
        setTimeout(() => setIsNavigating(false), 500)
    }

    return (
        <button onClick={handleClick} className="relative flex flex-col items-center gap-1.5 p-2 transition-all w-16 group cursor-pointer border-0 bg-transparent">
            <span className={`[&>svg]:w-6 [&>svg]:h-6 transition-all duration-300 ${isActive ? 'text-foreground scale-110 -translate-y-1' : 'text-muted-foreground group-hover:text-foreground group-hover:scale-105'}`}>
                {icon}
            </span>
            <span className={`text-[9px] uppercase font-bold tracking-[0.2em] leading-none transition-all duration-300 ${isActive ? 'text-foreground opacity-100' : 'text-muted-foreground opacity-70 group-hover:opacity-100'}`}>
                {label}
            </span>
            {isActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-foreground shadow-[0_0_8px_rgba(255,255,255,0.5)] animate-in fade-in zoom-in" />
            )}
        </button>
    )
}
