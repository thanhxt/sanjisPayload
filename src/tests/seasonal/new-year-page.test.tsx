import { existsSync } from 'node:fs'
import path from 'node:path'
import type { ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

// next/image needs the Next.js runtime config; a plain <img> is enough to assert on.
vi.mock('next/image', () => ({
  default: (allProps: ComponentProps<'img'> & { priority?: boolean }) => {
    const { priority, ...props } = allProps
    void priority // Next-only prop, not a valid <img> attribute
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />
  },
}))

import { NewYearEveContent } from '@/components/newYear/newYearEve'
import { isExternalUrl, NEW_YEAR_PATH, newYearEve, type Language } from '@/lib/seasonal/new-year'
import { metadata } from '@/app/(frontend)/newyear/page'
import sitemap from '@/app/(frontend)/sitemap'

/** React escapes `&` and apostrophes in rendered markup. */
const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/'/g, '&#x27;')

const languages: Language[] = ['de', 'en']

describe("New Year's Eve config", () => {
  it('serves the page under /newyear', () => {
    expect(NEW_YEAR_PATH).toBe('/newyear')
  })

  it.each(languages)('books 31.12. on OpenTable in the visitor language (%s)', (language) => {
    const url = new URL(newYearEve.reservationUrl[language])

    expect(url.protocol).toBe('https:')
    expect(url.hostname).toBe('www.opentable.de')
    expect(url.searchParams.get('rid')).toBe('347604')
    expect(url.searchParams.get('dateTime')).toBe('2026-12-31T20:00')
    expect(url.searchParams.get('lang')).toBe(language === 'de' ? 'de-DE' : 'en-US')
    // A copied session id must not be shared by every visitor.
    expect(url.searchParams.has('correlationId')).toBe(false)
  })

  it.each([newYearEve.poster.src, newYearEve.menuImage.src])('ships %s in /public', (src) => {
    expect(existsSync(path.join(process.cwd(), 'public', src))).toBe(true)
  })

  it('has a German and English nav label', () => {
    expect(newYearEve.navLabel.de).toBe('Silvester')
    expect(newYearEve.navLabel.en).toBe("New Year's Eve")
  })
})

describe('isExternalUrl', () => {
  it.each([
    ['https://www.opentable.de/booking/restref/availability?rid=347604', true],
    ['http://example.com', true],
    ['HTTPS://EXAMPLE.COM', true],
    ['/reservierung', false],
    ['#menu', false],
    ['mailto:info@sanjiskitchen.de', false],
  ])('%s -> %s', (url, expected) => {
    expect(isExternalUrl(url)).toBe(expected)
  })
})

describe('NewYearEveContent', () => {
  it('renders the German page', () => {
    const html = renderToStaticMarkup(<NewYearEveContent language="de" />)

    expect(html).toContain('Jahresabschluss-Dinner')
    expect(html).toContain('3-Gänge-Menü · 119 € pro Person')
    expect(html).toContain('Feuerwerk')
    expect(html).toContain('Tisch für Silvester sichern')
    expect(html).toContain(newYearEve.date)
  })

  it('renders the English page', () => {
    const html = renderToStaticMarkup(<NewYearEveContent language="en" />)

    expect(html).toContain('New Year&#x27;s Eve Dinner')
    expect(html).toContain('3-course menu · €119 per person')
    expect(html).toContain('fireworks')
    expect(html).toContain('Book your New Year&#x27;s Eve table')
    expect(html).not.toContain('Jahresabschluss-Dinner')
  })

  it.each(languages)('shows the poster and the menu with %s alt texts', (language) => {
    const html = renderToStaticMarkup(<NewYearEveContent language={language} />)

    for (const image of [newYearEve.poster, newYearEve.menuImage]) {
      expect(html).toContain(`src="${image.src}"`)
      expect(html).toContain(`alt="${escapeHtml(image.alt[language])}"`)
    }
  })

  it.each(languages)('opens the %s OpenTable booking in a new tab', (language) => {
    const html = renderToStaticMarkup(<NewYearEveContent language={language} />)

    expect(html).toContain(`href="${escapeHtml(newYearEve.reservationUrl[language])}"`)
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
  })
})

describe("New Year's Eve SEO", () => {
  it('has Silvester metadata with a canonical URL and the price', () => {
    expect(metadata.title).toContain('Silvester')
    expect(metadata.description).toContain('119 €')
    expect(metadata.alternates.canonical).toBe('https://sanjiskitchen.de/newyear')
    expect(metadata.openGraph.url).toBe('https://sanjiskitchen.de/newyear')
  })

  it('uses the event poster as the social sharing image', () => {
    expect(metadata.openGraph.images[0]).toMatchObject({ url: '/newyear.jpeg', width: 1080, height: 1350 })
    expect(metadata.twitter.images).toEqual(['/newyear.jpeg'])
  })

  it('is listed in the sitemap', () => {
    const urls = sitemap().map((entry) => entry.url)
    expect(urls).toContain('https://sanjiskitchen.de/newyear')
  })
})
