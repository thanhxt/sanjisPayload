// @vitest-environment happy-dom
import { act, useState, type ComponentProps } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest'

// next/script loads nothing in tests: render a marker and keep the props it gets.
const scriptProps = vi.hoisted(() => ({ current: undefined as Record<string, unknown> | undefined }))
vi.mock('next/script', () => ({
  default: (props: Record<string, unknown>) => {
    scriptProps.current = props
    return <span data-testid="umami-script" />
  },
}))

// The cookie banner: what the visitor accepted, and whether the banner has a stored choice.
const banner = vi.hoisted(() => ({ accepted: [] as string[], valid: false }))
vi.mock('vanilla-cookieconsent', () => ({
  acceptedCategory: (category: string) => banner.accepted.includes(category),
  validConsent: () => banner.valid,
}))

import UmamiAnalytics, { CONSENT_UPDATED_EVENT } from '@/components/analytics/umami-analytics'
import TrackVoucherPurchase from '@/components/analytics/track-voucher-purchase'
import {
  AnalyticsEvent,
  getAnalyticsConsent,
  setAnalyticsConsent,
  trackEvent,
  umamiBeforeSend,
} from '@/lib/analytics'
import { click, mount } from '../seasonal/dom-helpers'

let view: ReturnType<typeof mount> | undefined
type Track = NonNullable<Window['umami']>['track']
let track: Mock<Track>

const scriptIsRendered = () => document.querySelector('[data-testid="umami-script"]') !== null

/** The banner reports the visitor's choice (after starting, or after a click). */
function bannerReports(accepted: string[]) {
  banner.accepted = accepted
  banner.valid = true
  act(() => {
    window.dispatchEvent(new Event(CONSENT_UPDATED_EVENT))
  })
}

/** The tracker script finished loading. */
function scriptLoads() {
  window.umami = { track }
  act(() => (scriptProps.current?.onLoad as () => void)())
}

beforeEach(() => {
  track = vi.fn<Track>()
  delete window.umami
  scriptProps.current = undefined
  banner.accepted = []
  banner.valid = false
  // Fresh visit: clear anything a previous test left queued.
  setAnalyticsConsent('denied')
  setAnalyticsConsent('pending')
})

afterEach(() => {
  view?.unmount()
  view = undefined
  delete window.umami
})

describe('UmamiAnalytics without consent', () => {
  it('loads nothing until the banner has reported a choice', () => {
    view = mount(<UmamiAnalytics />)

    expect(scriptIsRendered()).toBe(false)
    expect(getAnalyticsConsent()).toBe('pending')
  })

  it('loads nothing when the visitor rejected statistics, and drops what was held back', () => {
    view = mount(<UmamiAnalytics />)
    trackEvent(AnalyticsEvent.newYearPopupShown, { trigger: 'auto' })

    bannerReports(['necessary', 'functionality'])

    expect(scriptIsRendered()).toBe(false)
    expect(getAnalyticsConsent()).toBe('denied')

    // Accepting later loads the tracker, but the event from before consent is gone.
    bannerReports(['necessary', 'analytics'])
    scriptLoads()
    expect(track).not.toHaveBeenCalled()
  })

  it('does not track link clicks without consent', () => {
    view = mount(
      <>
        <UmamiAnalytics />
        <a href="tel:+498937505678">Call</a>
      </>,
    )
    bannerReports([])
    window.umami = { track }

    click(document.querySelector('a[href^="tel:"]'))

    expect(track).not.toHaveBeenCalled()
  })
})

describe('UmamiAnalytics with consent', () => {
  it('loads the tracker for the live domains only, with web vitals and the payload filter', () => {
    view = mount(<UmamiAnalytics />)
    bannerReports(['necessary', 'analytics'])

    expect(scriptIsRendered()).toBe(true)
    expect(scriptProps.current).toMatchObject({
      src: 'https://umami.sanjiskitchen.de/script.js',
      'data-website-id': 'd6fc4869-fc14-4e60-8d83-054916944289',
      'data-domains': 'sanjiskitchen.de,www.sanjiskitchen.de',
      'data-before-send': 'umamiBeforeSend',
      'data-performance': 'true',
      strategy: 'afterInteractive',
    })
    expect(window.umamiBeforeSend).toBe(umamiBeforeSend)
  })

  it('loads straight away when the banner is already running with a stored yes', () => {
    banner.accepted = ['analytics']
    banner.valid = true

    view = mount(<UmamiAnalytics />)

    expect(scriptIsRendered()).toBe(true)
  })

  it('sends events from before the banner reported, once a returning visitor’s yes arrives', () => {
    view = mount(<UmamiAnalytics />)
    trackEvent(AnalyticsEvent.voucherPurchase, { revenue: 75, currency: 'EUR' })

    bannerReports(['analytics'])
    scriptLoads()

    expect(track).toHaveBeenCalledWith('voucher-purchase', { revenue: 75, currency: 'EUR' })
  })

  it('tracks contact link clicks anywhere on the page, even when React removes the link on click', () => {
    function RemovedOnClick(props: ComponentProps<'a'>) {
      const [shown, setShown] = useState(true)
      return shown ? <a {...props} onClick={() => setShown(false)} /> : null
    }
    view = mount(
      <>
        <UmamiAnalytics />
        <RemovedOnClick href="tel:+498937505678">Call</RemovedOnClick>
        <footer>
          <a href="mailto:info@sanjiskitchen.de">Mail</a>
        </footer>
      </>,
    )
    bannerReports(['analytics'])
    scriptLoads()

    click(document.querySelector('a[href^="tel:"]'))
    click(document.querySelector('a[href^="mailto:"]'))

    expect(track.mock.calls).toEqual([
      ['phone-click', { placement: 'content' }],
      ['email-click', { address: 'info@sanjiskitchen.de', placement: 'footer' }],
    ])
  })

  it('stops sending immediately when consent is withdrawn', () => {
    view = mount(<UmamiAnalytics />)
    bannerReports(['analytics'])
    scriptLoads()

    bannerReports(['necessary'])

    expect(scriptIsRendered()).toBe(false)
    expect(umamiBeforeSend('event', { url: 'https://sanjiskitchen.de/' })).toBeNull()
    trackEvent(AnalyticsEvent.phoneClick)
    expect(track).not.toHaveBeenCalled()
  })

  it('stops listening once unmounted', () => {
    view = mount(<UmamiAnalytics />)
    bannerReports(['analytics'])
    scriptLoads()
    view.unmount()
    view = undefined

    const link = document.createElement('a')
    link.href = 'tel:+498937505678'
    document.body.appendChild(link)
    click(link)
    link.remove()

    expect(track).not.toHaveBeenCalled()
  })
})

describe('TrackVoucherPurchase', () => {
  it('reports the purchase once, even if the component mounts again, and stores nothing', () => {
    setAnalyticsConsent('granted')
    window.umami = { track }
    localStorage.clear()

    view = mount(<TrackVoucherPurchase orderRef="abcd1234" amount={100} currency="EUR" />)
    view.unmount()
    view = mount(<TrackVoucherPurchase orderRef="abcd1234" amount={100} currency="EUR" />)

    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('voucher-purchase', { revenue: 100, currency: 'EUR' })
    expect(localStorage.length).toBe(0)
  })
})
