/**
 * Display currencies for public prices. Prices are kept in USD; these convert them for display.
 * Shared by server and browser code, so nothing here fetches.
 */
export const CURRENCIES = [
  { code: 'CAD', symbol: 'C$', name: 'Canadian dollar' },
  { code: 'USD', symbol: '$', name: 'US dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British pound' },
  { code: 'AUD', symbol: 'A$', name: 'Australian dollar' },
  { code: 'CHF', symbol: 'CHF ', name: 'Swiss franc' },
  { code: 'AED', symbol: 'AED ', name: 'UAE dirham' },
  { code: 'SAR', symbol: 'SAR ', name: 'Saudi riyal' },
] as const

export type CurrencyCode = (typeof CURRENCIES)[number]['code']

/** Units of each currency per 1 USD. USD is always 1. */
export type CurrencyRates = Partial<Record<CurrencyCode, number>> & { USD: 1 }

export const isCurrencyCode = (v: unknown): v is CurrencyCode =>
  typeof v === 'string' && CURRENCIES.some((c) => c.code === v)

/** Converts USD for display. Other currencies round up to the nearest 5 so prices stay tidy. */
export function convertUsd(usd: number, code: CurrencyCode, rates: CurrencyRates): number {
  if (code === 'USD') return Math.round(usd)
  const rate = rates[code]
  if (!rate) return Math.round(usd)
  return Math.ceil((usd * rate) / 5) * 5
}

/** "C$1,220 CAD", "$850 USD", "€560 EUR", "AED 3,125". The code is always shown. */
export function formatPrice(amount: number, code: CurrencyCode): string {
  const c = CURRENCIES.find((x) => x.code === code)!
  const n = amount.toLocaleString('en-US')
  return c.symbol.endsWith(' ') ? `${c.symbol}${n}` : `${c.symbol}${n} ${code}`
}

const CANADA_TIMEZONES = new Set([
  'America/Vancouver', 'America/Edmonton', 'America/Calgary', 'America/Regina', 'America/Winnipeg',
  'America/Toronto', 'America/Montreal', 'America/Halifax', 'America/St_Johns', 'America/Moncton',
  'America/Whitehorse', 'America/Yellowknife', 'America/Iqaluit', 'America/Glace_Bay', 'America/Goose_Bay',
  'America/Dawson_Creek', 'America/Fort_Nelson', 'America/Creston', 'America/Swift_Current',
  'America/Rankin_Inlet', 'America/Cambridge_Bay', 'America/Inuvik', 'America/Atikokan', 'America/Dawson',
])

/** Guesses a visitor's currency from their region settings. Falls back to USD. */
export function guessCurrency(timeZone: string | undefined, languages: readonly string[] = []): CurrencyCode {
  const langs = languages.map((l) => l.toLowerCase())
  if ((timeZone && CANADA_TIMEZONES.has(timeZone)) || langs.some((l) => l.endsWith('-ca'))) return 'CAD'
  if (timeZone === 'Europe/London' || langs.some((l) => l === 'en-gb')) return 'GBP'
  if (timeZone === 'Europe/Zurich') return 'CHF'
  if (timeZone === 'Asia/Dubai' || langs.some((l) => l.endsWith('-ae'))) return 'AED'
  if (timeZone === 'Asia/Riyadh' || langs.some((l) => l.endsWith('-sa'))) return 'SAR'
  if (timeZone?.startsWith('Australia/')) return 'AUD'
  if (timeZone?.startsWith('Europe/')) return 'EUR'
  return 'USD'
}

/** Server-side first guess from the Accept-Language header, so Canadians see CAD on first paint. */
export function guessCurrencyFromHeader(acceptLanguage: string | null): CurrencyCode {
  const langs = (acceptLanguage ?? '').split(',').map((p) => p.split(';')[0].trim()).filter(Boolean)
  return guessCurrency(undefined, langs)
}
