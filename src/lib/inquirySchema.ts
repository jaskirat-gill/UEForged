import { z } from 'zod'
import { attributionSchema } from './attribution'
import { trackingSchema } from './trackingSchema'

const phoneDigits = (v: string | undefined) => (v ?? '').replace(/\D/g, '')

/** Contact / quote form, validated in the browser and again in the server action. Phone or email is enough. */
export const inquirySchema = z
  .object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, 'Enter a valid email'),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .refine((v) => !v || phoneDigits(v).length >= 7, 'Enter a valid phone number'),
  carMake: z.string().max(80).optional(),
  carModel: z.string().max(80).optional(),
  carYear: z.string().max(10).optional(),
  wheelInterest: z.string().max(100).optional(),
  finishPreference: z.string().max(100).optional(),
  boltPattern: z.string().max(40).optional(),
  notes: z.string().max(5000).optional(),
  /** Honeypot: hidden from people, filled in by bots. */
  website: z.string().max(500).optional(),
  attribution: attributionSchema.optional(),
  tracking: trackingSchema.optional(),
})
  .refine((d) => Boolean(d.email) || phoneDigits(d.phone).length >= 7, {
    message: 'Add a phone number or an email so we can reply',
    path: ['phone'],
  })

export type InquiryFormValues = z.infer<typeof inquirySchema>
