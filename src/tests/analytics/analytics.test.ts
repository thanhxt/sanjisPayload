// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type AnalyticsModule = typeof import('@/lib/analytics')
let analytics: AnalyticsModule

beforeEach(async () => {
  // Fresh module per test, so the queue of not-yet-sent events starts empty.
  vi.resetModules()
  analytics = await import('@/lib/analytics')
  // Most tests are about what happens once the visitor has consented.
  analytics.setAnalyticsConsent('granted')
  delete window.umami
  localStorage.clear()
})

afterEach(() => {
  delete window.umami
})

describe('trackEvent', () => {
  it('sends straight to the tracker once it is loaded', () => {
    const track = vi.fn()
    window.umami = { track }

    analytics.trackEvent(analytics.AnalyticsEvent.languageSwitch, { language: 'en' })

    expect(track).toHaveBeenCalledWith('language-switch', { language: 'en' })
  })

  it('queues events fired before the tracker loads and sends them in order on flush', () => {
    analytics.trackEvent(analytics.AnalyticsEvent.newYearPopupShown, { trigger: 'auto' })
    analytics.trackEvent(analytics.AnalyticsEvent.phoneClick)

    const track = vi.fn()
    window.umami = { track }
    analytics.flushQueuedEvents()

    expect(track.mock.calls).toEqual([
      ['nye-popup-shown', { trigger: 'auto' }],
      ['phone-click', undefined],
    ])

    analytics.flushQueuedEvents()
    expect(track).toHaveBeenCalledTimes(2)
  })

  it('keeps at most MAX_QUEUED_EVENTS while the tracker is blocked', () => {
    for (let i = 0; i < analytics.MAX_QUEUED_EVENTS + 10; i++) analytics.trackEvent(analytics.AnalyticsEvent.phoneClick)

    const track = vi.fn()
    window.umami = { track }
    analytics.flushQueuedEvents()

    expect(track).toHaveBeenCalledTimes(analytics.MAX_QUEUED_EVENTS)
  })

  it('flush does nothing while the tracker is still missing', () => {
    analytics.trackEvent(analytics.AnalyticsEvent.phoneClick)
    expect(() => analytics.flushQueuedEvents()).not.toThrow()

    const track = vi.fn()
    window.umami = { track }
    analytics.flushQueuedEvents()
    expect(track).toHaveBeenCalledTimes(1)
  })

  it('never throws when the tracker itself throws', () => {
    window.umami = {
      track: () => {
        throw new Error('tracker broke')
      },
    }

    expect(() => analytics.trackEvent(analytics.AnalyticsEvent.phoneClick)).not.toThrow()
  })
})

describe('consent', () => {
  it('starts as pending: holds events back without sending, even when the tracker is there', () => {
    vi.resetModules()
    return import('@/lib/analytics').then((fresh) => {
      const track = vi.fn()
      window.umami = { track }

      expect(fresh.getAnalyticsConsent()).toBe('pending')
      fresh.trackEvent(fresh.AnalyticsEvent.voucherPurchase, { revenue: 50, currency: 'EUR' })
      fresh.flushQueuedEvents()
      expect(track).not.toHaveBeenCalled()

      fresh.setAnalyticsConsent('granted')
      fresh.flushQueuedEvents()
      expect(track).toHaveBeenCalledWith('voucher-purchase', { revenue: 50, currency: 'EUR' })
    })
  })

  it('drops held-back events when consent is denied, so they are never sent after a later yes', () => {
    analytics.setAnalyticsConsent('pending')
    analytics.trackEvent(analytics.AnalyticsEvent.phoneClick)

    analytics.setAnalyticsConsent('denied')
    analytics.setAnalyticsConsent('granted')
    const track = vi.fn()
    window.umami = { track }
    analytics.flushQueuedEvents()
    analytics.trackEvent(analytics.AnalyticsEvent.languageSwitch, { language: 'en' })

    expect(track.mock.calls).toEqual([['language-switch', { language: 'en' }]])
  })

  it('sends nothing while consent is denied, even with the tracker loaded', () => {
    const track = vi.fn()
    window.umami = { track }
    analytics.setAnalyticsConsent('denied')

    analytics.trackEvent(analytics.AnalyticsEvent.phoneClick)
    analytics.flushQueuedEvents()

    expect(track).not.toHaveBeenCalled()
  })

  it.each(['pending', 'denied'] as const)('makes the tracker drop every payload while consent is %s', (state) => {
    analytics.setAnalyticsConsent(state)

    expect(analytics.umamiBeforeSend('event', { url: 'https://sanjiskitchen.de/' })).toBeNull()
  })
})

describe('stripSensitiveParams / umamiBeforeSend', () => {
  it('removes the Stripe session id from absolute URLs and keeps everything else', () => {
    expect(
      analytics.stripSensitiveParams('https://sanjiskitchen.de/return?session_id=cs_live_abc123&utm_source=instagram#top'),
    ).toBe('https://sanjiskitchen.de/return?utm_source=instagram#top')
    expect(analytics.stripSensitiveParams('https://sanjiskitchen.de/return?session_id=cs_live_abc123')).toBe(
      'https://sanjiskitchen.de/return',
    )
  })

  it('handles relative URLs', () => {
    expect(analytics.stripSensitiveParams('/return?session_id=cs_live_abc123&lang=en')).toBe('/return?lang=en')
  })

  it('leaves URLs without sensitive params untouched, byte for byte', () => {
    const url = 'https://sanjiskitchen.de/?utm_source=google&utm_medium=gbp&q=a+b'
    expect(analytics.stripSensitiveParams(url)).toBe(url)
    expect(analytics.stripSensitiveParams('https://sanjiskitchen.de/speisekarte')).toBe(
      'https://sanjiskitchen.de/speisekarte',
    )
    expect(analytics.stripSensitiveParams('')).toBe('')
    expect(analytics.stripSensitiveParams(undefined)).toBeUndefined()
  })

  it('strips the url and the referrer of every payload and passes the rest through', () => {
    const payload = {
      website: 'site-id',
      hostname: 'sanjiskitchen.de',
      url: 'https://sanjiskitchen.de/return?session_id=cs_live_abc123',
      referrer: 'https://sanjiskitchen.de/return?session_id=cs_live_abc123',
      name: 'voucher-purchase',
      data: { revenue: 50, currency: 'EUR' },
    }

    expect(analytics.umamiBeforeSend('event', payload)).toEqual({
      ...payload,
      url: 'https://sanjiskitchen.de/return',
      referrer: 'https://sanjiskitchen.de/return',
    })
  })
})

describe('eventForLink', () => {
  it.each([
    ['tel:+498937505678', 'phone-click', {}],
    ['mailto:info@sanjiskitchen.de', 'email-click', { address: 'info@sanjiskitchen.de' }],
    ['mailto:Lana.kosic@sanjiskitchen.de?subject=Gruppe', 'email-click', { address: 'lana.kosic@sanjiskitchen.de' }],
    ['https://maps.app.goo.gl/aydeaQ5jkak2mUz78', 'directions-click', {}],
    ['https://www.google.com/maps/place/Sanjis', 'directions-click', {}],
    ['https://www.instagram.com/sanjis.kitchen/', 'instagram-click', {}],
  ])('%s counts as %s', (href, name, data) => {
    expect(analytics.eventForLink(href)).toEqual({ name, data })
  })

  it.each(['/speisekarte', 'https://sanjiskitchen.de/voucher', 'https://www.google.com/search?q=sanjis', '#top', ''])(
    'ignores %s',
    (href) => {
      expect(analytics.eventForLink(href)).toBeNull()
    },
  )
})

describe('trackLinkClick', () => {
  function clickOn(html: string, selector: string) {
    document.body.innerHTML = html
    analytics.trackLinkClick({ target: document.querySelector(selector) })
  }

  beforeEach(() => {
    window.umami = { track: vi.fn() }
  })

  it('tracks a click on an icon inside a phone link, with its placement', () => {
    clickOn('<main><a href="tel:+498937505678"><svg class="icon"></svg></a></main>', '.icon')

    expect(window.umami?.track).toHaveBeenCalledWith('phone-click', { placement: 'content' })
  })

  it('marks links in the footer and adds data-analytics-label', () => {
    clickOn(
      '<footer><a href="https://maps.app.goo.gl/dq8grbU2DrHrB4gw7" data-analytics-label="parking-ostbahnhof">Parking</a></footer>',
      'a',
    )

    expect(window.umami?.track).toHaveBeenCalledWith('directions-click', {
      placement: 'footer',
      label: 'parking-ostbahnhof',
    })
  })

  it('ignores clicks on ordinary links and on non-links', () => {
    clickOn('<a href="/speisekarte">Menu</a><button>Other</button>', 'a')
    analytics.trackLinkClick({ target: document.querySelector('button') })
    analytics.trackLinkClick({ target: null })

    expect(window.umami?.track).not.toHaveBeenCalled()
  })
})

describe('trackVoucherPurchase', () => {
  beforeEach(() => {
    window.umami = { track: vi.fn() }
    sessionStorage.clear()
  })

  it('sends revenue and currency only, once per order, without storing anything on the device', () => {
    analytics.trackVoucherPurchase({ orderRef: 'abcd1234', amount: 75, currency: 'eur' })
    analytics.trackVoucherPurchase({ orderRef: 'abcd1234', amount: 75, currency: 'eur' })

    expect(window.umami?.track).toHaveBeenCalledTimes(1)
    expect(window.umami?.track).toHaveBeenCalledWith('voucher-purchase', { revenue: 75, currency: 'EUR' })
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })

  it('tracks a second, different order', () => {
    analytics.trackVoucherPurchase({ orderRef: 'order-1', amount: 50, currency: 'EUR' })
    analytics.trackVoucherPurchase({ orderRef: 'order-2', amount: 25, currency: 'EUR' })

    expect(window.umami?.track).toHaveBeenCalledTimes(2)
  })

  it.each([0, -5, Number.NaN])('skips an amount of %s', (amount) => {
    analytics.trackVoucherPurchase({ orderRef: 'abcd1234', amount, currency: 'EUR' })

    expect(window.umami?.track).not.toHaveBeenCalled()
  })
})
