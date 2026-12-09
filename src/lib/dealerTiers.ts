import type { BasePayload } from 'payload'
import type { Dealer } from '@/payload-types'

/**
 * Dealer volume tiers. A dealer's tier, and so their concession off retail list price,
 * comes from the sets of wheels (4 wheels = 1 set) they have ordered in the last 12 months.
 * Edit this table to change thresholds or discounts; everything else reads from it.
 */
export const DEALER_TIERS = [
  { name: 'Partner', minSets: 0, discountPercent: 15 },
  { name: 'Silver', minSets: 4, discountPercent: 20 },
  { name: 'Gold', minSets: 10, discountPercent: 25 },
  { name: 'Platinum', minSets: 20, discountPercent: 30 },
] as const

export type DealerTier = (typeof DEALER_TIERS)[number]

/** How far back orders count towards a tier. */
export const TIER_WINDOW_DAYS = 365

/**
 * Orders count once the deposit is in and the wheels are being made, so unpaid or
 * cancelled orders never move a dealer up.
 */
export const COUNTED_ORDER_STATUSES = ['production', 'shipped', 'delivered'] as const

const WHEELS_PER_SET = 4

export type DealerStanding = {
  /** 'auto' when the tier comes from sales volume, 'manual' when staff set a fixed concession. */
  mode: 'auto' | 'manual'
  tier: DealerTier
  discountPercent: number
  /** Sets of four ordered in the window (fractions allowed, e.g. a 2-wheel order is 0.5). */
  sets: number
  nextTier: DealerTier | null
  setsToNextTier: number | null
}

export function tierForSets(sets: number): DealerTier {
  let tier: DealerTier = DEALER_TIERS[0]
  for (const t of DEALER_TIERS) if (sets >= t.minSets) tier = t
  return tier
}

/** Sets of four wheels this dealer has ordered (counted statuses only) in the tier window. */
export async function countDealerSets(payload: BasePayload, dealerId: number | string): Promise<number> {
  const since = new Date(Date.now() - TIER_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString()
  const orders = await payload.find({
    collection: 'orders',
    where: {
      and: [
        { dealer: { equals: dealerId } },
        { status: { in: [...COUNTED_ORDER_STATUSES] } },
        { createdAt: { greater_than_equal: since } },
      ],
    },
    limit: 1000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
    select: { quantity: true },
  })
  const wheels = orders.docs.reduce((sum, o) => sum + (typeof o.quantity === 'number' ? o.quantity : WHEELS_PER_SET), 0)
  return Math.round((wheels / WHEELS_PER_SET) * 100) / 100
}

/** The dealer's current tier and concession, worked out live from their orders. */
export async function getDealerStanding(
  payload: BasePayload,
  dealer: Pick<Dealer, 'id' | 'tierMode' | 'discountPercent'>,
): Promise<DealerStanding> {
  const sets = await countDealerSets(payload, dealer.id)
  const tier = tierForSets(sets)
  const idx = DEALER_TIERS.findIndex((t) => t.name === tier.name)
  const nextTier = DEALER_TIERS[idx + 1] ?? null
  const manual = dealer.tierMode === 'manual'
  return {
    mode: manual ? 'manual' : 'auto',
    tier,
    discountPercent: manual ? (dealer.discountPercent ?? 0) : tier.discountPercent,
    sets,
    nextTier: manual ? null : nextTier,
    setsToNextTier: manual || !nextTier ? null : Math.max(Math.ceil((nextTier.minSets - sets) * 100) / 100, 0),
  }
}
