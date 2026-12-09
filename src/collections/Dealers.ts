import { APIError, type Access, type CollectionConfig } from 'payload'
import { isStaffUser, staffOnly } from '../access/roles'
import { DEALER_TIERS, getDealerStanding, TIER_WINDOW_DAYS } from '../lib/dealerTiers'

const tierSummary = DEALER_TIERS.map((t) => `${t.name} ${t.minSets}+ sets: ${t.discountPercent}%`).join(' · ')

/** Staff see every dealer; a signed-in dealer can read only their own record. */
const staffOrSelf: Access = ({ req }) => {
  if (isStaffUser(req)) return true
  if (req.user?.collection === 'dealers') return { id: { equals: req.user.id } }
  return false
}

export const Dealers: CollectionConfig = {
  slug: 'dealers',
  labels: { singular: 'Dealer', plural: 'Dealers' },
  admin: {
    useAsTitle: 'companyName',
    defaultColumns: ['companyName', 'username', 'contactName', 'currentTier', 'active'],
    description:
      'Authorized dealer accounts for the dealer portal at /dealer. Create the username and password here and send them to the dealer.',
  },
  auth: {
    loginWithUsername: { allowEmailLogin: true, requireEmail: false },
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60 * 12,
  },
  access: {
    read: staffOrSelf,
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
    unlock: staffOnly,
  },
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (user?.active === false) {
          throw new APIError('This dealer account is inactive. Please contact UEForged.', 403)
        }
      },
    ],
  },
  fields: [
    { name: 'companyName', type: 'text', required: true },
    { name: 'contactName', type: 'text' },
    { name: 'phone', type: 'text' },
    { name: 'region', type: 'text', admin: { description: 'City, province / state or territory served' } },
    {
      name: 'tierMode',
      type: 'select',
      label: 'Dealer tier',
      defaultValue: 'auto',
      required: true,
      options: [
        { label: 'Automatic (by sales volume)', value: 'auto' },
        { label: 'Manual (fixed concession)', value: 'manual' },
      ],
      admin: {
        position: 'sidebar',
        description: `Automatic sets the concession from sets of 4 wheels ordered in the last ${TIER_WINDOW_DAYS} days (orders in production, shipped or delivered). ${tierSummary}`,
      },
    },
    {
      name: 'currentTier',
      type: 'text',
      label: 'Current tier',
      virtual: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Worked out live from this dealer’s orders.' },
      hooks: {
        afterRead: [
          async ({ data, req }) => {
            if (!data?.id) return null
            const s = await getDealerStanding(req.payload, data as never)
            const base = s.mode === 'manual' ? `Manual · ${s.discountPercent}%` : `${s.tier.name} · ${s.discountPercent}%`
            const next = s.nextTier ? ` · ${s.setsToNextTier} sets to ${s.nextTier.name}` : ''
            return `${base} · ${s.sets} sets in last 12 months${next}`
          },
        ],
      },
    },
    {
      name: 'discountPercent',
      type: 'number',
      label: 'Manual concession (%)',
      defaultValue: 0,
      min: 0,
      max: 60,
      required: true,
      admin: {
        position: 'sidebar',
        condition: (data) => data?.tierMode === 'manual',
        description: 'Only used when the dealer tier is set to Manual. Percentage off retail list price.',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Untick to block this dealer from logging in.' },
    },
    {
      name: 'notes',
      type: 'textarea',
      access: { read: ({ req }) => isStaffUser(req) },
      admin: { description: 'Internal only. Dealers never see this.' },
    },
  ],
}
