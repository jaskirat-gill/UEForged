'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  CURRENCIES,
  convertUsd,
  formatPrice,
  guessCurrency,
  isCurrencyCode,
  type CurrencyCode,
  type CurrencyRates,
} from '@/lib/currency'

const STORAGE_KEY = 'uef-currency'

type CurrencyContextValue = {
  currency: CurrencyCode
  setCurrency: (code: CurrencyCode) => void
  /** Currencies we have a rate for, in menu order. */
  available: (typeof CURRENCIES)[number][]
  /** Formats a USD amount in the visitor's currency, e.g. "C$1,220 CAD". */
  price: (usd: number) => string
  /** Sums USD amounts after converting each one, so a set equals its wheels added up. */
  priceSum: (usdAmounts: number[]) => string
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null)

export function CurrencyProvider({
  rates,
  initialCurrency,
  children,
}: {
  rates: CurrencyRates
  initialCurrency: CurrencyCode
  children: React.ReactNode
}) {
  const usable = useCallback((c: CurrencyCode) => c === 'USD' || Boolean(rates[c]), [rates])
  const [currency, setCurrencyState] = useState<CurrencyCode>(usable(initialCurrency) ? initialCurrency : 'USD')

  // A saved choice wins; otherwise refine the server's guess with the browser's time zone.
  useEffect(() => {
    let saved: string | null = null
    try {
      saved = window.localStorage.getItem(STORAGE_KEY)
    } catch {}
    const next = isCurrencyCode(saved)
      ? saved
      : guessCurrency(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages ?? [navigator.language])
    if (usable(next)) setCurrencyState(next)
  }, [usable])

  const setCurrency = useCallback(
    (code: CurrencyCode) => {
      if (!usable(code)) return
      setCurrencyState(code)
      try {
        window.localStorage.setItem(STORAGE_KEY, code)
      } catch {}
    },
    [usable],
  )

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      available: CURRENCIES.filter((c) => usable(c.code)),
      price: (usd: number) => formatPrice(convertUsd(usd, currency, rates), currency),
      priceSum: (amounts: number[]) =>
        formatPrice(amounts.reduce((t, usd) => t + convertUsd(usd, currency, rates), 0), currency),
    }),
    [currency, setCurrency, rates, usable],
  )

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext)
  if (!ctx) {
    // Outside the provider (e.g. admin previews): plain USD.
    return {
      currency: 'USD',
      setCurrency: () => {},
      available: CURRENCIES.filter((c) => c.code === 'USD'),
      price: (usd) => formatPrice(Math.round(usd), 'USD'),
      priceSum: (amounts) => formatPrice(amounts.reduce((t, usd) => t + Math.round(usd), 0), 'USD'),
    }
  }
  return ctx
}

/** Compact currency menu. */
export function CurrencySwitch({ className = '', id = 'currency-switch' }: { className?: string; id?: string }) {
  const { currency, setCurrency, available } = useCurrency()
  if (available.length < 2) return null
  return (
    <label htmlFor={id} className={`inline-flex items-center gap-2 ${className}`}>
      <span className="sr-only">Currency</span>
      <select
        id={id}
        value={currency}
        onChange={(e) => isCurrencyCode(e.target.value) && setCurrency(e.target.value)}
        className="bg-transparent border border-border rounded px-2 py-1.5 font-body text-xs uppercase tracking-wider text-text-muted hover:text-gold focus:outline-none focus:ring-2 focus:ring-gold cursor-pointer"
      >
        {available.map((c) => (
          <option key={c.code} value={c.code} className="bg-bg text-text">
            {c.code}
          </option>
        ))}
      </select>
    </label>
  )
}
