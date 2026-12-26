import { createHash } from 'crypto'
import { cookies, headers } from 'next/headers'
import { SITE_URL } from './site'
import type { TrackingInput } from './trackingSchema'

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')
const norm = (value: string | undefined) => value?.trim().toLowerCase() || undefined

/**
 * Reports a conversion to Meta from the server (the Conversions API), so it counts even when an
 * ad blocker or browser setting stops the Pixel. It shares the browser event's id, so Meta counts
 * the conversion once. Customer details are SHA-256 hashed before they leave the server, as Meta
 * requires. Skipped when the visitor declined cookies or the Meta settings are missing.
 */
export async function sendMetaConversion(event: {
  eventName: 'Lead' | 'Contact'
  tracking: TrackingInput | undefined
  path: string
  email?: string
  phone?: string
  name?: string
  city?: string
  region?: string
  fbclid?: string
}): Promise<void> {
  const pixelId = process.env.META_PIXEL_ID?.trim()
  const token = process.env.META_CAPI_TOKEN?.trim()
  if (!pixelId || !token || !event.tracking?.eventId || event.tracking.consent === 'denied') return

  const h = await headers()
  const c = await cookies()
  const [firstName, ...rest] = (event.name ?? '').trim().split(/\s+/)
  const lastName = rest.join(' ')
  const phoneDigits = event.phone?.replace(/\D/g, '')
  const fbc = c.get('_fbc')?.value || (event.fbclid ? `fb.1.${Date.now()}.${event.fbclid}` : undefined)

  const userData: Record<string, unknown> = {
    em: norm(event.email) ? [sha256(norm(event.email)!)] : undefined,
    ph: phoneDigits ? [sha256(phoneDigits)] : undefined,
    fn: norm(firstName) ? [sha256(norm(firstName)!)] : undefined,
    ln: norm(lastName) ? [sha256(norm(lastName)!)] : undefined,
    ct: norm(event.city) ? [sha256(norm(event.city)!.replace(/\s+/g, ''))] : undefined,
    st: norm(event.region) ? [sha256(norm(event.region)!.replace(/\s+/g, ''))] : undefined,
    client_ip_address: h.get('x-real-ip') || undefined,
    client_user_agent: h.get('user-agent') || undefined,
    fbp: c.get('_fbp')?.value,
    fbc,
  }

  const version = process.env.META_GRAPH_VERSION?.trim() || 'v23.0'
  const res = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(pixelId)}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({
      access_token: token,
      test_event_code: process.env.META_TEST_EVENT_CODE?.trim() || undefined,
      data: [
        {
          event_name: event.eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: event.tracking.eventId,
          action_source: 'website',
          event_source_url: `${SITE_URL}${event.path}`,
          user_data: userData,
        },
      ],
    }),
  })
  if (!res.ok) throw new Error(`Meta Conversions API ${res.status}: ${(await res.text()).slice(0, 300)}`)
}
