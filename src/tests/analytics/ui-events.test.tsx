// @vitest-environment happy-dom
import type { ComponentProps, ReactNode } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, type Mock } from 'vitest'

const navigation = vi.hoisted(() => ({ pathname: '/' }))
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }))
vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: ComponentProps<'a'> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))
vi.mock('next/image', () => ({
  default: (allProps: ComponentProps<'img'> & { priority?: boolean }) => {
    const { priority, ...props } = allProps
    void priority
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />
  },
}))

import SeasonalPopups from '@/components/newYear/seasonalPopups'
import Navbar from '@/components/navbar'
import { LanguageProvider } from '@/components/contexts/language-context'
import { MenuContextProvider } from '@/components/contexts/menu-context'
import { holidayHours } from '@/lib/seasonal/holiday-hours'
import { newYearPopup } from '@/lib/seasonal/new-year-popup'
import { setAnalyticsConsent } from '@/lib/analytics'
import { advance, byLabel, click, mount, pressKey } from '../seasonal/dom-helpers'

let view: ReturnType<typeof mount> | undefined
type Track = NonNullable<Window['umami']>['track']
let track: Mock<Track>

const events = () => track.mock.calls.map(([name, data]) => [name, data])
const dialog = () => document.querySelector('[role="dialog"]')
const dialogButton = (text: string) =>
  Array.from(dialog()?.querySelectorAll('a, button') ?? []).find((el) => el.textContent?.includes(text)) ?? null

function mountWithProviders(ui: ReactNode) {
  view = mount(
    <LanguageProvider>
      <MenuContextProvider>{ui}</MenuContextProvider>
    </LanguageProvider>,
  )
}

/** Mount the pop-ups and wait out the poster delay. */
function arrive() {
  mountWithProviders(<SeasonalPopups />)
  advance(newYearPopup.showDelayMs)
}

beforeAll(() => {
  // The navbar renders a <link> to the flag-icons CSS on a CDN; don't fetch it in tests.
  const { settings } = (window as unknown as { happyDOM: { settings: Record<string, boolean> } }).happyDOM
  settings.disableCSSFileLoading = true
  settings.handleDisabledFileLoadingAsSuccess = true
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-20T18:00:00+01:00'))
  sessionStorage.clear()
  localStorage.clear()
  navigation.pathname = '/'
  track = vi.fn<Track>()
  window.umami = { track }
  setAnalyticsConsent('granted')
})

afterEach(() => {
  view?.unmount()
  view = undefined
  vi.useRealTimers()
  delete window.umami
})

describe("New Year's Eve pop-up events", () => {
  it('reports the automatic opening', () => {
    arrive()

    expect(events()).toEqual([['nye-popup-shown', { trigger: 'auto' }]])
  })

  it.each([
    ['the X', () => click(byLabel(newYearPopup.close.de)), 'close'],
    ['the backdrop', () => click(document.querySelector('[data-testid="newyear-popup-backdrop"]')), 'backdrop'],
    ['Escape', () => pressKey('Escape'), 'escape'],
  ])('reports closing with %s as a dismissal', (_how, close, via) => {
    arrive()
    track.mockClear()

    close()

    expect(dialog()).toBeNull()
    expect(events()).toEqual([['nye-popup-dismissed', { via }]])
  })

  it('reports the menu and reserve buttons as call-to-action clicks', () => {
    arrive()
    track.mockClear()
    click(dialogButton(newYearPopup.menuButton.de))

    click(byLabel(newYearPopup.reopen.de))
    click(dialogButton(newYearPopup.reserveButton.de))

    expect(events()).toEqual([
      ['nye-popup-cta', { target: 'menu' }],
      ['nye-popup-shown', { trigger: 'reopen' }],
      ['nye-popup-cta', { target: 'reserve' }],
    ])
  })
})

describe('holiday hours notice events', () => {
  function openHolidayNotice() {
    arrive()
    click(byLabel(newYearPopup.close.de))
    advance(holidayHours.showDelayMs)
    track.mockClear()
  }

  it('reports the automatic opening once the poster is closed', () => {
    arrive()
    click(byLabel(newYearPopup.close.de))
    track.mockClear()

    advance(holidayHours.showDelayMs)

    expect(events()).toEqual([['holiday-notice-shown', { trigger: 'auto' }]])
  })

  it('reports the X and the reopen icon', () => {
    openHolidayNotice()

    click(byLabel(holidayHours.close.de))
    click(byLabel(holidayHours.reopen.de))

    expect(events()).toEqual([
      ['holiday-notice-dismissed', { via: 'close' }],
      ['holiday-notice-shown', { trigger: 'reopen' }],
    ])
  })

  it('reports the New Year link as its own way out', () => {
    openHolidayNotice()

    const link = Array.from(document.querySelectorAll('a')).find((a) =>
      a.textContent?.includes(holidayHours.newYearLink.de),
    )
    click(link ?? null)

    expect(events()).toEqual([['holiday-notice-dismissed', { via: 'new-year-link' }]])
  })
})

describe('language switch event', () => {
  const desktopToggle = (label: string) => document.querySelectorAll(`[aria-label="${label}"]`)[0] ?? null

  it('reports switching language; clicking the active flag again changes nothing', () => {
    mountWithProviders(<Navbar />)

    click(desktopToggle('Switch to English'))
    click(desktopToggle('Switch to English'))
    expect(desktopToggle('Switch to English')?.getAttribute('data-state')).toBe('on')
    click(desktopToggle('Switch to German'))

    expect(events()).toEqual([
      ['language-switch', { language: 'en' }],
      ['language-switch', { language: 'de' }],
    ])
  })
})
