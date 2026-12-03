import { headers } from 'next/headers'

type Bucket = { count: number; resetAt: number }

// In-memory, per process. The site runs as a single PM2 process, so this is enough to slow
// down form spam; it resets on restart.
const buckets = new Map<string, Bucket>()

/** The visitor's IP. Nginx sets X-Real-IP from the socket address, so it can't be spoofed. */
export async function getClientIp(): Promise<string> {
  const h = await headers()
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

/**
 * Counts one hit for `key` and reports whether it is still within `limit` hits per `windowMs`.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
  }
  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  bucket.count += 1
  return bucket.count <= limit
}

export const RATE_LIMIT_MESSAGE = 'Too many submissions from your connection. Please wait a few minutes and try again.'
