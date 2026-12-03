'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { OPEN_CONSENT_EVENT, readConsent, setConsent, trackPageView, type Consent } from '@/lib/tracking'

/** Records page views on every navigation and asks for cookie consent once. */
export function TrackingRuntime() {
  const pathname = usePathname()
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    // Dealer portal visits are business traffic, not ad audiences.
    if (!pathname.startsWith('/dealer')) trackPageView(pathname)
  }, [pathname])

  useEffect(() => {
    if (readConsent() === null) setShowBanner(true)
    const open = () => setShowBanner(true)
    window.addEventListener(OPEN_CONSENT_EVENT, open)
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open)
  }, [])

  const choose = (consent: Consent) => {
    setConsent(consent)
    setShowBanner(false)
  }

  if (!showBanner) return null
  return (
    <div
      role="dialog"
      aria-label="Cookie choices"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-2xl border border-border bg-surface-elevated p-5 shadow-2xl md:flex md:items-center md:gap-6"
    >
      <p className="font-body text-sm text-text-muted">
        We use cookies to measure our ads and improve the site. See our{' '}
        <Link href="/privacy" className="text-gold hover:text-gold-highlight">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-4 flex shrink-0 gap-3 md:mt-0">
        <button
          type="button"
          onClick={() => choose('denied')}
          className="border border-border px-5 py-2 font-display text-sm uppercase tracking-widest text-text-muted hover:text-text"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose('granted')}
          className="border border-gold bg-gold px-5 py-2 font-display text-sm uppercase tracking-widest text-bg hover:bg-gold-highlight"
        >
          Accept
        </button>
      </div>
    </div>
  )
}

/** Footer link that reopens the cookie choices. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className={className}>
      Cookie settings
    </button>
  )
}
