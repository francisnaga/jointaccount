
import Link from 'next/link'
import React from 'react'

export function NavLink({ href, icon, children }: { href: string, icon: React.ReactNode, children: React.ReactNode }) {
    return (
        <Link href={href} className="flex items-center gap-3 px-4 py-3 text-muted-foreground hover:text-accent hover:bg-accent/10 rounded-lg transition-all font-medium group">
            <span className="[&>svg]:w-5 [&>svg]:h-5 group-hover:scale-110 transition-transform">{icon}</span>
            <span className="text-sm tracking-tight">{children}</span>
        </Link>
    )
}

export function MobileLink({ href, icon, label }: { href: string, icon: React.ReactNode, label: string }) {
    return (
        <Link href={href} className="flex flex-col items-center gap-1 p-2 text-muted-foreground hover:text-accent transition-colors">
            <span className="[&>svg]:w-6 [&>svg]:h-6">{icon}</span>
            <span className="text-[9px] uppercase font-bold tracking-[0.2em] leading-none">{label}</span>
        </Link>
    )
}
