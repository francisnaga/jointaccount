'use client'

import { useRouter } from 'next/navigation'
import React, { ReactNode } from 'react'

export function NavigationLoader({ children }: { children: ReactNode }) {
  const router = useRouter()
  
  const handleNavigate = (href: string) => {
    router.push(href)
  }

  return (
    <div onClick={(e) => {
      const target = e.target as HTMLElement
      const link = target.closest('a[href]') as HTMLAnchorElement
      if (link && link.href && !link.target && !link.download && link.href.startsWith('/')) {
        e.preventDefault()
        handleNavigate(link.href)
      }
    }}>
      {children}
    </div>
  )
}
