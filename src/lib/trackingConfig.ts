/**
 * Ad and analytics IDs, read from the server environment at request time so they can be changed
 * in `.env` without a rebuild. Each is validated so nothing unexpected reaches the page's script.
 */
export type TrackingConfig = {
  metaPixelId?: string
  gaId?: string
  adsId?: string
  adsLeadLabel?: string
}

const valid = (value: string | undefined, pattern: RegExp) => {
  const v = value?.trim()
  return v && pattern.test(v) ? v : undefined
}

export function getTrackingConfig(): TrackingConfig {
  return {
    metaPixelId: valid(process.env.META_PIXEL_ID, /^\d{6,20}$/),
    gaId: valid(process.env.GA_MEASUREMENT_ID, /^G-[A-Z0-9]{4,16}$/),
    adsId: valid(process.env.GOOGLE_ADS_ID, /^AW-\d{6,15}$/),
    adsLeadLabel: valid(process.env.GOOGLE_ADS_LEAD_LABEL, /^[\w-]{4,40}$/),
  }
}

export const hasTracking = (c: TrackingConfig) => Boolean(c.metaPixelId || c.gaId || c.adsId)
