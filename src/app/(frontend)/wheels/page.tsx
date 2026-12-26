import React from 'react'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { WheelsPageClient } from './WheelsPageClient'
import type { Wheel, Series } from '@/payload-types'
import { getPublicPricing, fromPriceFor } from '@/lib/publicPricing'

export const dynamic = 'force-dynamic'

async function getWheelsPageData() {
  const payload = await getPayload({ config: await config })
  const [wheels, series, publicPricing] = await Promise.all([
    payload.find({
      collection: 'wheels',
      limit: 100,
      depth: 2,
    }),
    payload.find({ collection: 'series', limit: 50 }),
    getPublicPricing(),
  ])
  return {
    wheels: wheels.docs,
    series: series.docs as Series[],
    fromPrices: Object.fromEntries(wheels.docs.map((w) => [w.id, fromPriceFor(w as Wheel, publicPricing)])),
  }
}

export const metadata = {
  alternates: { canonical: '/wheels' },
  title: 'Wheels',
  description: 'Explore UEForged custom forged wheel collections. Filter by series.',
}

export default async function WheelsPage() {
  const data = await getWheelsPageData()
  return (
    <div className="pt-20">
      <WheelsPageClient
        initialWheels={data.wheels as Wheel[]}
        series={data.series}
        fromPrices={data.fromPrices}
      />
    </div>
  )
}
