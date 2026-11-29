'use client'

import { useEffect } from 'react'
import { trackVoucherPurchase } from '@/lib/analytics'

/** Sends the completed purchase to Umami's Revenue report from the /return page. Renders nothing. */
export default function TrackVoucherPurchase({
  orderRef,
  amount,
  currency,
}: {
  orderRef: string
  amount: number
  currency: string
}) {
  useEffect(() => {
    trackVoucherPurchase({ orderRef, amount, currency })
  }, [orderRef, amount, currency])

  return null
}
