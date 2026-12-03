import React from 'react'
import Link from 'next/link'
import { LegalPage } from '@/components/LegalPage'

export const metadata = {
  title: 'Privacy Policy',
  description: 'How UEForged collects, uses and protects your personal information.',
  alternates: { canonical: '/privacy' },
}

const CONTACT = 'support@ueforged.com'

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 2, 2026">
      <section>
        <p>
          This policy explains how GERMANWERKS AUTOPARTS LTD, doing business as UEForged (&ldquo;UEForged&rdquo;,
          &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses and protects personal information when you visit
          ueforged.com, request a quote or place an order. We follow Canada&rsquo;s Personal Information Protection
          and Electronic Documents Act (PIPEDA) and British Columbia&rsquo;s Personal Information Protection Act.
        </p>
      </section>

      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Contact details</strong> you give us: name, email address, phone number, and city, province or
            state and country for shipping.
          </li>
          <li>
            <strong>Vehicle and order details</strong>: your vehicle, its modifications, wheel specifications,
            design and finish choices, and any notes or photos you send.
          </li>
          <li>
            <strong>Payment records</strong>: amounts, dates and methods of payments you make. We do not store card
            numbers; card payments are handled by our payment processor.
          </li>
          <li>
            <strong>How you found us</strong>: if you arrive from an ad or link, we record the campaign tags in the
            link (such as utm_source), ad click IDs, the page you first landed on and the referring website. This is
            stored in your browser and sent with any order or inquiry you submit.
          </li>
          <li>
            <strong>Technical data</strong>: our servers log IP addresses and browser details to keep the site secure
            and to block spam.
          </li>
        </ul>
      </section>

      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To respond to inquiries, confirm fitment, prepare quotes and renderings, and build and ship your order.</li>
          <li>To send you emails about your order, such as confirmations, updates and payment requests.</li>
          <li>To understand which advertising brings customers to us, so we can spend on what works.</li>
          <li>To prevent fraud and spam, and to meet our legal, tax and accounting obligations.</li>
        </ul>
        <p>We do not sell your personal information.</p>
      </section>

      <section>
        <h2>Who we share it with</h2>
        <p>Only with service providers who help us run the business, and only what they need:</p>
        <ul>
          <li>Our manufacturing partner, which receives your wheel specifications and vehicle details (not your payment details).</li>
          <li>Shipping carriers and customs brokers, which receive your name, address and phone number.</li>
          <li>Our hosting, email and payment providers.</li>
          <li>Google and Meta, for advertising measurement, as described under Cookies below.</li>
          <li>Authorised UEForged dealers, if you ordered through one.</li>
        </ul>
        <p>
          Some of these providers store or process information outside Canada, including in the United States and
          China, where it may be accessible to local authorities under their laws.
        </p>
      </section>

      <section>
        <h2>Cookies and browser storage</h2>
        <p>
          The site uses browser storage to remember how you first found us and your cookie choice, and a login
          cookie for dealers. These are needed for the site to work.
        </p>
        <p>
          With your permission, we also use <strong>Google Analytics</strong>, <strong>Google Ads</strong> and the{' '}
          <strong>Meta Pixel</strong>. They set cookies that tell us how visitors use the site and which ads lead to
          inquiries and orders, and let Google and Meta show our ads to people likely to be interested. Until you
          choose Accept in the cookie banner, Meta receives nothing and Google receives only basic signals that do
          not use cookies. You can change your choice at any time with the Cookie settings link at the bottom of
          every page.
        </p>
        <p>
          When you submit an order or contact form and have not declined cookies, we also send Meta a record of
          that event from our server, with your email address, phone number, name and city scrambled (hashed)
          first, so Meta can match it to an ad you saw without receiving those details in readable form.
        </p>
      </section>

      <section>
        <h2>How long we keep it</h2>
        <p>
          We keep order and payment records for as long as tax law requires (currently six years in Canada) and
          for the length of any warranty. Inquiries that do not become orders are deleted after two years.
        </p>
      </section>

      <section>
        <h2>Your choices</h2>
        <p>
          You can ask to see, correct or delete the personal information we hold about you, or withdraw consent to
          non-essential uses, by emailing <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. We will reply within 30 days.
          We may need to keep some records to meet legal obligations.
        </p>
      </section>

      <section>
        <h2>Security</h2>
        <p>
          The site is served over HTTPS, order data is stored on access-controlled servers, and only UEForged staff
          and the dealer who placed an order can see it.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Privacy questions or complaints: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>,{' '}
          GERMANWERKS AUTOPARTS LTD, 13039 72 Ave, Surrey, BC V3W 2N3, Canada. If we can&rsquo;t resolve your concern, you can contact the
          Office of the Information and Privacy Commissioner for British Columbia.
        </p>
        <p>
          See also our <Link href="/terms">Terms of Sale</Link>.
        </p>
      </section>
    </LegalPage>
  )
}
