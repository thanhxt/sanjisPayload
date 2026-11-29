import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

import { HolidayHoursCard } from '@/components/newYear/holidayHoursNotice'
import SeasonalPopups from '@/components/newYear/seasonalPopups'
import { LanguageProvider } from '@/components/contexts/language-context'
import {
  describeHolidayDay,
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
  it('lists the 2026 holiday hours', () => {
    expect(holidayHours.days).toEqual([
      { label: '24.12.', status: 'closed' },
      { label: '25.12.', status: 'open', hours: '17:00 – 23:00' },
      { label: '26.12.', status: 'open', hours: '17:00 – 23:00' },
      { label: '01.01.', status: 'closed' },
    ])
  })
})

describe('describeHolidayDay', () => {
  it('shows the opening hours for open days that have them', () => {
    const day = { label: '25.12.', status: 'open', hours: '17:00 – 23:00' } as const
    expect(describeHolidayDay(day, 'de')).toBe('17:00 – 23:00')
    expect(describeHolidayDay(day, 'en')).toBe('17:00 – 23:00')
  })

  it('falls back to "open" for open days without hours', () => {
    const day = { label: '26.12.', status: 'open' } as const
    expect(describeHolidayDay(day, 'de')).toBe('Geöffnet')
    expect(describeHolidayDay(day, 'en')).toBe('Open')
  })

  it('says closed for closed days, even if hours are set', () => {
    const day = { label: '24.12.', status: 'closed', hours: '17:00 – 23:00' } as const
    expect(describeHolidayDay(day, 'de')).toBe('Geschlossen')
    expect(describeHolidayDay(day, 'en')).toBe('Closed')
  })
})

describe('HolidayHoursCard', () => {
  it('renders the German notice', () => {
    const html = renderToStaticMarkup(<HolidayHoursCard language="de" onDismiss={() => {}} />)

    expect(html).toContain('Öffnungszeiten Feiertage')
    expect(html).toContain('24.12.')
    expect(html).toContain('Geschlossen')
    expect(html).toContain('17:00 – 23:00')
    expect(html).toContain('Frohe Weihnachten &amp; Guten Rutsch!')
    expect(html).toContain('aria-label="Schließen"')
  })

  it('renders the English notice', () => {
    const html = renderToStaticMarkup(<HolidayHoursCard language="en" onDismiss={() => {}} />)

    expect(html).toContain('Holiday Opening Hours')
    expect(html).toContain('Closed')
    expect(html).toContain('17:00 – 23:00')
    expect(html).toContain('Merry Christmas &amp; Happy New Year!')
    expect(html).toContain('aria-label="Close"')
    expect(html).not.toContain('Geschlossen')
  })

  it('shows one row per holiday with the matching status', () => {
    const html = renderToStaticMarkup(<HolidayHoursCard language="de" onDismiss={() => {}} />)

    for (const label of ['24.12.', '25.12.', '26.12.', '01.01.']) {
      expect(html).toContain(`<span>${label}</span>`)
    }
    expect(html.match(/Geschlossen/g)).toHaveLength(2)
    expect(html.match(/17:00 – 23:00/g)).toHaveLength(2)
    expect(html).not.toContain('Geöffnet')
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

describe('SeasonalPopups', () => {
  it('renders nothing on the server, so it cannot cause a hydration mismatch', () => {
    const html = renderToStaticMarkup(
      <LanguageProvider>
        <SeasonalPopups />
      </LanguageProvider>,
    )
    expect(html).toBe('')
  })
})
