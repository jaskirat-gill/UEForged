/**
 * Live USD → CAD rate from the Bank of Canada Valet API (official daily average, no key needed).
 * Cached for an hour; returns null if the API can't be reached so callers can say so.
 */
export type UsdCadRate = { rate: number; date: string; source: string }

const VALET_URL = 'https://www.bankofcanada.ca/valet/observations/FXUSDCAD/json?recent=1'

export async function getUsdCadRate(): Promise<UsdCadRate | null> {
  try {
    const res = await fetch(VALET_URL, { next: { revalidate: 3600 } })
    if (!res.ok) return null
    const json = (await res.json()) as {
      observations?: { d: string; FXUSDCAD?: { v: string } }[]
    }
    const latest = json.observations?.[0]
    const rate = Number(latest?.FXUSDCAD?.v)
    if (!latest || !Number.isFinite(rate) || rate <= 0) return null
    return { rate, date: latest.d, source: 'Bank of Canada daily average' }
  } catch {
    return null
  }
}

/** Converts USD to CAD, rounded up to the nearest $5 so quoted prices stay tidy. */
export function usdToCad(usd: number, rate: number): number {
  return Math.ceil((usd * rate) / 5) * 5
}

const RATES_URL =
  'https://www.bankofcanada.ca/valet/observations/FXUSDCAD,FXEURCAD,FXGBPCAD,FXAUDCAD,FXCHFCAD/json?recent=1'

/** The UAE dirham and Saudi riyal are pegged to the US dollar at fixed official rates. */
const USD_PEGS = { AED: 3.6725, SAR: 3.75 } as const

/**
 * Display rates for public prices, as units per 1 USD, from the Bank of Canada daily averages
 * (cross rates via CAD). Cached for an hour. Falls back to USD only if the API can't be reached.
 */
export async function getCurrencyRates(): Promise<{ rates: import('./currency').CurrencyRates; date: string | null }> {
  try {
    const res = await fetch(RATES_URL, { next: { revalidate: 3600 } })
    if (!res.ok) throw new Error(String(res.status))
    const json = (await res.json()) as { observations?: ({ d: string } & Record<string, { v: string } | string>)[] }
    const obs = json.observations?.[0]
    const cadPer = (key: string) => {
      const v = Number((obs?.[key] as { v: string } | undefined)?.v)
      return Number.isFinite(v) && v > 0 ? v : null
    }
    const usdcad = cadPer('FXUSDCAD')
    if (!obs || !usdcad) throw new Error('no USD rate')
    const cross = (key: string) => {
      const c = cadPer(key)
      return c ? usdcad / c : undefined
    }
    return {
      date: obs.d,
      rates: {
        USD: 1,
        CAD: usdcad,
        EUR: cross('FXEURCAD'),
        GBP: cross('FXGBPCAD'),
        AUD: cross('FXAUDCAD'),
        CHF: cross('FXCHFCAD'),
        ...USD_PEGS,
      },
    }
  } catch {
    return { date: null, rates: { USD: 1, ...USD_PEGS } }
  }
}
