import { z } from 'zod'

/**
 * First-touch marketing attribution: where a visitor first came from. Captured in the browser
 * on their first page view, then sent with orders and inquiries so staff can see which ads work.
 */
export const ATTRIBUTION_KEYS = [
  'utmSource',
  'utmMedium',
  'utmCampaign',
  'utmTerm',
  'utmContent',
  'gclid',
  'fbclid',
  'landingPage',
  'referrer',
  'firstSeen',
] as const

export const attributionSchema = z.object(
  Object.fromEntries(ATTRIBUTION_KEYS.map((k) => [k, z.string().max(500).optional()])) as Record<
    (typeof ATTRIBUTION_KEYS)[number],
    z.ZodOptional<z.ZodString>
  >,
)

export type Attribution = z.infer<typeof attributionSchema>

/** Drops empty values so nothing blank is stored. */
export function cleanAttribution(a: Attribution | undefined): Attribution | undefined {
  if (!a) return undefined
  const entries = Object.entries(a).filter(([, v]) => typeof v === 'string' && v.trim())
  return entries.length ? (Object.fromEntries(entries) as Attribution) : undefined
}

/** One-line summary for notification emails, e.g. "google / cpc / spring-launch". */
export function describeAttribution(a: Attribution | undefined): string {
  if (!a) return ''
  const utm = [a.utmSource, a.utmMedium, a.utmCampaign].filter(Boolean).join(' / ')
  const click = a.gclid ? 'Google Ads click' : a.fbclid ? 'Meta click' : ''
  return [utm, click, a.referrer && !utm ? `from ${a.referrer}` : ''].filter(Boolean).join(' · ')
}
