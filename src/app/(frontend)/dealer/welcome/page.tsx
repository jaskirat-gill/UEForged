import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { findValidInvite } from '@/lib/findDealerInvite'
import { WelcomeForm } from './WelcomeForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Set Up Your Dealer Account',
  robots: { index: false, follow: false },
}

function suggestUsername(email: string): string {
  const base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '')
  return base.length >= 3 ? base.slice(0, 30) : ''
}

export default async function DealerWelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  const payload = await getPayload({ config: await config })
  const invite = await findValidInvite(payload, token)

  return (
    <div className="pt-20 min-h-screen flex items-center">
      <div className="w-full max-w-xl mx-auto px-6 py-24">
        <p className="font-body text-xs uppercase tracking-[0.4em] text-gold">Authorized dealers</p>
        {invite && token ? (
          <>
            <h1 className="mt-4 font-display text-4xl md:text-5xl tracking-widest text-text uppercase">
              Welcome to UEForged
            </h1>
            <p className="mt-4 font-body text-sm text-text-muted">
              Tell us about your business and choose a password. You’ll go straight into the dealer portal,
              where you can see dealer pricing and place orders.
            </p>
            <div className="mt-10 border border-border bg-surface p-6 md:p-8">
              <WelcomeForm token={token} email={invite.email} suggestedUsername={suggestUsername(invite.email)} />
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-4 font-display text-4xl md:text-5xl tracking-widest text-text uppercase">
              Link expired
            </h1>
            <p className="mt-4 font-body text-sm text-text-muted">
              This invite link has expired or was already used. If you already set up your account,{' '}
              <Link href="/dealer/login" className="text-gold underline underline-offset-4">
                log in here
              </Link>
              . Otherwise, ask your UEForged contact to send you a new invite.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
