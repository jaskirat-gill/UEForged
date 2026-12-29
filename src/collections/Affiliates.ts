import type { CollectionConfig } from 'payload'
import { staffOnly } from '../access/roles'
import { AFFILIATE_CODE_RE, normalizeAffiliateCode } from '../lib/affiliateCode'

export const Affiliates: CollectionConfig = {
  slug: 'affiliates',
  labels: { singular: 'Affiliate', plural: 'Affiliates' },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'name', 'discountPercent', 'commissionPercent', 'active'],
    description:
      'Affiliate and discount codes. Customers type the code on the order page, or use the link https://ueforged.com/?ref=THEIRCODE (any page works), which fills it in for them. The discount comes off the order automatically when you add prices.',
  },
  access: { read: staffOnly, create: staffOnly, update: staffOnly, delete: staffOnly },
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'Who the code belongs to (a person, shop or promotion).' } },
    { name: 'email', type: 'email' },
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [({ value }) => normalizeAffiliateCode(value)] },
      validate: (value: string | null | undefined) =>
        AFFILIATE_CODE_RE.test(value ?? '') || 'Use 3 to 30 letters, numbers, dashes or underscores.',
      admin: { description: 'What customers type at checkout. Saved in capitals.' },
    },
    {
      name: 'discountPercent',
      label: 'Customer discount (%)',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      max: 50,
      admin: { description: 'Taken off the wheels subtotal. Use 0 to track sales without a discount.' },
    },
    {
      name: 'commissionPercent',
      label: 'Commission (%)',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      max: 50,
      admin: { description: 'The affiliate’s share of the wheels subtotal, before the customer discount, shipping and tax.' },
    },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { description: 'Untick to stop the code working.' } },
    { name: 'notes', type: 'textarea' },
    {
      name: 'orders',
      type: 'join',
      collection: 'orders',
      on: 'affiliate',
      admin: { defaultColumns: ['orderNumber', 'name', 'commission', 'commissionPaid', 'status', 'createdAt'], allowCreate: false },
    },
  ],
}
