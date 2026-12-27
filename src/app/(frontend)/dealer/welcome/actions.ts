'use server'

import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { setDealerSessionCookie } from '@/lib/dealerSession'
import { findValidInvite } from '@/lib/findDealerInvite'
import { sendDealerJoinedNotification } from '@/lib/dealerInvite'

export type WelcomeFields = {
  companyName: string
  contactName: string
  phone: string
  region: string
  username: string
}

export type WelcomeState = {
  error: string | null
  fieldErrors?: Partial<Record<keyof WelcomeFields | 'password' | 'confirm', string>>
  values?: Partial<WelcomeFields>
}

const USERNAME_RE = /^[a-z0-9._-]{3,30}$/

/** Finishes an invite: the dealer's own details + password become their account, then they're signed in. */
export async function acceptDealerInvite(token: string, _prev: WelcomeState, formData: FormData): Promise<WelcomeState> {
  const get = (k: string) => String(formData.get(k) ?? '').trim()
  const values: WelcomeFields = {
    companyName: get('companyName'),
    contactName: get('contactName'),
    phone: get('phone'),
    region: get('region'),
    username: get('username').toLowerCase(),
  }
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')

  const fieldErrors: WelcomeState['fieldErrors'] = {}
  if (!values.companyName) fieldErrors.companyName = 'Enter your business name.'
  if (!values.contactName) fieldErrors.contactName = 'Enter your name.'
  if (values.phone.replace(/\D/g, '').length < 7) fieldErrors.phone = 'Enter a phone number we can reach you at.'
  if (!values.region) fieldErrors.region = 'Enter the city and province or state you serve.'
  if (!USERNAME_RE.test(values.username))
    fieldErrors.username = '3–30 characters: lowercase letters, numbers, dots, dashes or underscores.'
  if (password.length < 8) fieldErrors.password = 'Use at least 8 characters.'
  else if (password !== confirm) fieldErrors.confirm = 'The passwords don’t match.'
  if (Object.keys(fieldErrors).length) return { error: 'Please fix the highlighted fields.', fieldErrors, values }

  const payload = await getPayload({ config: await config })
  const invite = await findValidInvite(payload, token)
  if (!invite) return { error: 'This invite link has expired or was already used. Ask UEForged to send a new one.', values }

  const existing = await payload.find({
    collection: 'dealers',
    where: { email: { equals: invite.email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const current = existing.docs[0]

  const taken = await payload.find({
    collection: 'dealers',
    where: { username: { equals: values.username } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (taken.docs[0] && taken.docs[0].id !== current?.id) {
    return { error: 'Please fix the highlighted fields.', fieldErrors: { username: 'That username is taken. Try another.' }, values }
  }

  const details = { ...values, email: invite.email, password }
  const dealer = current
    ? await payload.update({ collection: 'dealers', id: current.id, data: details, overrideAccess: true })
    : await payload.create({
        collection: 'dealers',
        data: { ...details, tierMode: 'auto', discountPercent: 0, active: true },
        overrideAccess: true,
      })

  await payload.update({
    collection: 'dealer-invites',
    id: invite.id,
    data: { status: 'accepted', acceptedAt: new Date().toISOString(), dealer: dealer.id, tokenHash: null },
    overrideAccess: true,
  })

  await sendDealerJoinedNotification(payload, { ...values, email: invite.email }).catch((err) =>
    payload.logger.error({ err }, '[dealer-welcome] staff notification failed'),
  )

  if (dealer.active !== false) {
    try {
      const result = await payload.login({ collection: 'dealers', data: { email: invite.email, password } })
      if (result.token) await setDealerSessionCookie(payload, result.token)
    } catch {
      redirect('/dealer/login')
    }
    redirect('/dealer')
  }
  redirect('/dealer/login')
}
