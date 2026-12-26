import React from 'react'
import Image from 'next/image'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Build, Wheel } from '@/payload-types'
import { QuoteForm, type QuoteEstimate } from './QuoteForm'
import { QuoteFromPrice } from './QuoteFromPrice'
import { FadeUpOnScroll } from '@/components/animations/FadeUpOnScroll'
import { getPublicPricing, basePriceFor, fromPriceFor, publicRulesFor } from '@/lib/publicPricing'
import { computePerWheelPrices } from '@/lib/wheelPricing'

export const dynamic = 'force-dynamic'

async function getQuotePageData() {
  const payload = await getPayload({ config: await config })
  const [wheels, builds, publicPricing] = await Promise.all([
    payload.find({ collection: 'wheels', limit: 100, depth: 1 }),
    payload.find({ collection: 'builds', where: { featured: { equals: true } }, limit: 3, depth: 1, sort: '-createdAt' }),
    getPublicPricing(),
  ])
  return { wheels: wheels.docs as Wheel[], builds: builds.docs as Build[], publicPricing }
}

/** Rebuilds the wheel page's estimate on the server from the chosen options, so the price can't be edited in the link. */
function estimateFromParams(
  wheel: Wheel | undefined,
  params: { d?: string; c?: string; b?: string },
  publicPricing: Awaited<ReturnType<typeof getPublicPricing>>,
): QuoteEstimate | null {
  if (!wheel || !(params.d || params.c || params.b)) return null
  const base = basePriceFor(wheel, publicPricing.basePriceUsd)
  if (base == null) return null
  const rules = publicRulesFor(wheel, publicPricing.pricing)
  const pick = <T extends { value: string; priceDelta: number }>(opts: T[], v?: string) =>
    opts.find((o) => o.value === v) ?? [...opts].sort((a, b) => a.priceDelta - b.priceDelta)[0]
  const d = pick(rules.diameterOptions, params.d)
  const c = pick(rules.constructionOptions, params.c)
  const b = pick(rules.beadlockOptions, params.b)
  const width = pick(rules.widthOptions)?.value
  const side = { diameter: d?.value, width }
  const r = computePerWheelPrices(base, { front: side, rear: side, construction: c?.value, beadlock: b?.value }, rules)
  const front = r.frontPricePerWheel ?? base
  const rear = r.rearPricePerWheel ?? front
  return {
    wheelName: wheel.name,
    options: [d?.label, c?.label, b?.label].filter(Boolean) as string[],
    perWheelUsd: [front, front, rear, rear],
  }
}

const imageUrl = (b: Build) => {
  const img = b.images?.[0]?.image
  return typeof img === 'object' && img?.url ? img.url : null
}

interface PageProps {
  searchParams: Promise<{ wheel?: string; d?: string; c?: string; b?: string }>
}

export const metadata = {
  alternates: { canonical: '/quote' },
  title: 'Get a Quote',
  description: 'Request a free quote for UEForged custom forged wheels. We reply within 24 hours.',
}

export default async function QuotePage({ searchParams }: PageProps) {
  const params = await searchParams
  const { wheels, builds, publicPricing } = await getQuotePageData()
  const chosen = wheels.find((w) => w.id === params.wheel || w.slug === params.wheel)
  const estimate = estimateFromParams(chosen, params, publicPricing)
  const fromPrices = wheels.map((w) => fromPriceFor(w, publicPricing)).filter((p): p is number => p != null)
  const fromUsd = fromPrices.length ? Math.min(...fromPrices) : null
  const photos = builds.map((b) => ({ url: imageUrl(b), alt: `${b.year} ${b.carMake} ${b.carModel} on UEForged wheels` })).filter((p) => p.url)

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <FadeUpOnScroll>
          <h1 className="font-display text-5xl md:text-6xl tracking-widest text-text">GET A QUOTE</h1>
          <p className="font-serif text-xl text-gold mt-4">
            Tell us about your build. We&apos;ll get back to you with pricing and availability.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-body text-sm text-text">
            <li><span className="text-gold" aria-hidden="true">✓</span> Free quote</li>
            <li><span className="text-gold" aria-hidden="true">✓</span> Reply within 24 hours</li>
            <li><span className="text-gold" aria-hidden="true">✓</span> No deposit to ask</li>
            {fromUsd != null && (
              <li>
                <span className="text-gold" aria-hidden="true">✓</span> <QuoteFromPrice usd={fromUsd} />
              </li>
            )}
          </ul>
        </FadeUpOnScroll>
        {photos.length > 0 && (
          <div className="mt-8 grid grid-cols-3 gap-2 md:gap-4">
            {photos.slice(0, 3).map((p) => (
              <div key={p.url} className="relative aspect-square overflow-hidden rounded border border-border bg-surface">
                <Image src={p.url!} alt={p.alt} fill className="object-cover" sizes="(max-width: 768px) 33vw, 280px" />
              </div>
            ))}
          </div>
        )}
        <div className="mt-12 md:mt-16">
          <QuoteForm
            wheels={wheels.map((w) => ({ id: w.id, name: w.name }))}
            prefilledWheel={chosen?.id ?? params.wheel ?? null}
            estimate={estimate}
          />
        </div>
      </div>
    </div>
  )
}
