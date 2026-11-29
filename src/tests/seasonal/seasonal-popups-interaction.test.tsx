// @vitest-environment happy-dom
import type { ComponentProps } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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
import { LanguageProvider } from '@/components/contexts/language-context'
import { MenuContextProvider } from '@/components/contexts/menu-context'
import { holidayHours } from '@/lib/seasonal/holiday-hours'
import { newYearPopup } from '@/lib/seasonal/new-year-popup'
import { advance, byLabel, click, mount, pressKey } from './dom-helpers'

const NEW_YEAR_ICON = newYearPopup.reopen.de
const HOLIDAY_ICON = holidayHours.reopen.de

const dialog = () => document.querySelector('[role="dialog"]')
const dialogCloseButton = () => dialog()?.querySelector(`[aria-label="${newYearPopup.close.de}"]`) ?? null
const holidayCardIsOpen = () => document.body.textContent?.includes(holidayHours.title.de) ?? false

/** Mount the pop-ups and wait out the poster delay. */
function arrive() {
  view = mount(
    <LanguageProvider>
      <MenuContextProvider>
        <SeasonalPopups />
      </MenuContextProvider>
    </LanguageProvider>,
  )
  advance(newYearPopup.showDelayMs)
}

let view: ReturnType<typeof mount> | undefined

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-20T18:00:00+01:00'))
  sessionStorage.clear()
  localStorage.clear()
  navigation.pathname = '/'
})

afterEach(() => {
  view?.unmount()
  view = undefined
  vi.useRealTimers()
})

describe('New Year\'s Eve pop-up on arrival', () => {
  it('opens after the delay with focus on the close button', () => {
    view = mount(
      <LanguageProvider>
        <MenuContextProvider>
          <SeasonalPopups />
        </MenuContextProvider>
      </LanguageProvider>,
    )

    advance(newYearPopup.showDelayMs - 1)
    expect(dialog()).toBeNull()
    advance(1)

    expect(dialog()).not.toBeNull()
    expect(document.activeElement).toBe(dialogCloseButton())
  })

  it('keeps the holiday notice back while the poster is open', () => {
    arrive()
    advance(holidayHours.showDelayMs * 5)

    expect(holidayCardIsOpen()).toBe(false)
  })

  it('collapses into the sparkle icon when closed, then the holiday notice follows', () => {
    arrive()

    click(dialogCloseButton())

    expect(dialog()).toBeNull()
    expect(byLabel(NEW_YEAR_ICON)).not.toBeNull()
    expect(sessionStorage.getItem(newYearPopup.storageKey)).toBe('true')

    expect(holidayCardIsOpen()).toBe(false)
    advance(holidayHours.showDelayMs)
    expect(holidayCardIsOpen()).toBe(true)
  })

  it.each([
    ['Escape key', () => pressKey('Escape')],
    ['backdrop click', () => click(document.querySelector('[data-testid="newyear-popup-backdrop"]'))],
    ['"Zum Menü" link', () => click(dialog()?.querySelector('a[href="/newyear"]') ?? null)],
  ])('closes on %s', (_name, close) => {
    arrive()
    close()
    expect(dialog()).toBeNull()
    expect(sessionStorage.getItem(newYearPopup.storageKey)).toBe('true')
  })

  it('shows the poster again from the sparkle icon', () => {
    arrive()
    click(dialogCloseButton())

    click(byLabel(NEW_YEAR_ICON))

    expect(dialog()).not.toBeNull()
    // Icons are hidden while the poster is open.
    expect(byLabel(NEW_YEAR_ICON)).toBeNull()
  })

  it('stacks both icons at the bottom right once both pop-ups are closed', () => {
    arrive()
    click(dialogCloseButton())
    advance(holidayHours.showDelayMs)
    click(byLabel(holidayHours.close.de))

    const stack = document.querySelector('[data-testid="seasonal-triggers"]')
    const labels = [...(stack?.querySelectorAll('button') ?? [])].map((b) => b.getAttribute('aria-label'))
    expect(labels).toEqual([NEW_YEAR_ICON, HOLIDAY_ICON])
  })
})

describe('when the poster should not open by itself', () => {
  it('does not open on the New Year page, and the holiday notice shows right away', () => {
    navigation.pathname = '/newyear'
    arrive()

    expect(dialog()).toBeNull()
    expect(byLabel(NEW_YEAR_ICON)).toBeNull()
    expect(sessionStorage.getItem(newYearPopup.storageKey)).toBe('true')
    advance(holidayHours.showDelayMs)
    expect(holidayCardIsOpen()).toBe(true)
  })

  it('starts as the icon when the poster was already seen this session', () => {
    sessionStorage.setItem(newYearPopup.storageKey, 'true')
    arrive()

    expect(dialog()).toBeNull()
    expect(byLabel(NEW_YEAR_ICON)).not.toBeNull()
  })

  it('is gone after New Year\'s Eve while the holiday notice still works', () => {
    vi.setSystemTime(new Date('2027-01-01T10:00:00+01:00'))
    arrive()

    expect(dialog()).toBeNull()
    expect(byLabel(NEW_YEAR_ICON)).toBeNull()
    advance(holidayHours.showDelayMs)
    expect(holidayCardIsOpen()).toBe(true)
  })
})
