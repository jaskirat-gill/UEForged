import React from 'react'
import { Bebas_Neue, Cormorant_Garamond, DM_Sans } from 'next/font/google'
import './styles.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CursorGlow } from '@/components/animations/CursorGlow'
import { SITE_URL } from '@/lib/site'
import { AttributionCapture } from '@/components/AttributionCapture'
import { TrackingScripts } from '@/components/tracking/TrackingScripts'
import { TrackingRuntime } from '@/components/tracking/TrackingRuntime'
import { getTrackingConfig, hasTracking } from '@/lib/trackingConfig'
import { headers } from 'next/headers'
import { CurrencyProvider } from '@/components/currency/CurrencyProvider'
import { getCurrencyRates } from '@/lib/exchangeRate'
import { guessCurrencyFromHeader } from '@/lib/currency'

const bebas = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
  display: 'swap',
})

const cormorant = Cormorant_Garamond({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-cormorant',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

// Tracking IDs come from the server environment at request time, so render every page on demand.
export const dynamic = 'force-dynamic'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'UEForged | Custom Forged Wheels',
    template: '%s | UEForged',
  },
  description:
    'Luxury custom forged car wheels, made to order for your car. Explore the collection, then design, render and order your set.',
  openGraph: {
    type: 'website',
    siteName: 'UEForged',
    locale: 'en_CA',
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'UEForged',
  alternateName: 'Upper Echelon Forged',
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
}

export default async function FrontendLayout(props: { children: React.ReactNode }) {
  const { children } = props
  const tracking = getTrackingConfig()
  const [{ rates }, requestHeaders] = await Promise.all([getCurrencyRates(), headers()])
  const initialCurrency = guessCurrencyFromHeader(requestHeaders.get('accept-language'))

  return (
    <html lang="en" className={`${bebas.variable} ${cormorant.variable} ${dmSans.variable}`}>
      <body className="min-h-screen flex flex-col bg-bg text-text">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <TrackingScripts config={tracking} />
        <AttributionCapture />
        <CursorGlow />
        <CurrencyProvider rates={rates} initialCurrency={initialCurrency}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer showCookieSettings={hasTracking(tracking)} />
        </CurrencyProvider>
        {hasTracking(tracking) && <TrackingRuntime />}
      </body>
    </html>
  )
}
