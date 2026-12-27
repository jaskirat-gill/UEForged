import type { Payload } from 'payload'
import { hashInviteToken } from './dealerInvite'

/** The pending, unexpired invite this link token belongs to, or null. */
export async function findValidInvite(payload: Payload, token: string | undefined | null) {
  if (!token || token.length < 20 || token.length > 100) return null
  const found = await payload.find({
    collection: 'dealer-invites',
    where: {
      and: [
        { tokenHash: { equals: hashInviteToken(token) } },
        { status: { equals: 'pending' } },
        { expiresAt: { greater_than: new Date().toISOString() } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return found.docs[0] ?? null
}
