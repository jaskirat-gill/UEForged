'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { inquirySchema, type InquiryFormValues } from '@/lib/inquirySchema'
import { readAttribution } from '@/lib/attributionClient'
import { newTracking, trackLead } from '@/lib/tracking'
import { motion } from 'framer-motion'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { InquirySuccessView } from '@/components/InquirySuccessView'
import { submitInquiry } from './actions'
import { useCurrency } from '@/components/currency/CurrencyProvider'

type FormValues = InquiryFormValues

/** A wheel page estimate, recalculated on the server. perWheelUsd lists all four wheels. */
export type QuoteEstimate = { wheelName: string; options: string[]; perWheelUsd: number[] }

interface QuoteFormProps {
  wheels: { id: string; name: string }[]
  prefilledWheel?: string | null
  /** The estimate the visitor built on a wheel page, if they came from one. */
  estimate?: QuoteEstimate | null
}

export function QuoteForm({ wheels, prefilledWheel, estimate }: QuoteFormProps) {
  const { priceSum, price } = useCurrency()
  const estimateText = estimate
    ? `${estimate.wheelName} · ${estimate.options.join(' · ')}\nEstimate: ${priceSum(estimate.perWheelUsd)} for a set of 4 (${price(estimate.perWheelUsd[0])} per wheel)`
    : null
  const [success, setSuccess] = useState(false)
  // Phones show the essentials first; desktop always shows every field.
  const [showMore, setShowMore] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      wheelInterest: prefilledWheel ?? undefined,
    },
  })

  React.useEffect(() => {
    if (prefilledWheel) {
      const wheel = wheels.find((w) => w.id === prefilledWheel || w.name === prefilledWheel)
      if (wheel) setValue('wheelInterest', wheel.id)
    }
  }, [prefilledWheel, wheels, setValue])

  const onSubmit = async (data: FormValues) => {
    setSubmitError(null)
    const tracking = newTracking()
    const result = await submitInquiry({
      name: data.name,
      email: data.email,
      phone: data.phone,
      carMake: data.carMake,
      carModel: data.carModel,
      carYear: data.carYear,
      wheelInterest: data.wheelInterest,
      finishPreference: data.finishPreference,
      boltPattern: data.boltPattern,
      notes: [estimateText ? `From the wheel page estimate:\n${estimateText}` : null, data.notes].filter(Boolean).join('\n\n') || undefined,
      website: data.website,
      attribution: readAttribution(),
      tracking,
    })
    if (result.ok) {
      trackLead(tracking.eventId, 'quote')
      setSuccess(true)
    } else {
      setSubmitError(result.error)
    }
  }

  if (success) {
    return (
      <InquirySuccessView
        cta={{ label: 'Explore our wheels', href: '/wheels' }}
      />
    )
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit(onSubmit)}
      className="relative max-w-xl mx-auto space-y-6"
    >
      {/* Honeypot: hidden from people, left empty. Bots that fill it are ignored. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="quote-website">Website</label>
        <input id="quote-website" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>
      {estimateText && (
        <div className="rounded border border-gold/40 bg-surface p-4">
          <p className="font-body text-xs uppercase tracking-wider text-gold">Your estimate</p>
          <p className="font-body text-sm text-text mt-1 whitespace-pre-line">{estimateText}</p>
          <p className="font-body text-xs text-text-muted mt-2">We&apos;ll include this with your request.</p>
        </div>
      )}
      <Input
        label="Name"
        {...register('name')}
        error={errors.name?.message}
        placeholder="Your name"
        autoComplete="name"
        required
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Phone"
          type="tel"
          {...register('phone')}
          error={errors.phone?.message}
          placeholder="We can call or text"
          autoComplete="tel"
          inputMode="tel"
        />
        <Input
          label="Email"
          type="email"
          {...register('email')}
          error={errors.email?.message}
          placeholder="you@example.com"
          autoComplete="email"
        />
      </div>
      <p className="-mt-3 font-body text-xs text-text-muted">Phone or email is enough, whichever you prefer.</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        <Input
          label="Car make"
          {...register('carMake')}
          error={errors.carMake?.message}
          placeholder="e.g. BMW"
        />
        <Input
          label="Car model"
          {...register('carModel')}
          error={errors.carModel?.message}
          placeholder="e.g. M4"
        />
        <div className={showMore ? 'col-span-2 md:col-span-1' : 'hidden md:block'}>
          <Input
            label="Year"
            {...register('carYear')}
            error={errors.carYear?.message}
            placeholder="e.g. 2024"
            inputMode="numeric"
          />
        </div>
      </div>
      <Select
        label="Wheel"
        options={wheels.map((w) => ({ value: w.id, label: w.name }))}
        placeholder="Select a wheel (optional)"
        {...register('wheelInterest')}
        error={errors.wheelInterest?.message}
      />
      <div className={showMore ? 'space-y-6' : 'hidden md:block md:space-y-6'}>
        <Input
          label="Finish preference"
          {...register('finishPreference')}
          error={errors.finishPreference?.message}
          placeholder="e.g. Gloss Black, Matte Bronze"
        />
        <Input
          label="Bolt pattern"
          {...register('boltPattern')}
          error={errors.boltPattern?.message}
          placeholder="e.g. 5x112"
        />
        <Textarea
          label="Additional notes"
          {...register('notes')}
          error={errors.notes?.message}
          placeholder="Tell us about your build..."
        />
      </div>
      {!showMore && (
        <button
          type="button"
          onClick={() => setShowMore(true)}
          className="md:hidden font-body text-sm text-gold hover:text-gold-highlight"
        >
          + More details (optional)
        </button>
      )}
      {submitError && (
        <p className="font-body text-sm text-red-500">{submitError}</p>
      )}
      <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto">
        {isSubmitting ? 'Sending...' : 'Get my free quote'}
      </Button>
    </motion.form>
  )
}
