'use client'

import React, { useMemo, useState } from 'react'
import { Select } from '@/components/ui/Select'
import { computePerWheelPrices, type EffectivePricing, type PricingOption } from '@/lib/wheelPricing'
import { useCurrency, CurrencySwitch } from '@/components/currency/CurrencyProvider'
import { ButtonLink } from '@/components/ui/Button'

interface PriceEstimatorProps {
  wheelId: string
  basePriceUsd: number
  fromPriceUsd: number
  rules: EffectivePricing
}


/** Cheapest option first, so the estimate opens on the "from" price. */
const cheapest = (opts: PricingOption[]) =>
  opts.length ? [...opts].sort((a, b) => a.priceDelta - b.priceDelta)[0].value : undefined

const toOptions = (opts: PricingOption[]) => opts.map((o) => ({ value: o.value, label: o.label }))

export function PriceEstimator({ wheelId, basePriceUsd, fromPriceUsd, rules }: PriceEstimatorProps) {
  const { price: usd, priceSum, currency } = useCurrency()
  const [diameter, setDiameter] = useState(() => cheapest(rules.diameterOptions))
  // Width isn't offered on the site: public prices use the standard (no-surcharge) width.
  const width = cheapest(rules.widthOptions)
  const [construction, setConstruction] = useState(() => cheapest(rules.constructionOptions))
  const [beadlock, setBeadlock] = useState(() => cheapest(rules.beadlockOptions))

  const estimate = useMemo(() => {
    const side = { diameter, width }
    const r = computePerWheelPrices(basePriceUsd, { front: side, rear: side, construction, beadlock }, rules)
    const front = r.frontPricePerWheel ?? basePriceUsd
    const rear = r.rearPricePerWheel ?? front
    return { front, rear, set: front * 2 + rear * 2 }
  }, [basePriceUsd, diameter, width, construction, beadlock, rules])

  const staggeredPrice = estimate.front !== estimate.rear

  return (
    <div className="border border-gold/40 rounded-lg p-5 bg-surface space-y-5 min-w-0">
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="font-body text-xs uppercase tracking-wider text-text-muted">From</p>
          <CurrencySwitch id="currency-estimator" />
        </div>
        <p className="font-display text-3xl tracking-widest text-gold mt-1">
          {usd(fromPriceUsd)}{' '}
          <span className="font-body text-xs text-text-muted tracking-normal">/ wheel</span>
        </p>
        {currency === 'CAD' && (
          <p className="font-body text-sm text-text-muted mt-2">
            <span aria-hidden="true" className="text-gold">✦</span> A Canadian brand, based in Delta, BC.
          </p>
        )}
      </div>

      <div className="border-t border-border pt-5 space-y-4">
        <p className="font-body text-xs uppercase tracking-wider text-gold">Estimate your set</p>
        <div className="grid grid-cols-2 gap-3 [&>*]:min-w-0 [&_select]:min-w-0 [&_select]:truncate [&_select]:pr-8">
          {rules.diameterOptions.length > 0 && (
            <Select
              id="est-diameter"
              label="Size"
              value={diameter}
              onChange={(e) => setDiameter(e.target.value)}
              options={toOptions(rules.diameterOptions)}
            />
          )}
          {rules.constructionOptions.length > 0 && (
            <Select
              id="est-construction"
              label="Construction"
              value={construction}
              onChange={(e) => setConstruction(e.target.value)}
              options={toOptions(rules.constructionOptions)}
            />
          )}
          {rules.beadlockOptions.length > 0 && (
            <div className="col-span-2">
              <Select
                id="est-beadlock"
                label="Beadlock"
                value={beadlock}
                onChange={(e) => setBeadlock(e.target.value)}
                options={toOptions(rules.beadlockOptions)}
              />
            </div>
          )}
        </div>

        <div className="rounded bg-bg/60 border border-border p-4" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-body text-sm text-text-muted">Set of 4</span>
            <span className="font-display text-2xl tracking-wider text-text">{priceSum([estimate.front, estimate.front, estimate.rear, estimate.rear])}</span>
          </div>
          <p className="font-body text-xs text-text-muted mt-2">
            {staggeredPrice
              ? `${usd(estimate.front)} front, ${usd(estimate.rear)} rear, per wheel.`
              : `${usd(estimate.front)} per wheel.`}
          </p>
        </div>
        <p className="font-body text-xs text-text-muted">
          Estimate only, before finish, centre caps, tax and shipping. Your exact price is confirmed in your quote.
          {currency === 'USD' ? '' : ' Converted from USD at the latest Bank of Canada rate.'}
        </p>
      </div>

      <ButtonLink
        href={`/quote?${new URLSearchParams({
          wheel: wheelId,
          ...(diameter ? { d: diameter } : {}),
          ...(construction ? { c: construction } : {}),
          ...(beadlock ? { b: beadlock } : {}),
        }).toString()}`}
        variant="primary"
        className="w-full"
      >
        Get my exact quote
      </ButtonLink>
    </div>
  )
}
