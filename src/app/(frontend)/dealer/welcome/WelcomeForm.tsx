'use client'

import React, { useActionState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { acceptDealerInvite, type WelcomeState } from './actions'

const initialState: WelcomeState = { error: null }

export function WelcomeForm({
  token,
  email,
  suggestedUsername,
}: {
  token: string
  email: string
  suggestedUsername: string
}) {
  const [state, formAction, pending] = useActionState(acceptDealerInvite.bind(null, token), initialState)
  const v = state.values ?? {}
  const e = state.fieldErrors ?? {}

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <div>
        <p className="block font-body text-sm text-text-muted mb-2">Email</p>
        <p className="font-body text-text break-all">{email}</p>
      </div>
      <Input id="w-company" name="companyName" label="Business name" autoComplete="organization" defaultValue={v.companyName} error={e.companyName} required />
      <div className="grid gap-6 md:grid-cols-2">
        <Input id="w-contact" name="contactName" label="Your name" autoComplete="name" defaultValue={v.contactName} error={e.contactName} required />
        <Input id="w-phone" name="phone" type="tel" label="Phone" autoComplete="tel" defaultValue={v.phone} error={e.phone} required />
      </div>
      <Input
        id="w-region"
        name="region"
        label="City and province / state"
        placeholder="e.g. Surrey, BC"
        autoComplete="address-level2"
        defaultValue={v.region}
        error={e.region}
        required
      />
      <Input
        id="w-username"
        name="username"
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        defaultValue={v.username ?? suggestedUsername}
        error={e.username}
        required
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Input id="w-password" name="password" type="password" label="Password" autoComplete="new-password" error={e.password} required />
        <Input id="w-confirm" name="confirm" type="password" label="Confirm password" autoComplete="new-password" error={e.confirm} required />
      </div>
      <p className="font-body text-xs text-text-muted">You can log in later with your username or your email.</p>
      {state.error && (
        <p role="alert" className="font-body text-sm text-red-500">
          {state.error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={pending} className="w-full">
        {pending ? 'Setting up…' : 'Create my dealer account'}
      </Button>
    </form>
  )
}
