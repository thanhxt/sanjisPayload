// @vitest-environment happy-dom
import type { ComponentProps, ReactNode } from 'react'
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

import { useHolidayHoursNotice } from '@/components/newYear/holidayHoursNotice'
import SeasonalPopups from '@/components/newYear/seasonalPopups'
import { LanguageProvider } from '@/components/contexts/language-context'
import { MenuContext } from '@/components/contexts/menu-context'
import { holidayHours } from '@/lib/seasonal/holiday-hours'
import { newYearPopup } from '@/lib/seasonal/new-year-popup'
import { needsRaisedTriggers } from '@/lib/seasonal/triggers'
import { advance, byLabel, click, mount } from './dom-helpers'

const REOPEN = holidayHours.reopen.de
const CLOSE = holidayHours.close.de
const cardIsOpen = () => document.body.textContent?.includes(holidayHours.title.de) ?? false

function renderNotice({ menuOpen = false }: { menuOpen?: boolean } = {}) {
  const wrap = (children: ReactNode) => (
    <LanguageProvider>
      <MenuContext.Provider value={{ menuOpen, setMenuOpen: () => {} }}>{children}</MenuContext.Provider>
    </LanguageProvider>
  )
  return mount(wrap(<SeasonalPopups />))
}

let view: ReturnType<typeof mount> | undefined

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-20T18:00:00+01:00'))
  sessionStorage.clear()
  localStorage.clear()
  navigation.pathname = '/'
  // The New Year's Eve poster opens first; mark it as seen so these tests cover the notice alone.
  sessionStorage.setItem(newYearPopup.storageKey, 'true')
})

afterEach(() => {
  view?.unmount()
  view = undefined
  vi.useRealTimers()
})

describe('holiday notice reopen icon', () => {
  it('opens after the delay and collapses into the bottom-right icon when closed', () => {
    view = renderNotice()

    advance(holidayHours.showDelayMs - 1)
    expect(cardIsOpen()).toBe(false)
    advance(1)
    expect(cardIsOpen()).toBe(true)
    expect(byLabel(REOPEN)).toBeNull()

    click(byLabel(CLOSE))

    expect(cardIsOpen()).toBe(false)
    expect(byLabel(REOPEN)).not.toBeNull()
    expect(sessionStorage.getItem(holidayHours.storageKey)).toBe('true')
  })

  it('shows the notice again when the icon is clicked', () => {
    view = renderNotice()
    advance(holidayHours.showDelayMs)
    click(byLabel(CLOSE))

    click(byLabel(REOPEN))

    expect(cardIsOpen()).toBe(true)
    expect(byLabel(REOPEN)).toBeNull()
  })

  it('starts as the icon when the notice was already closed this session', () => {
    sessionStorage.setItem(holidayHours.storageKey, 'true')
    view = renderNotice()

    expect(byLabel(REOPEN)).not.toBeNull()
    advance(holidayHours.showDelayMs * 5)
    expect(cardIsOpen()).toBe(false)
  })

  it('collapses into the icon when following the New Year link', () => {
    view = renderNotice()
    advance(holidayHours.showDelayMs)

    click(document.querySelector('a[href="/newyear"]'))

    expect(cardIsOpen()).toBe(false)
    expect(byLabel(REOPEN)).not.toBeNull()
  })

  it.each([
    ['/', 'false'],
    ['/newyear', 'true'],
    ['/speisekarte/steaks', 'true'],
  ])('places the icon for %s (raised: %s)', (pathname, raised) => {
    navigation.pathname = pathname
    sessionStorage.setItem(holidayHours.storageKey, 'true')
    view = renderNotice()

    const stack = document.querySelector('[data-testid="seasonal-triggers"]')
    expect(stack?.getAttribute('data-raised')).toBe(raised)
    expect(stack?.className).toContain(raised === 'true' ? 'bottom-28' : 'bottom-4')
  })

  it('hides both the notice and the icon while the mobile menu is open', () => {
    sessionStorage.setItem(holidayHours.storageKey, 'true')
    view = renderNotice({ menuOpen: true })

    advance(holidayHours.showDelayMs)
    expect(cardIsOpen()).toBe(false)
    expect(byLabel(REOPEN)).toBeNull()
  })

  it('shows neither after the season', () => {
    vi.setSystemTime(new Date('2027-01-02T00:00:00+01:00'))
    sessionStorage.setItem(holidayHours.storageKey, 'true')
    view = renderNotice()

    advance(holidayHours.showDelayMs)
    expect(cardIsOpen()).toBe(false)
    expect(byLabel(REOPEN)).toBeNull()
  })
})

describe('useHolidayHoursNotice({ autoOpen })', () => {
  function Probe({ autoOpen }: { autoOpen: boolean }) {
    const notice = useHolidayHoursNotice({ autoOpen })
    return <p>{notice.isOpen ? 'open' : 'closed'}</p>
  }

  it('waits until autoOpen turns true, then opens after the delay', () => {
    view = mount(<Probe autoOpen={false} />)
    advance(holidayHours.showDelayMs * 5)
    expect(view.container.textContent).toBe('closed')

    view.rerender(<Probe autoOpen />)
    advance(holidayHours.showDelayMs)
    expect(view.container.textContent).toBe('open')
  })
})

describe('needsRaisedTriggers', () => {
  it.each([
    ['/newyear', true],
    ['/newyear/', true],
    ['/speisekarte/steaks', true],
    ['/', false],
    ['/speisekarte', false],
    ['/reservierung', false],
    [null, false],
  ])('%s -> %s', (pathname, expected) => {
    expect(needsRaisedTriggers(pathname)).toBe(expected)
  })
})
