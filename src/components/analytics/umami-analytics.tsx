'use client'

import { useEffect } from 'react'
import Script from 'next/script'
import {
  flushQueuedEvents,
  trackLinkClick,
  UMAMI_BEFORE_SEND,
  UMAMI_DOMAINS,
  UMAMI_SCRIPT_SRC,
  UMAMI_WEBSITE_ID,
  umamiBeforeSend,
} from '@/lib/analytics'

// The tracker looks this up on every send, so it must exist before the script
// loads. Setting it at import time guarantees that.
if (typeof window !== 'undefined') window[UMAMI_BEFORE_SEND] = umamiBeforeSend

/**
 * Loads the self-hosted Umami tracker: pageviews, Core Web Vitals
 * (`data-performance`), and clicks on phone / e-mail / maps / Instagram links.
 */
export default function UmamiAnalytics() {
  useEffect(() => {
    // Capture phase: still sees clicks on elements that React removes on click.
    document.addEventListener('click', trackLinkClick, true)
    return () => document.removeEventListener('click', trackLinkClick, true)
  }, [])

  return (
    <Script
      src={UMAMI_SCRIPT_SRC}
      data-website-id={UMAMI_WEBSITE_ID}
      data-domains={UMAMI_DOMAINS.join(',')}
      data-before-send={UMAMI_BEFORE_SEND}
      data-performance="true"
      strategy="afterInteractive"
      onLoad={flushQueuedEvents}
    />
  )
}
