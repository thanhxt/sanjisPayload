import type { ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/image', () => ({
  default: (allProps: ComponentProps<'img'> & { priority?: boolean }) => {
    const { priority, ...props } = allProps
    void priority // Next-only prop, not a valid <img> attribute
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />
  },
}))

import { NewYearPopupDialog, NewYearTrigger } from '@/components/newYear/newYearPopup'
import { newYearEve, type Language } from '@/lib/seasonal/new-year'
import {
  isNewYearPage,
  isNewYearPopupActive,
  newYearPopup,
  rememberNewYearPopupSeen,
  shouldAutoOpenNewYearPopup,
} from '@/lib/seasonal/new-year-popup'

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/'/g, '&#x27;')
const BEFORE = new Date('2026-12-20T18:00:00+01:00')

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => void data.set(key, value)),
  }
}

describe('isNewYearPopupActive', () => {
  it('runs until the end of New Year\'s Eve (Berlin time)', () => {
    expect(isNewYearPopupActive(new Date('2026-12-31T23:59:59+01:00'))).toBe(true)
    expect(isNewYearPopupActive(new Date('2027-01-01T00:00:00+01:00'))).toBe(false)
  })
})

describe('isNewYearPage', () => {
  it.each([
    ['/newyear', true],
    ['/newyear/', true],
    ['/', false],
    ['/reservierung', false],
    [null, false],
  ])('%s -> %s', (pathname, expected) => {
    expect(isNewYearPage(pathname)).toBe(expected)
  })
})

describe('shouldAutoOpenNewYearPopup', () => {
  it('opens on arrival during the special', () => {
    expect(shouldAutoOpenNewYearPopup(memoryStorage(), '/', BEFORE)).toBe(true)
  })

  it('opens only once per session', () => {
    const storage = memoryStorage()
    rememberNewYearPopupSeen(storage)
    expect(storage.setItem).toHaveBeenCalledWith(newYearPopup.storageKey, 'true')
    expect(shouldAutoOpenNewYearPopup(storage, '/', BEFORE)).toBe(false)
  })

  it('does not open on the New Year page itself', () => {
    expect(shouldAutoOpenNewYearPopup(memoryStorage(), '/newyear', BEFORE)).toBe(false)
  })

  it('does not open after the special', () => {
    expect(shouldAutoOpenNewYearPopup(memoryStorage(), '/', new Date('2027-01-01T10:00:00+01:00'))).toBe(false)
  })
})

describe('NewYearPopupDialog', () => {
  const render = (language: Language) =>
    renderToStaticMarkup(<NewYearPopupDialog language={language} onClose={() => {}} />)

  it('is an accessible modal dialog with a title', () => {
    const html = render('de')
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('aria-labelledby="newyear-popup-title"')
    expect(html).toContain(escapeHtml(newYearPopup.title.de))
  })

  it.each<Language>(['de', 'en'])('shows the 2026 poster with %s alt text', (language) => {
    const html = render(language)
    expect(html).toContain(`src="${newYearEve.poster.src}"`)
    expect(html).toContain(`alt="${escapeHtml(newYearEve.poster.alt[language])}"`)
  })

  it.each<Language>(['de', 'en'])('links to the menu page and the %s OpenTable booking', (language) => {
    const html = render(language)
    expect(html).toContain('href="/newyear"')
    expect(html).toContain(newYearPopup.menuButton[language])
    expect(html).toContain(`href="${escapeHtml(newYearEve.reservationUrl[language])}"`)
    expect(html).toContain(newYearPopup.reserveButton[language])
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('labels the close button in both languages', () => {
    expect(render('de')).toContain('aria-label="Schließen"')
    expect(render('en')).toContain('aria-label="Close"')
  })
})

describe('NewYearTrigger', () => {
  it.each<Language>(['de', 'en'])('has a %s label', (language) => {
    const html = renderToStaticMarkup(<NewYearTrigger language={language} onClick={() => {}} />)
    expect(html).toContain(`aria-label="${escapeHtml(newYearPopup.reopen[language])}"`)
  })
})
