/**
 * New Year's Eve poster pop-up: opens once per session when visitors arrive,
 * then collapses into a small bottom-right icon that shows it again.
 */
import { NEW_YEAR_PATH, type Localized } from './new-year'
import {
  isBeforeCutoff,
  readSessionFlag,
  writeSessionFlag,
  type ReadableStorage,
  type WritableStorage,
} from './session-flags'

export const newYearPopup = {
  /** sessionStorage key: set once the pop-up was closed (or the New Year page visited). */
  storageKey: 'sanjis_newyear_seen',

  /** Delay before the pop-up opens on arrival. */
  showDelayMs: 1500,

  /** From this moment on (Europe/Berlin) neither the pop-up nor its icon is shown. */
  hideAfter: '2027-01-01T00:00:00+01:00',

  title: { de: "Silvester-Special bei Sanji's", en: "New Year's Eve special at Sanji's" } satisfies Localized,
  menuButton: { de: 'Zum Menü', en: 'View menu' } satisfies Localized,
  reserveButton: { de: 'Tisch reservieren', en: 'Book a table' } satisfies Localized,
  close: { de: 'Schließen', en: 'Close' } satisfies Localized,
  /** Label of the small bottom-right icon that shows the pop-up again. */
  reopen: { de: 'Silvester-Special anzeigen', en: "Show New Year's Eve special" } satisfies Localized,
} as const

/** Whether the special is still running at `now`. */
export function isNewYearPopupActive(now: Date = new Date()): boolean {
  return isBeforeCutoff(newYearPopup.hideAfter, now)
}

/** True on the New Year's Eve page itself, where the pop-up would be redundant. */
export function isNewYearPage(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  return (pathname.replace(/\/+$/, '') || '/') === NEW_YEAR_PATH
}

export function wasNewYearPopupSeen(storage: ReadableStorage | null | undefined): boolean {
  return readSessionFlag(storage, newYearPopup.storageKey)
}

/** Open by itself only during the special, off the New Year page, and once per session. */
export function shouldAutoOpenNewYearPopup(
  storage: ReadableStorage | null | undefined,
  pathname: string | null | undefined,
  now: Date = new Date(),
): boolean {
  return isNewYearPopupActive(now) && !isNewYearPage(pathname) && !wasNewYearPopupSeen(storage)
}

/** Remember for this session that the visitor has seen the special; never throws. */
export function rememberNewYearPopupSeen(storage: WritableStorage | null | undefined): void {
  writeSessionFlag(storage, newYearPopup.storageKey)
}
