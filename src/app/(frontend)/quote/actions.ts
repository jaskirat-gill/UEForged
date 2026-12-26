'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { sendInquiryNotification } from '@/lib/sendInquiryNotification'
import { inquirySchema, type InquiryFormValues } from '@/lib/inquirySchema'
import { getClientIp, rateLimit, RATE_LIMIT_MESSAGE } from '@/lib/rateLimit'
import { cleanAttribution } from '@/lib/attribution'
import { sendMetaConversion } from '@/lib/metaConversions'

export async function submitInquiry(input: InquiryFormValues): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = inquirySchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Some details are missing or invalid. Please check the form.' }
  }
  const data = parsed.data

  // Honeypot filled in: pretend success so bots get no signal.
  if (data.website) return { ok: true }

  if (!rateLimit(`inquiry:${await getClientIp()}`, 5, 15 * 60 * 1000)) {
    return { ok: false, error: RATE_LIMIT_MESSAGE }
  }

  try {
    const payload = await getPayload({ config: await config })
    const attribution = cleanAttribution(data.attribution)
    await payload.create({
      collection: 'inquiries',
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
        carDetails: {
          make: data.carMake || undefined,
          model: data.carModel || undefined,
          year: data.carYear || undefined,
        },
        wheelInterest: data.wheelInterest || undefined,
        finishPreference: data.finishPreference || undefined,
        boltPattern: data.boltPattern || undefined,
        notes: data.notes || undefined,
        status: 'new',
        attribution,
      },
    })

    // Quote requests are leads: the browser fires the matching Lead with the same event id.
    const metaConversion = sendMetaConversion({
      eventName: 'Lead',
      tracking: data.tracking,
      path: '/quote',
      email: data.email,
      phone: data.phone,
      name: data.name,
      fbclid: attribution?.fbclid,
    }).catch((err) => {
      console.error('[submitInquiry] Failed to send Meta conversion:', err)
    })

    await sendInquiryNotification(payload, {
      name: data.name,
      email: data.email,
      phone: data.phone,
      carDetails: {
        make: data.carMake,
        model: data.carModel,
        year: data.carYear,
      },
      notes: data.notes,
    }).catch((err) => {
      console.error('[submitInquiry] Failed to send notification email:', err)
    })
    await metaConversion

    return { ok: true }
  } catch (e) {
    console.error('[submitInquiry]', e)
    return { ok: false, error: 'We could not send your message just now. Please try again or email us.' }
  }
}
