'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import type { Wheel, Series } from '@/payload-types'
import { ButtonLink } from '@/components/ui/Button'

interface WheelDetailClientProps {
  wheel: Wheel
}

function getSeriesName(series: string | Series): string {
  return typeof series === 'object' && series?.name ? series.name : ''
}

export function WheelDetailClient({ wheel }: WheelDetailClientProps) {
  const [galleryIndex, setGalleryIndex] = useState(0)
  const images = wheel.images ?? []
  const currentImage = images[galleryIndex]?.image
  const imageUrl =
    currentImage && typeof currentImage === 'object' && currentImage.url
      ? currentImage.url
      : images[0] && typeof images[0].image === 'object' && images[0].image?.url
        ? images[0].image.url
        : null

  const basePrice = wheel.startingPricePerWheel ?? null

  return (
    <div className="max-w-7xl mx-auto px-6 pb-24">
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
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

        <div className="lg:sticky lg:top-32 h-fit space-y-6">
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

          {basePrice && (
            <div className="border border-border rounded-lg p-4 bg-surface">
              <p className="font-body text-xs uppercase tracking-wider text-text-muted">
                Starting at
              </p>
              <p className="font-display text-2xl tracking-widest text-gold mt-1">
                ${basePrice.toLocaleString()}{' '}
                <span className="font-body text-xs text-text-muted tracking-normal">
                  / wheel
                </span>
              </p>
              <p className="font-body text-xs text-text-muted mt-2">
                Final price depends on size, construction and finish.
              </p>
            </div>
          )}

          <div className="mt-8 space-y-4">
            <ButtonLink href={`/order?wheel=${wheel.slug}`} variant="primary" className="w-full">
              Order this design
            </ButtonLink>
            <p className="font-body text-sm text-text-muted text-center">
              Made to order in your size and finish.{' '}
              <a href="/quote" className="text-gold hover:text-gold-highlight">
                Questions? Contact us
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
