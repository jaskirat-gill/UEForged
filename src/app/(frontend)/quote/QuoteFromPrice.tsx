'use client'

import { useCurrency } from '@/components/currency/CurrencyProvider'

/** "From C$1,295 CAD / wheel" in the visitor's currency. */
export function QuoteFromPrice({ usd }: { usd: number }) {
  const { price } = useCurrency()
  return <>From {price(usd)} / wheel</>
}
