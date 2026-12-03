import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-dynamic'

const STATIC_PAGES = ['', '/catalog', '/wheels', '/builds', '/order', '/quote', '/privacy', '/terms']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config: await config })
  const [wheels, builds] = await Promise.all([
    payload.find({ collection: 'wheels', limit: 500, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'builds', limit: 500, depth: 0, select: { slug: true, updatedAt: true } }),
  ])

  return [
    ...STATIC_PAGES.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...wheels.docs.map((w) => ({ url: `${SITE_URL}/wheels/${w.slug}`, lastModified: w.updatedAt })),
    ...builds.docs.map((b) => ({ url: `${SITE_URL}/builds/${b.slug}`, lastModified: b.updatedAt })),
  ]
}
