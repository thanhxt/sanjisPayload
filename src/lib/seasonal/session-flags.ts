/**
 * Helpers shared by the seasonal pop-ups: season cut-offs and "seen / dismissed
 * this session" flags in sessionStorage. Storage can be missing (server) or
 * throw (blocked in private mode), so every access is guarded.
 */

export type ReadableStorage = Pick<Storage, 'getItem'>
export type WritableStorage = Pick<Storage, 'setItem'>

/** True while `now` is before the ISO cut-off (include the offset, e.g. +01:00 for Berlin winter time). */
export function isBeforeCutoff(cutoffIso: string, now: Date = new Date()): boolean {
  return now.getTime() < Date.parse(cutoffIso)
}

/** True if the flag was set this session; false when unset or storage is unavailable. */
export function readSessionFlag(storage: ReadableStorage | null | undefined, key: string): boolean {
  try {
    return storage?.getItem(key) === 'true'
  } catch {
    return false
  }
}

/** Set the flag for this session; never throws. */
export function writeSessionFlag(storage: WritableStorage | null | undefined, key: string): void {
  try {
    storage?.setItem(key, 'true')
  } catch {
    // Storage unavailable: the pop-up simply shows again on the next page load.
  }
}

/** `window.sessionStorage`, or null on the server or where storage is blocked. */
export function getSessionStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}
