'use client'

import { useEffect } from 'react'
import { captureAttribution } from '@/lib/attributionClient'

/** Records where this visitor first came from (UTM tags, ad click ids, referrer). */
export function AttributionCapture() {
  useEffect(() => {
    captureAttribution()
  }, [])
  return null
}
