import React from 'react'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { WheelDetailClient } from './WheelDetailClient'
import { getPublicPricing, basePriceFor, fromPriceFor, publicRulesFor } from '@/lib/publicPricing'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const payload = await getPayload({ config: await config })
  const result = await payload.find({
    collection: 'wheels',
    where: { slug: { equals: slug } },
    limit: 1,
  })
  const wheel = result.docs[0]
  if (!wheel) return { title: 'Wheel' }
  const seriesName = typeof wheel.series === 'object' && wheel.series?.name ? wheel.series.name : ''
  const img = wheel.images?.[0]?.image
  const imageUrl = typeof img === 'object' && img?.url ? img.url : undefined
  return {
    title: `${wheel.name}${seriesName ? ` | ${seriesName}` : ''}`,
    description: wheel.description ?? undefined,
    alternates: { canonical: `/wheels/${wheel.slug}` },
    openGraph: imageUrl ? { images: [{ url: imageUrl }] } : undefined,
  }
}

export default async function WheelDetailPage({ params }: PageProps) {
  const { slug } = await params
  const payload = await getPayload({ config: await config })
  const wheelsRes = await payload.find({
    collection: 'wheels',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  })
  const wheel = wheelsRes.docs[0]
  if (!wheel) notFound()

  const publicPricing = await getPublicPricing()

  return (
    <div className="pt-20">
      <WheelDetailClient
        wheel={wheel}
        basePriceUsd={basePriceFor(wheel, publicPricing.basePriceUsd)}
        fromPriceUsd={fromPriceFor(wheel, publicPricing)}
        rules={publicRulesFor(wheel, publicPricing.pricing)}
      />
    </div>
  )
}
