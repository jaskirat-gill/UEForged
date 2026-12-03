import type { Field } from 'payload'
import { isStaffUser } from '../../access/roles'

const text = (name: string, label: string): Field => ({ name, label, type: 'text', admin: { readOnly: true } })

/** Staff-only, read-only group showing where the customer first came from. */
export const attributionField: Field = {
  name: 'attribution',
  type: 'group',
  label: 'Marketing attribution',
  access: { read: ({ req }) => isStaffUser(req) },
  admin: {
    description: 'Where this customer first came from (ad tags and referrer), captured automatically.',
  },
  fields: [
    {
      type: 'row',
      fields: [text('utmSource', 'Source'), text('utmMedium', 'Medium'), text('utmCampaign', 'Campaign')],
    },
    { type: 'row', fields: [text('utmTerm', 'Term'), text('utmContent', 'Content')] },
    { type: 'row', fields: [text('gclid', 'Google click ID'), text('fbclid', 'Meta click ID')] },
    { type: 'row', fields: [text('landingPage', 'Landing page'), text('referrer', 'Referrer')] },
    text('firstSeen', 'First visit'),
  ],
}
