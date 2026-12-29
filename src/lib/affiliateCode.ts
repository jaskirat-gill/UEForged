/** Cookie that remembers a ?ref=CODE link for 30 days. The code is checked when it is used. */
export const AFFILIATE_COOKIE = 'uef-ref'

export const AFFILIATE_CODE_RE = /^[A-Z0-9_-]{3,30}$/

export const normalizeAffiliateCode = (value: unknown): string =>
  typeof value === 'string' ? value.trim().toUpperCase() : ''
