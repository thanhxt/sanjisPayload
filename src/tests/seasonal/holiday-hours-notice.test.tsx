import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import HolidayHoursNotice, { HolidayHoursCard } from '@/components/newYear/holidayHoursNotice'
import { LanguageProvider } from '@/components/contexts/language-context'
import {
  holidayHours,
  isHolidayNoticeActive,
  rememberHolidayNoticeDismissed,
  shouldShowHolidayNotice,
} from '@/lib/seasonal/holiday-hours'
import { NEW_YEAR_PATH } from '@/lib/seasonal/new-year'

const DURING_SEASON = new Date('2026-12-20T18:00:00+01:00')
const AFTER_SEASON = new Date('2027-01-02T00:00:00+01:00')

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: vi.fn((key: string) => data.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => void data.set(key, value)),
  }
}

const throwingStorage = {
  getItem: () => {
    throw new Error('SecurityError: storage blocked')
  },
  setItem: () => {
    throw new Error('SecurityError: storage blocked')
  },
}

describe('isHolidayNoticeActive', () => {
  it('is active during the holiday season', () => {
    expect(isHolidayNoticeActive(DURING_SEASON)).toBe(true)
  })

  it('is still active on New Year\'s Day (Berlin time)', () => {
    expect(isHolidayNoticeActive(new Date('2027-01-01T23:59:59+01:00'))).toBe(true)
  })

  it('switches itself off from 2 January', () => {
    expect(isHolidayNoticeActive(AFTER_SEASON)).toBe(false)
  })
})

describe('shouldShowHolidayNotice', () => {
  it('shows the notice when it has not been dismissed', () => {
    expect(shouldShowHolidayNotice(memoryStorage(), DURING_SEASON)).toBe(true)
  })

  it('hides the notice after it was dismissed this session', () => {
    const storage = memoryStorage({ [holidayHours.storageKey]: 'true' })
    expect(shouldShowHolidayNotice(storage, DURING_SEASON)).toBe(false)
  })

  it('hides the notice after the season even if never dismissed', () => {
    expect(shouldShowHolidayNotice(memoryStorage(), AFTER_SEASON)).toBe(false)
  })

  it('still shows the notice when storage is blocked or missing', () => {
    expect(shouldShowHolidayNotice(throwingStorage, DURING_SEASON)).toBe(true)
    expect(shouldShowHolidayNotice(null, DURING_SEASON)).toBe(true)
  })
})

describe('rememberHolidayNoticeDismissed', () => {
  it('stores the dismissal so the notice stays hidden', () => {
    const storage = memoryStorage()
    rememberHolidayNoticeDismissed(storage)

    expect(storage.setItem).toHaveBeenCalledWith(holidayHours.storageKey, 'true')
    expect(shouldShowHolidayNotice(storage, DURING_SEASON)).toBe(false)
  })

  it('does not throw when storage is blocked or missing', () => {
    expect(() => rememberHolidayNoticeDismissed(throwingStorage)).not.toThrow()
    expect(() => rememberHolidayNoticeDismissed(undefined)).not.toThrow()
  })
})

describe('holiday hours data', () => {
  it('lists the closed and open holidays', () => {
    expect(holidayHours.days).toEqual([
      { label: '24.12. & 25.12.', status: 'closed' },
      { label: '26.12.', status: 'open' },
      { label: '01.01.', status: 'closed' },
    ])
  })
})

describe('HolidayHoursCard', () => {
  it('renders the German notice', () => {
    const html = renderToStaticMarkup(<HolidayHoursCard language="de" onDismiss={() => {}} />)

    expect(html).toContain('Öffnungszeiten Feiertage')
    expect(html).toContain('24.12. &amp; 25.12.')
    expect(html).toContain('Geschlossen')
    expect(html).toContain('Geöffnet')
    expect(html).toContain('Frohe Weihnachten &amp; Guten Rutsch!')
    expect(html).toContain('aria-label="Schließen"')
  })

  it('renders the English notice', () => {
    const html = renderToStaticMarkup(<HolidayHoursCard language="en" onDismiss={() => {}} />)

    expect(html).toContain('Holiday Opening Hours')
    expect(html).toContain('Closed')
    expect(html).toContain('Open')
    expect(html).toContain('Merry Christmas &amp; Happy New Year!')
    expect(html).toContain('aria-label="Close"')
    expect(html).not.toContain('Geschlossen')
  })

  it('shows one row per holiday with the matching status', () => {
    const html = renderToStaticMarkup(<HolidayHoursCard language="de" onDismiss={() => {}} />)

    expect(html.match(/Geschlossen/g)).toHaveLength(2)
    expect(html.match(/Geöffnet/g)).toHaveLength(1)
  })

  it('links to the New Year\'s Eve page', () => {
    const html = renderToStaticMarkup(<HolidayHoursCard language="de" onDismiss={() => {}} />)

    expect(html).toContain(`href="${NEW_YEAR_PATH}"`)
    expect(html).toContain('Zum Silvester-Menü')
  })

  it('announces politely instead of as an alert', () => {
    const html = renderToStaticMarkup(<HolidayHoursCard language="de" onDismiss={() => {}} />)

    expect(html).toContain('role="status"')
    expect(html).not.toContain('role="alert"')
  })
})

describe('HolidayHoursNotice', () => {
  it('renders nothing on the server, so it cannot cause a hydration mismatch', () => {
    const html = renderToStaticMarkup(
      <LanguageProvider>
        <HolidayHoursNotice />
      </LanguageProvider>,
    )
    expect(html).toBe('')
  })
})
