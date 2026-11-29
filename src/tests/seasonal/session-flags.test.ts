import { describe, expect, it, vi } from 'vitest'
import { getSessionStorage, isBeforeCutoff, readSessionFlag, writeSessionFlag } from '@/lib/seasonal/session-flags'

const blocked = {
  getItem: () => {
    throw new Error('SecurityError')
  },
  setItem: () => {
    throw new Error('SecurityError')
  },
}

describe('session flags', () => {
  it('reads back a flag that was written', () => {
    const data = new Map<string, string>()
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: vi.fn((key: string, value: string) => void data.set(key, value)),
    }

    expect(readSessionFlag(storage, 'seen')).toBe(false)
    writeSessionFlag(storage, 'seen')
    expect(storage.setItem).toHaveBeenCalledWith('seen', 'true')
    expect(readSessionFlag(storage, 'seen')).toBe(true)
  })

  it('treats blocked or missing storage as "not set" and never throws', () => {
    expect(readSessionFlag(blocked, 'seen')).toBe(false)
    expect(readSessionFlag(null, 'seen')).toBe(false)
    expect(() => writeSessionFlag(blocked, 'seen')).not.toThrow()
    expect(() => writeSessionFlag(undefined, 'seen')).not.toThrow()
  })

  it('has no session storage on the server', () => {
    expect(getSessionStorage()).toBeNull()
  })
})

describe('isBeforeCutoff', () => {
  const cutoff = '2027-01-02T00:00:00+01:00'

  it('is true until the cut-off and false from then on', () => {
    expect(isBeforeCutoff(cutoff, new Date('2027-01-01T23:59:59+01:00'))).toBe(true)
    expect(isBeforeCutoff(cutoff, new Date('2027-01-02T00:00:00+01:00'))).toBe(false)
  })
})
