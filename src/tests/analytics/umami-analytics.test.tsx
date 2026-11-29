// @vitest-environment happy-dom
import { useState, type ComponentProps } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest'

// next/script loads nothing in tests; render the props it gets so they can be checked.
const scriptProps = vi.hoisted(() => ({ current: undefined as Record<string, unknown> | undefined }))
vi.mock('next/script', () => ({
  default: (props: Record<string, unknown>) => {
    scriptProps.current = props
    return null
  },
}))

import UmamiAnalytics from '@/components/analytics/umami-analytics'
import TrackVoucherPurchase from '@/components/analytics/track-voucher-purchase'
import { trackEvent, AnalyticsEvent, PURCHASE_TRACKED_KEY_PREFIX, umamiBeforeSend } from '@/lib/analytics'
import { click, mount } from '../seasonal/dom-helpers'

let view: ReturnType<typeof mount> | undefined
type Track = NonNullable<Window['umami']>['track']
let track: Mock<Track>

beforeEach(() => {
  track = vi.fn<Track>()
  window.umami = { track }
  localStorage.clear()
})

afterEach(() => {
  view?.unmount()
  view = undefined
  delete window.umami
})

describe('UmamiAnalytics', () => {
  it('loads the tracker for the live domains only, with web vitals and the payload filter', () => {
    view = mount(<UmamiAnalytics />)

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

  it('sends events queued before the tracker loaded when the script fires onLoad', () => {
    delete window.umami
    trackEvent(AnalyticsEvent.newYearPopupShown, { trigger: 'auto' })
    view = mount(<UmamiAnalytics />)

    window.umami = { track }
    ;(scriptProps.current?.onLoad as () => void)()

    expect(track).toHaveBeenCalledWith('nye-popup-shown', { trigger: 'auto' })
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

    click(document.querySelector('a[href^="tel:"]'))
    click(document.querySelector('a[href^="mailto:"]'))

    expect(track.mock.calls).toEqual([
      ['phone-click', { placement: 'content' }],
      ['email-click', { address: 'info@sanjiskitchen.de', placement: 'footer' }],
    ])
  })

  it('stops listening once unmounted', () => {
    view = mount(<UmamiAnalytics />)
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
  it('reports the purchase once, even when the return page is opened again', () => {
    view = mount(<TrackVoucherPurchase orderRef="abcd1234" amount={100} currency="EUR" />)
    view.unmount()
    view = mount(<TrackVoucherPurchase orderRef="abcd1234" amount={100} currency="EUR" />)

    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('voucher-purchase', { revenue: 100, currency: 'EUR' })
    expect(localStorage.getItem(`${PURCHASE_TRACKED_KEY_PREFIX}abcd1234`)).toBe('1')
  })
})
