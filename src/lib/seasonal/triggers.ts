import { NEW_YEAR_PATH } from './new-year'

/**
 * Pages with their own fixed UI at the bottom right (the reserve bar on the
 * New Year's Eve page, the scroll-to-top button on the steaks menu). The small
 * "show again" icons of the seasonal pop-ups move up there.
 */
export const RAISED_TRIGGER_PATHS: readonly string[] = [NEW_YEAR_PATH, '/speisekarte/steaks']

export function needsRaisedTriggers(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  const path = pathname.replace(/\/+$/, '') || '/'
  return RAISED_TRIGGER_PATHS.includes(path)
}
