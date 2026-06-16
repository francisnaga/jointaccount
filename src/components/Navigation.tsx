'use client'

import Link from 'next/link'
import React, { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

/**
 * DesktopNavLink — used in the fixed sidebar on md+ screens.
 */
export function DesktopNavLink({
  href,
  icon,
  children,
}: {
  href: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  // Exact match for Overview, prefix match for everything else
  const isActive =
    href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname?.startsWith(href)

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
        isActive
          ? 'bg-foreground text-background'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
      }`}
    >
      <span
        className={`shrink-0 [&>svg]:w-4.5 [&>svg]:h-4.5 transition-transform ${
          isActive ? '' : 'group-hover:scale-110'
        }`}
      >
        {icon}
      </span>
      <span className="tracking-tight">{children}</span>
    </Link>
  )
}

/**
 * NavLink — legacy sidebar link (kept for backwards compat).
 */
export function NavLink({
  href,
  icon,
  children,
}: {
  href: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isActive = pathname === href || pathname?.startsWith(`${href}/`)

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium group ${
        isActive
          ? 'bg-primary text-primary-foreground shadow-md'
          : 'text-muted-foreground hover:text-foreground hover:bg-accent/5'
      }`}
    >
      <span
        className={`[&>svg]:w-5 [&>svg]:h-5 transition-transform ${
          isActive ? 'scale-105' : 'group-hover:scale-110'
        }`}
      >
        {icon}
      </span>
      <span className="text-sm tracking-tight">{children}</span>
    </Link>
  )
}

/**
 * MobileLink — used in the fixed bottom nav on small screens.
 */
export function MobileLink({
  href,
  icon,
  label,
}: {
  href: string
  icon: React.ReactNode
  label: string
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [isNavigating, setIsNavigating] = useState(false)
  const isActive =
    href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname?.startsWith(href)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsNavigating(true)
    router.push(href)
    setTimeout(() => setIsNavigating(false), 500)
  }

  return (
    <button
      onClick={handleClick}
      className="relative flex flex-col items-center gap-1 p-2 transition-all w-16 group cursor-pointer border-0 bg-transparent"
    >
      <span
        className={`[&>svg]:w-5 [&>svg]:h-5 transition-all duration-300 ${
          isActive
            ? 'text-foreground -translate-y-0.5'
            : 'text-muted-foreground group-hover:text-foreground'
        }`}
      >
        {icon}
      </span>
      <span
        className={`text-[9px] uppercase font-bold tracking-[0.15em] leading-none transition-all duration-300 ${
          isActive ? 'text-foreground' : 'text-muted-foreground opacity-60 group-hover:opacity-100'
        }`}
      >
        {label}
      </span>
      {isActive && (
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-foreground animate-in fade-in zoom-in" />
      )}
    </button>
  )
}
