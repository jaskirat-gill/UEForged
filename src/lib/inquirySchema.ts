import { z } from 'zod'
import { attributionSchema } from './attribution'
import { trackingSchema } from './trackingSchema'

/** Contact / quote form, validated in the browser and again in the server action. */
export const inquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required').max(200),
  phone: z.string().max(40).optional(),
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

export type InquiryFormValues = z.infer<typeof inquirySchema>
