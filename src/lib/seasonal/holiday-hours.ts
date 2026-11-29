/**
 * Holiday opening hours notice (small pop-up shown over the top-left of the site).
 *
 * Update `days` and `hideAfter` each season. After `hideAfter` the notice no
 * longer appears, so it doesn't need a separate PR to switch it off.
 */
import type { Language, Localized } from './new-year'

export type HolidayStatus = 'open' | 'closed'

/** One row of the notice. Open days may list their hours instead of a plain "open". */
export type HolidayDay = { label: string; status: HolidayStatus; hours?: string }

const days: ReadonlyArray<HolidayDay> = [
  { label: '24.12.', status: 'closed' },
  { label: '25.12.', status: 'open', hours: '17:00 – 23:00' },
  { label: '26.12.', status: 'open', hours: '17:00 – 23:00' },
  { label: '01.01.', status: 'closed' },
]

export const holidayHours = {
  /** sessionStorage key: once dismissed, the notice stays hidden for the browser session. */
  storageKey: 'holiday-hours-dismissed',

  /** Delay before the notice slides in, so it doesn't compete with the page load. */
  showDelayMs: 1000,

  /** From this moment on (Europe/Berlin) the notice is no longer shown. */
  hideAfter: '2027-01-02T00:00:00+01:00',

  days,

  title: { de: 'Öffnungszeiten Feiertage', en: 'Holiday Opening Hours' } satisfies Localized,
  status: {
    open: { de: 'Geöffnet', en: 'Open' },
    closed: { de: 'Geschlossen', en: 'Closed' },
  } satisfies Record<HolidayStatus, Localized>,
  greeting: { de: 'Frohe Weihnachten & Guten Rutsch!', en: 'Merry Christmas & Happy New Year!' } satisfies Localized,
  newYearLink: { de: 'Zum Silvester-Menü', en: "See the New Year's Eve menu" } satisfies Localized,
  close: { de: 'Schließen', en: 'Close' } satisfies Localized,
} as const

/** Right-hand column of a row: the opening hours, or "Open" / "Closed". */
export function describeHolidayDay(day: HolidayDay, language: Language): string {
  if (day.status === 'closed') return holidayHours.status.closed[language]
  return day.hours ?? holidayHours.status.open[language]
}

type ReadableStorage = Pick<Storage, 'getItem'>
type WritableStorage = Pick<Storage, 'setItem'>

/** Whether the season is still running at `now`. */
export function isHolidayNoticeActive(now: Date = new Date()): boolean {
  return now.getTime() < Date.parse(holidayHours.hideAfter)
}

/**
 * Whether to show the notice: during the season and unless the visitor
 * dismissed it this session. Storage errors (e.g. blocked storage in private
 * mode) fall back to showing it.
 */
export function shouldShowHolidayNotice(
  storage: ReadableStorage | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!isHolidayNoticeActive(now)) return false
  try {
    return storage?.getItem(holidayHours.storageKey) !== 'true'
  } catch {
    return true
  }
}

/** Remember the dismissal for this session; never throws. */
export function rememberHolidayNoticeDismissed(storage: WritableStorage | null | undefined): void {
  try {
    storage?.setItem(holidayHours.storageKey, 'true')
  } catch {
    // Storage unavailable: the notice simply shows again on the next page load.
  }
}
