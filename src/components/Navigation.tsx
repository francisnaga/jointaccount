'use client'

import Link from 'next/link'
import React, { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

/**
 * DesktopNavLink — used in the fixed sidebar on md+ screens.
 */
export function DesktopNavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const isActive = href === '/dashboard' ? pathname === href : pathname?.startsWith(href)
  return (
    <Link href={href} aria-current={isActive ? 'page' : undefined}
      className={`py-3 text-[15px] whitespace-nowrap border-b-[3px] transition-colors ${isActive ? 'border-white text-white font-semibold' : 'border-transparent text-white/75 hover:text-white'}`}>
      {children}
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
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium group ${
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
      type="button"
      onClick={handleClick}
      className="relative flex flex-col items-center gap-1 px-2 py-1.5 min-h-[44px] transition-colors min-w-[3.75rem] group cursor-pointer border-0 bg-transparent"
    >
      <span
        className={`[&>svg]:w-5 [&>svg]:h-5 transition-all duration-300 ${
          isActive
            ? 'text-primary'
            : 'text-muted-foreground group-hover:text-foreground'
        }`}
      >
        {React.isValidElement<{ weight?: string }>(icon) ? React.cloneElement(icon, { weight: isActive ? 'fill' : 'regular' }) : icon}
      </span>
      <span
        className={`text-xs font-semibold leading-none transition-all duration-300 ${
          isActive ? 'text-primary' : 'text-muted-foreground'
        }`}
      >
        {label}
      </span>
    </button>
  )
}
