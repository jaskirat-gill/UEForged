import { APIError, type CollectionConfig } from 'payload'
import { staffOnly } from '../access/roles'
import { INVITE_DAYS, newInviteToken, normalizeEmail, sendDealerInviteEmail } from '../lib/dealerInvite'

/**
 * Staff type an email and save; the dealer gets an invite link and fills in their own
 * business details and password at /dealer/welcome. Ticking "Send again" emails a fresh
 * link (it also works as a password reset for an existing dealer).
 */
export const DealerInvites: CollectionConfig = {
  slug: 'dealer-invites',
  labels: { singular: 'Dealer Invite', plural: 'Dealer Invites' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'sentAt', 'dealer'],
    description: `Type a dealer's email and save: they get an invite email right away, and set up their own business name, contact details and password. Links work for ${INVITE_DAYS} days.`,
  },
  access: { read: staffOnly, create: staffOnly, update: staffOnly, delete: staffOnly },
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        const email = normalizeEmail(String(data.email ?? originalDoc?.email ?? ''))
        const send = operation === 'create' || data.sendAgain === true
        data.sendAgain = false
        if (!send) return data

        if (operation === 'create') {
          const dup = await req.payload.find({
            collection: 'dealer-invites',
            where: { email: { equals: email } },
            limit: 1,
            depth: 0,
            overrideAccess: true,
          })
          if (dup.docs[0]) {
            throw new APIError(
              'This email already has an invite. Open it under Dealer Invites and tick “Send again” to email a new link.',
              400,
              undefined,
              true,
            )
          }
        }

        const { token, tokenHash, expiresAt } = newInviteToken()
        try {
          await sendDealerInviteEmail(req.payload, email, token)
        } catch (err) {
          req.payload.logger.error({ err }, '[dealer-invites] invite email failed')
          throw new APIError('The invite email could not be sent. Check the address and try again.', 502)
        }
        return {
          ...data,
          email,
          tokenHash,
          expiresAt,
          sentAt: new Date().toISOString(),
          status: 'pending',
        }
      },
    ],
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      admin: { description: 'The dealer’s email. Saving sends the invite.' },
      hooks: { beforeValidate: [({ value }) => (typeof value === 'string' ? normalizeEmail(value) : value)] },
    },
    {
      name: 'sendAgain',
      type: 'checkbox',
      label: 'Send again',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        condition: (_data, _sibling, { operation }) => operation === 'update',
        description: 'Tick and save to email a fresh link (for an expired invite, or a dealer who forgot their password).',
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Invite sent', value: 'pending' },
        { label: 'Account set up', value: 'accepted' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'sentAt', type: 'date', label: 'Last sent', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'expiresAt', type: 'date', label: 'Link expires', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'acceptedAt', type: 'date', label: 'Set up on', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    {
      name: 'dealer',
      type: 'relationship',
      relationTo: 'dealers',
      admin: { readOnly: true, description: 'Filled in once the dealer sets up their account.' },
    },
    {
      name: 'tokenHash',
      type: 'text',
      index: true,
      access: { read: () => false },
      admin: { hidden: true },
    },
  ],
}
