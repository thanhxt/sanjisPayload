'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import * as CookieConsent from 'vanilla-cookieconsent'
import {
  ANALYTICS_CONSENT_CATEGORY,
  flushQueuedEvents,
  setAnalyticsConsent,
  trackLinkClick,
  UMAMI_BEFORE_SEND,
  UMAMI_DOMAINS,
  UMAMI_SCRIPT_SRC,
  UMAMI_WEBSITE_ID,
  umamiBeforeSend,
  type AnalyticsConsent,
} from '@/lib/analytics'

/** Fired by the cookie banner once it has started and after every choice. */
export const CONSENT_UPDATED_EVENT = 'cookie_consent_updated'

// The tracker looks this up on every send, so it must exist before the script
// loads. Setting it at import time guarantees that.
if (typeof window !== 'undefined') window[UMAMI_BEFORE_SEND] = umamiBeforeSend

function readConsent(): AnalyticsConsent {
  try {
    return CookieConsent.acceptedCategory(ANALYTICS_CONSENT_CATEGORY) ? 'granted' : 'denied'
  } catch {
    return 'denied'
  }
}

/**
 * Loads the self-hosted Umami tracker, but only after the visitor accepted the
 * "Statistik" category in the cookie banner (§ 25 Abs. 1 TDDDG). Then it
 * tracks pageviews, Core Web Vitals (`data-performance`) and clicks on
 * phone / e-mail / maps / Instagram links. Withdrawing consent stops sending
 * at once (before-send drops everything) and the banner reloads the page.
 */
export default function UmamiAnalytics() {
  const [consent, setConsent] = useState<AnalyticsConsent>('pending')

  useEffect(() => {
    const update = () => {
      const next = readConsent()
      // Set the module state right away, so events never wait for a re-render.
      setAnalyticsConsent(next)
      setConsent(next)
    }
    // The banner may already be running (e.g. after a client-side remount).
    try {
      if (CookieConsent.validConsent()) update()
    } catch {
      // Banner not started yet: wait for its event.
    }
    window.addEventListener(CONSENT_UPDATED_EVENT, update)
    return () => window.removeEventListener(CONSENT_UPDATED_EVENT, update)
  }, [])

  useEffect(() => {
    // Capture phase: still sees clicks on elements that React removes on click.
    // Without consent, trackEvent drops the click.
    document.addEventListener('click', trackLinkClick, true)
    return () => document.removeEventListener('click', trackLinkClick, true)
  }, [])

  if (consent !== 'granted') return null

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
