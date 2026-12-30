'use client'

import Link, { useLinkStatus } from 'next/link'
import React from 'react'
import { usePathname } from 'next/navigation'
import { Loader2 } from '@/components/icons'

function DesktopLinkContent({ isActive, children }: { isActive: boolean; children: React.ReactNode }) {
  const { pending } = useLinkStatus()
  const active = isActive || pending
  return (
    <span
      className={`inline-flex items-center gap-1.5 py-3 text-[15px] whitespace-nowrap border-b-[3px] transition-colors ${
        active ? 'border-white text-white font-semibold' : 'border-transparent text-white/75 hover:text-white'
      }`}
    >
      {children}
      {pending && <Loader2 className="w-3.5 h-3.5 animate-spin opacity-90" />}
    </span>
  )
}

/**
 * DesktopNavLink — used in the top navigation bar on md+ screens.
 */
export function DesktopNavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const isActive = href === '/dashboard' ? pathname === href : pathname?.startsWith(href)
  return (
    <Link href={href} prefetch aria-current={isActive ? 'page' : undefined} className="inline-flex">
      <DesktopLinkContent isActive={Boolean(isActive)}>{children}</DesktopLinkContent>
    </Link>
  )
}

function SidebarLinkContent({
  isActive,
  icon,
  children,
}: {
  isActive: boolean
  icon: React.ReactNode
  children: React.ReactNode
}) {
  const { pending } = useLinkStatus()
  const active = isActive || pending
  return (
    <span
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors font-medium w-full ${
        active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      }`}
    >
      <span className="flex items-center gap-3 min-w-0">
        <span className="[&>svg]:w-5 [&>svg]:h-5 shrink-0">{icon}</span>
        <span className="text-sm tracking-tight truncate">{children}</span>
      </span>
      {pending && <Loader2 className="w-4 h-4 animate-spin shrink-0 opacity-90" />}
    </span>
  )
}

/**
 * NavLink — used in the admin sidebar on md+ screens.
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
    <Link href={href} prefetch aria-current={isActive ? 'page' : undefined} className="block">
      <SidebarLinkContent isActive={Boolean(isActive)} icon={icon}>
        {children}
      </SidebarLinkContent>
    </Link>
  )
}

function MobileLinkContent({
  isActive,
  icon,
  label,
}: {
  isActive: boolean
  icon: React.ReactNode
  label: string
}) {
  const { pending } = useLinkStatus()
  const active = isActive || pending

  return (
    <span className="relative flex flex-col items-center gap-1 px-3 py-1.5 min-h-[44px] min-w-[3.75rem] rounded-lg active:bg-muted/80 transition-colors">
      <span
        className={`relative [&>svg]:w-5 [&>svg]:h-5 transition-colors ${
          active ? 'text-primary' : 'text-muted-foreground'
        }`}
      >
        {pending ? (
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        ) : React.isValidElement<{ weight?: string }>(icon) ? (
          React.cloneElement(icon, { weight: active ? 'fill' : 'regular' })
        ) : (
          icon
        )}
      </span>
      <span
        className={`text-xs font-semibold leading-none transition-colors ${
          active ? 'text-primary' : 'text-muted-foreground'
        }`}
      >
        {label}
      </span>
    </span>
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
  const isActive =
    href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname?.startsWith(href)

  return (
    <Link href={href} prefetch aria-current={isActive ? 'page' : undefined} className="inline-flex">
      <MobileLinkContent isActive={Boolean(isActive)} icon={icon} label={label} />
    </Link>
  )
}
