/**
 * Privacy-safe helpers around the self-hosted Umami tracker.
 *
 * Umami only runs with consent (cookie-banner category "analytics",
 * § 25 Abs. 1 TDDDG): without it the script is not loaded and no event is sent.
 *
 * The privacy policy promises that Umami stores no personal data, so event data
 * must never contain names, e-mail addresses of guests, phone numbers or Stripe
 * ids. Only our own business details (e.g. which of our addresses was clicked)
 * and anonymous facts (amount, language, which button) belong here.
 */

export type UmamiEventData = Record<string, string | number | boolean>

/** The part of the tracker's payload we touch; everything else passes through. */
export type UmamiPayload = { url?: string; referrer?: string } & Record<string, unknown>

declare global {
  interface Window {
    umami?: { track: (eventName: string, data?: UmamiEventData) => unknown }
    umamiBeforeSend?: (type: string, payload: UmamiPayload) => UmamiPayload | null
  }
}

export const UMAMI_SCRIPT_SRC = 'https://umami.sanjiskitchen.de/script.js'
export const UMAMI_WEBSITE_ID = 'd6fc4869-fc14-4e60-8d83-054916944289'
/** Only these hosts are counted, so localhost and PR preview deploys stay out of the stats. */
export const UMAMI_DOMAINS = ['sanjiskitchen.de', 'www.sanjiskitchen.de']
/** Name of the window function the tracker runs on every payload (`data-before-send`). */
export const UMAMI_BEFORE_SEND = 'umamiBeforeSend'
/** Cookie-banner category that has to be accepted before Umami may run. */
export const ANALYTICS_CONSENT_CATEGORY = 'analytics'

/**
 * `pending` until the cookie banner has told us the visitor's choice (it starts
 * after the first render), then `granted` or `denied`.
 */
export type AnalyticsConsent = 'pending' | 'granted' | 'denied'
let consent: AnalyticsConsent = 'pending'

export const AnalyticsEvent = {
  phoneClick: 'phone-click',
  emailClick: 'email-click',
  directionsClick: 'directions-click',
  instagramClick: 'instagram-click',
  languageSwitch: 'language-switch',
  newYearPopupShown: 'nye-popup-shown',
  newYearPopupDismissed: 'nye-popup-dismissed',
  newYearPopupCta: 'nye-popup-cta',
  holidayNoticeShown: 'holiday-notice-shown',
  holidayNoticeDismissed: 'holiday-notice-dismissed',
  reservationCookieSettings: 'reservation-cookie-settings',
  voucherPurchase: 'voucher-purchase',
} as const

export type AnalyticsEventName = (typeof AnalyticsEvent)[keyof typeof AnalyticsEvent]

/** Query parameters that must never reach analytics: Stripe's checkout session id on /return. */
export const SENSITIVE_QUERY_PARAMS = ['session_id']

/**
 * Events fired before the tracker can send (the banner hasn't reported yet, or
 * the script is still loading, e.g. the purchase on /return) wait here in
 * memory. They are sent only if consent is granted and dropped if it is denied,
 * so nothing from before a visitor's consent is ever sent. Capped so a blocked
 * tracker can't grow it without bound.
 */
export const MAX_QUEUED_EVENTS = 20
const queuedEvents: Array<[AnalyticsEventName, UmamiEventData | undefined]> = []

function send(umami: NonNullable<Window['umami']>, name: AnalyticsEventName, data?: UmamiEventData) {
  try {
    umami.track(name, data)
  } catch {
    // Analytics must never break the page.
  }
}

/** Record the visitor's analytics choice. Denying drops everything still queued. */
export function setAnalyticsConsent(next: AnalyticsConsent): void {
  consent = next
  if (next === 'denied') queuedEvents.length = 0
}

export function getAnalyticsConsent(): AnalyticsConsent {
  return consent
}

/** Track a custom event: sent with consent, dropped without, queued while unknown. No-op on the server. */
export function trackEvent(name: AnalyticsEventName, data?: UmamiEventData): void {
  if (typeof window === 'undefined' || consent === 'denied') return
  const umami = window.umami
  if (consent === 'pending' || !umami) {
    if (queuedEvents.length < MAX_QUEUED_EVENTS) queuedEvents.push([name, data])
    return
  }
  send(umami, name, data)
}

/** Send everything queued before the tracker loaded. Called from the script's onLoad. */
export function flushQueuedEvents(): void {
  if (typeof window === 'undefined' || consent !== 'granted') return
  const umami = window.umami
  if (!umami) return
  for (const [name, data] of queuedEvents.splice(0)) send(umami, name, data)
}

const trackedPurchases = new Set<string>()

/**
 * Track a completed voucher purchase for Umami's Revenue report. The /return
 * page only renders this for a newly created order, so reloads don't count
 * twice; the in-memory guard covers effects that run twice on one page.
 * Nothing is stored on the visitor's device (§ 25 TDDDG), and `orderRef` is
 * never sent.
 */
export function trackVoucherPurchase({
  orderRef,
  amount,
  currency,
}: {
  orderRef: string
  amount: number
  currency: string
}): void {
  if (!orderRef || !Number.isFinite(amount) || amount <= 0) return
  if (trackedPurchases.has(orderRef)) return
  trackedPurchases.add(orderRef)
  trackEvent(AnalyticsEvent.voucherPurchase, { revenue: amount, currency: currency.toUpperCase() })
}

/** Remove sensitive query parameters from an absolute or relative URL; anything else is returned unchanged. */
export function stripSensitiveParams(value: string): string
export function stripSensitiveParams(value: string | undefined): string | undefined
export function stripSensitiveParams(value: string | undefined): string | undefined {
  if (!value || !value.includes('?')) return value
  try {
    const isAbsolute = /^[a-z][a-z\d+.-]*:/i.test(value)
    const url = new URL(value, 'https://placeholder.invalid')
    const found = SENSITIVE_QUERY_PARAMS.filter((param) => url.searchParams.has(param))
    if (found.length === 0) return value
    for (const param of found) url.searchParams.delete(param)
    return isAbsolute ? url.toString() : `${url.pathname}${url.search}${url.hash}`
  } catch {
    return value
  }
}

/**
 * Runs on every payload before the tracker sends it (`data-before-send`).
 * Returning null makes the tracker drop it: that stops sending at once if
 * consent is withdrawn while the script is still loaded on the page.
 */
export function umamiBeforeSend(_type: string, payload: UmamiPayload): UmamiPayload | null {
  if (consent !== 'granted') return null
  return {
    ...payload,
    url: stripSensitiveParams(payload.url),
    referrer: stripSensitiveParams(payload.referrer),
  }
}

/**
 * Which event, if any, a click on this link counts as. Covers the contact
 * links guests use to reach us: phone, e-mail, Google Maps and Instagram.
 */
export function eventForLink(href: string): { name: AnalyticsEventName; data: UmamiEventData } | null {
  const lower = href.trim().toLowerCase()
  if (lower.startsWith('tel:')) return { name: AnalyticsEvent.phoneClick, data: {} }
  if (lower.startsWith('mailto:')) {
    // Only our own addresses are linked on the site, so the address is not personal data.
    const address = lower.slice('mailto:'.length).split('?')[0]
    return { name: AnalyticsEvent.emailClick, data: { address } }
  }

  let url: URL
  try {
    url = new URL(lower)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\./, '')
  const isMapsPath = url.pathname.startsWith('/maps')
  if (
    host === 'maps.app.goo.gl' ||
    host === 'maps.google.com' ||
    (host === 'goo.gl' && isMapsPath) ||
    (host.startsWith('google.') && isMapsPath)
  ) {
    return { name: AnalyticsEvent.directionsClick, data: {} }
  }
  if (host === 'instagram.com') return { name: AnalyticsEvent.instagramClick, data: {} }
  return null
}

/**
 * Document-level click handler: tracks clicks on contact links anywhere on the
 * site without touching the link itself, so tel:/mailto: open instantly.
 * Adds where the link sits (`placement`) and an optional `data-analytics-label`.
 */
export function trackLinkClick(event: Pick<MouseEvent, 'target'>): void {
  const target = event.target
  if (!target || typeof (target as Element).closest !== 'function') return
  const link = (target as Element).closest('a[href]')
  if (!link) return
  const match = eventForLink(link.getAttribute('href') ?? '')
  if (!match) return

  const data: UmamiEventData = {
    ...match.data,
    placement: link.closest('footer') ? 'footer' : 'content',
  }
  const label = link.closest('[data-analytics-label]')?.getAttribute('data-analytics-label')
  if (label) data.label = label
  trackEvent(match.name, data)
}
