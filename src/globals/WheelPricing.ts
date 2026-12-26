import type { GlobalConfig } from 'payload'
import { isDealerUser, isStaffUser, staffOnly } from '../access/roles'

export const WheelPricing: GlobalConfig = {
  slug: 'wheel-pricing',
  label: 'Wheel Pricing Rules',
  access: {
    read: () => true,
    update: staffOnly,
  },
  fields: [
    {
      name: 'basePricePerWheel',
      type: 'number',
      label: 'Base price per wheel (dealer chart)',
      min: 0,
      // Kept off the public REST API; wheel pages read it on the server to show retail prices.
      access: { read: ({ req }) => isStaffUser(req) || isDealerUser(req) },
      admin: {
        description:
          'Retail list price per wheel for the smallest size, monoblock, before size, construction and option adjustments. The dealer price chart starts from this. Also used as the public "From" price and the price estimator on wheel pages (full retail, no dealer discount). Leave empty to use the lowest starting price set on a design.',
      },
    },
    {
      name: 'diameterOptions',
      type: 'array',
      label: 'Front/Rear Diameter Options',
      admin: {
        description: 'Per-wheel price adjustments by diameter (e.g. 19\", 20\", 21\").',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        {
          name: 'priceDelta',
          type: 'number',
          label: 'Price delta per wheel',
          required: true,
        },
      ],
    },
    {
      name: 'widthOptions',
      type: 'array',
      label: 'Front/Rear Width Options',
      admin: {
        description: 'Per-wheel price adjustments by width (e.g. 9\", 10.5\").',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        {
          name: 'priceDelta',
          type: 'number',
          label: 'Price delta per wheel',
          required: true,
        },
      ],
    },
    {
      name: 'constructionOptions',
      type: 'array',
      label: 'Construction Options',
      admin: {
        description: 'Monoblock vs modular construction pricing.',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        {
          name: 'priceDelta',
          type: 'number',
          label: 'Price delta per wheel',
          required: true,
        },
      ],
    },
    {
      name: 'beadlockOptions',
      type: 'array',
      label: 'Beadlock Options',
      admin: {
        description: 'Beadlock options (Beadlock, No beadlock, Rear only).',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        {
          name: 'priceDelta',
          type: 'number',
          label: 'Price delta per wheel',
          required: true,
        },
      ],
    },
  ],
}

