import { z } from 'zod'

/** Sent with each form so the browser pixel and the server event can be matched up. */
export const trackingSchema = z.object({
  eventId: z.string().max(64).optional(),
  consent: z.enum(['granted', 'denied', 'unset']).optional(),
})

export type TrackingInput = z.infer<typeof trackingSchema>
