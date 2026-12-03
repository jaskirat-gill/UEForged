import React from 'react'
import Link from 'next/link'
import { LegalPage } from '@/components/LegalPage'

export const metadata = {
  title: 'Terms of Sale',
  description: 'Terms for ordering custom forged wheels from UEForged, including deposits, production and shipping.',
  alternates: { canonical: '/terms' },
}

const CONTACT = 'support@ueforged.com'

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Sale" updated="December 2, 2026">
      <section>
        <p>
          These terms apply to every order placed with GERMANWERKS AUTOPARTS LTD, doing business as UEForged
          (&ldquo;UEForged&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), through ueforged.com, by email or through an authorised dealer. By placing an
          order you agree to them.
        </p>
      </section>

      <section>
        <h2>1. Made to order</h2>
        <p>
          Every UEForged wheel is custom made for your vehicle, size and finish. Submitting the order form is a
          request, not a purchase: we confirm fitment and send you a written quote. Your order is accepted when you
          pay the rendering deposit.
        </p>
      </section>

      <section>
        <h2>2. Rendering deposit</h2>
        <p>
          A <strong>non-refundable rendering deposit</strong> of <strong>$300 CAD</strong> is required before design work begins. It pays for engineering and 3D rendering of your wheels, which starts
          as soon as it is received, so it is not refunded if you cancel. It is credited toward the total price of
          your order.
        </p>
      </section>

      <section>
        <h2>3. Rendering approval</h2>
        <p>
          We send you a full 3D rendering to approve before any metal is cut. Revisions before approval are included
          within reason. Once you approve the rendering, the specifications are final and production begins.
        </p>
      </section>

      <section>
        <h2>4. Production payment and cancellation</h2>
        <p>
          When you approve the rendering, the full order price less the rendering deposit is due. Production begins
          once this payment is received. Because each set is made only for you, orders cannot be cancelled or refunded once production has started.
          If you cancel after approving the rendering but before production starts, we refund what you paid less the
          rendering deposit.
        </p>
      </section>

      <section>
        <h2>5. Lead times</h2>
        <p>
          Production typically takes 25 to 35 days after rendering approval, plus shipping. Lead times are estimates,
          not guarantees, and can be affected by material supply, finishing and customs. We keep you updated
          throughout.
        </p>
      </section>

      <section>
        <h2>6. Prices and taxes</h2>
        <p>
          Prices are quoted in Canadian or US dollars as stated on your quote. Applicable taxes (such as GST/PST or
          HST), duties and brokerage are shown on your quote or invoice. Your order is paid in full before production
          begins, as set out in section 4.
        </p>
      </section>

      <section>
        <h2>7. Fitment</h2>
        <p>
          We confirm fitment from the vehicle details and specifications you provide. If you supply your own
          specifications, you are responsible for them. Please test fit each wheel before mounting tyres; mounted
          wheels are not eligible for fitment claims. Have wheels installed and torqued by a qualified professional.
        </p>
      </section>

      <section>
        <h2>8. Shipping and delivery</h2>
        <p>
          Risk passes to you when the order is delivered. Inspect your shipment on arrival and tell us about any
          shipping damage within 48 hours, with photos, so we can make a claim with the carrier.
        </p>
      </section>

      <section>
        <h2>9. Warranty</h2>
        <p>
          UEForged wheels carry a <strong>five-year warranty against manufacturing defects</strong> in materials and
          workmanship, starting on the date your wheels are delivered. If a wheel has a manufacturing defect, we will
          repair or replace it at our option. The warranty does not cover damage from impacts, curbs, potholes or
          accidents, improper installation or fitment, modification, misuse, or normal wear of the finish.
        </p>
        <p>
          To make a claim, email us your order number, a description of the problem and photos.
        </p>
      </section>

      <section>
        <h2>10. Liability</h2>
        <p>
          To the extent allowed by law, our total liability for any order is limited to the amount you paid for it,
          and we are not liable for indirect or consequential losses. Nothing in these terms limits rights you have
          under consumer protection law that cannot be waived.
        </p>
      </section>

      <section>
        <h2>11. Governing law</h2>
        <p>
          These terms are governed by the laws of British Columbia and the federal laws of Canada that apply there.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          GERMANWERKS AUTOPARTS LTD, doing business as UEForged, 13039 72 Ave, Surrey, BC V3W 2N3, Canada, 
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. See also our <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </section>
    </LegalPage>
  )
}
