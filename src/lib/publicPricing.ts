import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Wheel, WheelPricing } from '@/payload-types'
import { mergeWheelPricing, type EffectivePricing, type PricingOption } from '@/lib/wheelPricing'
import { getUsdCadRate } from '@/lib/exchangeRate'

/**
 * Public retail pricing for the wheel pages: the full (undiscounted) price from the
 * Wheel Pricing chart, read on the server. All amounts are USD; `cadRate` converts them.
 */
export type PublicPricing = {
  basePriceUsd: number | null
  pricing: WheelPricing | null
  cadRate: number | null
}

export async function getPublicPricing(): Promise<PublicPricing> {
  const payload = await getPayload({ config: await config })
  const [pricing, fx] = await Promise.all([
    // Local API runs with overrideAccess, so the staff-only base price is readable here.
    payload.findGlobal({ slug: 'wheel-pricing' }).catch(() => null),
    getUsdCadRate(),
  ])
  const base =
    typeof pricing?.basePricePerWheel === 'number' && pricing.basePricePerWheel > 0
      ? pricing.basePricePerWheel
      : null
  return { basePriceUsd: base, pricing: pricing as WheelPricing | null, cadRate: fx?.rate ?? null }
}

/**
 * Pricing rules for one design on the public site: sizes from 19" up. Modular designs are never monoblock:
 * UE-M2xx are two-piece and UE-M3xx three-piece, so only those constructions are offered.
 */
/** Smallest diameter offered on the public site (the admin chart and dealer portal keep every size). */
export const PUBLIC_MIN_DIAMETER = 19

export function publicRulesFor(wheel: Wheel, pricing: WheelPricing | null): EffectivePricing {
  const merged = mergeWheelPricing(wheel, pricing)
  const bigEnough = merged.diameterOptions.filter((o) => (parseFloat(o.value) || 0) >= PUBLIC_MIN_DIAMETER)
  const rules = bigEnough.length ? { ...merged, diameterOptions: bigEnough } : merged
  const seriesSlug = typeof wheel.series === 'object' && wheel.series ? wheel.series.slug : null
  const code = `${wheel.slug ?? ''} ${wheel.name ?? ''}`.toLowerCase()
  let keep: ((o: PricingOption) => boolean) | null = null
  if (/ue-m2\d/.test(code)) keep = (o) => o.value === 'two_piece'
  else if (/ue-m3\d/.test(code)) keep = (o) => o.value === 'three_piece'
  else if (seriesSlug === 'modular') keep = (o) => o.value !== 'monoblock'
  if (!keep) return rules
  const constructionOptions = rules.constructionOptions.filter(keep)
  return constructionOptions.length ? { ...rules, constructionOptions } : rules
}

const minDelta = (opts: PricingOption[]) => (opts.length ? Math.min(...opts.map((o) => o.priceDelta)) : 0)

/** The design's own starting price if set, otherwise the chart base price. USD per wheel. */
export function basePriceFor(wheel: Pick<Wheel, 'startingPricePerWheel'>, chartBase: number | null): number | null {
  const own = wheel.startingPricePerWheel
  return typeof own === 'number' && own > 0 ? own : chartBase
}

/** Lowest retail price per wheel for a design (smallest size and cheapest options). USD. */
export function fromPriceFor(
  wheel: Wheel,
  { basePriceUsd, pricing }: Pick<PublicPricing, 'basePriceUsd' | 'pricing'>,
): number | null {
  const base = basePriceFor(wheel, basePriceUsd)
  if (base == null) return null
  const rules = publicRulesFor(wheel, pricing)
  return (
    base +
    minDelta(rules.diameterOptions) +
    minDelta(rules.widthOptions) +
    minDelta(rules.constructionOptions) +
    minDelta(rules.beadlockOptions)
  )
}
