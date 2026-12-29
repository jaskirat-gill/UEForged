import type { Payload } from 'payload'
import type { Affiliate } from '@/payload-types'
import { AFFILIATE_CODE_RE, normalizeAffiliateCode } from './affiliateCode'

/** The active affiliate for a code a customer typed, or undefined. */
export async function findActiveAffiliate(payload: Payload, value: unknown): Promise<Affiliate | undefined> {
  const code = normalizeAffiliateCode(value)
  if (!AFFILIATE_CODE_RE.test(code)) return undefined
  const { docs } = await payload.find({
    collection: 'affiliates',
    where: { and: [{ code: { equals: code } }, { active: { equals: true } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    joins: false,
  })
  return docs[0]
}

const round2 = (n: number) => Math.round(n * 100) / 100

/** Commission is owed on the wheels subtotal, before the customer's discount, shipping and tax. */
export const affiliateCommission = (subtotal: number, percent: number) => round2((subtotal * percent) / 100)

export const affiliateDiscount = (subtotal: number, percent: number) => round2((subtotal * percent) / 100)
