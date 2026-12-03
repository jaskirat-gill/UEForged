import type { Attribution } from './attribution'

const STORAGE_KEY = 'uef_attribution'

const PARAMS: [param: string, key: keyof Attribution][] = [
  ['utm_source', 'utmSource'],
  ['utm_medium', 'utmMedium'],
  ['utm_campaign', 'utmCampaign'],
  ['utm_term', 'utmTerm'],
  ['utm_content', 'utmContent'],
  ['gclid', 'gclid'],
  ['fbclid', 'fbclid'],
]

/** Stores the first-touch attribution for this browser, if none is stored yet. */
export function captureAttribution(): void {
  try {
    if (window.localStorage.getItem(STORAGE_KEY)) return
    const url = new URL(window.location.href)
    const data: Attribution = {}
    for (const [param, key] of PARAMS) {
      const v = url.searchParams.get(param)
      if (v) data[key] = v.slice(0, 500)
    }
    data.landingPage = (url.pathname + url.search).slice(0, 500)
    if (document.referrer) {
      const ref = new URL(document.referrer)
      if (ref.host !== url.host) data.referrer = ref.origin + ref.pathname
    }
    data.firstSeen = new Date().toISOString()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage blocked or malformed referrer: attribution is best-effort.
  }
}

/** The stored first-touch attribution, or undefined. */
export function readAttribution(): Attribution | undefined {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Attribution) : undefined
  } catch {
    return undefined
  }
}
