'use client'
import { useEffect } from 'react'
import { setCookie, getCookie } from 'cookies-next'

export function CookieSync({ activeWalletId }: { activeWalletId: string | undefined }) {
  useEffect(() => {
    if (activeWalletId) {
      const current = getCookie('active_wallet_id')
      if (current !== activeWalletId) {
        setCookie('active_wallet_id', activeWalletId, { maxAge: 60 * 60 * 24 * 365, path: '/' })
      }
    }
  }, [activeWalletId])
  return null
}
