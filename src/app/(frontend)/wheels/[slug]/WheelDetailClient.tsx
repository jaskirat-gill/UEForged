'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import type { Wheel, Series } from '@/payload-types'
import { ButtonLink } from '@/components/ui/Button'
import type { EffectivePricing } from '@/lib/wheelPricing'
import { PriceEstimator } from './PriceEstimator'

interface WheelDetailClientProps {
  wheel: Wheel
  /** Retail USD per wheel before options, from the design or the Wheel Pricing chart. */
  basePriceUsd: number | null
  fromPriceUsd: number | null
  rules: EffectivePricing
}

function getSeriesName(series: string | Series): string {
  return typeof series === 'object' && series?.name ? series.name : ''
}

export function WheelDetailClient({ wheel, basePriceUsd, fromPriceUsd, rules }: WheelDetailClientProps) {
  const [galleryIndex, setGalleryIndex] = useState(0)
  const images = wheel.images ?? []
  const currentImage = images[galleryIndex]?.image
  const imageUrl =
    currentImage && typeof currentImage === 'object' && currentImage.url
      ? currentImage.url
      : images[0] && typeof images[0].image === 'object' && images[0].image?.url
        ? images[0].image.url
        : null


  return (
    <div className="max-w-7xl mx-auto px-6 pb-24">
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <div className="relative aspect-square rounded-lg overflow-hidden bg-surface border border-border">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={wheel.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-text-muted font-body">
                No image
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {images.map((item, i) => {
                const img = item.image
                const url = typeof img === 'object' && img?.url ? img.url : null
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setGalleryIndex(i)}
                    className={`relative w-20 h-20 flex-shrink-0 rounded overflow-hidden border-2 transition-colors ${
                      i === galleryIndex ? 'border-gold' : 'border-border'
                    }`}
                  >
                    {url ? (
                      <Image src={url} alt="" fill className="object-cover" sizes="80px" />
                    ) : (
                      <div className="w-full h-full bg-surface-elevated" />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-32 h-fit space-y-6 min-w-0">
          <div>
            <span className="font-body text-xs uppercase tracking-wider text-gold">
              {getSeriesName(wheel.series)}
            </span>
            <h1 className="font-display text-4xl md:text-5xl tracking-widest text-text mt-2">
              {wheel.name}
            </h1>
            {wheel.description && (
              <p className="font-body text-text-muted mt-6 leading-relaxed">
                {wheel.description}
              </p>
            )}
          </div>

          {basePriceUsd != null && fromPriceUsd != null && (
            <PriceEstimator wheelId={wheel.id} basePriceUsd={basePriceUsd} fromPriceUsd={fromPriceUsd} rules={rules} />
          )}

          <div className="space-y-3">
            {(basePriceUsd == null || fromPriceUsd == null) && (
              <ButtonLink href={`/quote?wheel=${encodeURIComponent(wheel.id)}`} variant="primary" className="w-full">
                Get my free quote
              </ButtonLink>
            )}
            <ButtonLink href={`/order?wheel=${wheel.slug}`} variant="outline" className="w-full">
              Order this design
            </ButtonLink>
            <p className="font-body text-sm text-text-muted text-center">
              Made to order in your size and finish. Quotes are free, with no deposit needed to ask.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
