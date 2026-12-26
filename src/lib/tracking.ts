import type { TrackingInput } from './trackingSchema'

type Fn = (...args: unknown[]) => void

declare global {
  interface Window {
    fbq?: Fn
    gtag?: Fn
    __uefTracking?: { adsId?: string; adsLeadLabel?: string }
  }
}

export const CONSENT_KEY = 'uef_consent'
export const OPEN_CONSENT_EVENT = 'uef:open-consent'
export type Consent = 'granted' | 'denied'

export function readConsent(): Consent | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

/** Saves the visitor's cookie choice and applies it to Google and Meta straight away. */
export function setConsent(consent: Consent): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, consent)
  } catch {
    // Storage blocked: the choice applies to this page view only.
  }
  const state = consent === 'granted' ? 'granted' : 'denied'
  window.gtag?.('consent', 'update', {
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    analytics_storage: state,
  })
  window.fbq?.('consent', consent === 'granted' ? 'grant' : 'revoke')
}

/** A fresh id plus the visitor's consent, to send with a form submission. */
export function newTracking(): Required<TrackingInput> {
  const eventId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return { eventId, consent: readConsent() ?? 'unset' }
}

export function trackPageView(path: string): void {
  window.fbq?.('track', 'PageView')
  window.gtag?.('event', 'page_view', { page_path: path, page_location: window.location.href })
}

/**
 * A customer sent an order request or a quote request: the conversion the ads optimise for.
 * Google Ads imports GA4 generate_lead as its primary conversion, so both forms send it.
 */
export function trackLead(eventId: string, form: 'order' | 'quote' = 'order'): void {
  window.fbq?.('track', 'Lead', { content_category: form }, { eventID: eventId })
  window.gtag?.('event', 'generate_lead', { form })
  const ads = window.__uefTracking
  if (ads?.adsId && ads.adsLeadLabel) {
    window.gtag?.('event', 'conversion', { send_to: `${ads.adsId}/${ads.adsLeadLabel}`, transaction_id: eventId })
  }
}

/** A visitor sent the contact form. */
export function trackContact(eventId: string): void {
  window.fbq?.('track', 'Contact', {}, { eventID: eventId })
  window.gtag?.('event', 'contact', { form: 'contact' })
}

/** A visitor tapped the WhatsApp chat button. */
export function trackWhatsApp(eventId: string): void {
  window.fbq?.('track', 'Contact', { method: 'whatsapp' }, { eventID: eventId })
  window.gtag?.('event', 'contact', { form: 'whatsapp' })
}
