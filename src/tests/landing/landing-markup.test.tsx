import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LanguageProvider } from '@/components/contexts/language-context'
import LandingPage, { HERO_POSTER, HERO_VIDEO } from '@/components/landing-page'
import Introduction, { INTRO_IMAGE_SIZES } from '@/components/introduction'
import Reservations from '@/components/reservations'
import Maps from '@/components/maps'
import GalleryContent, { GALLERY_IMAGE_SIZES, GALLERY_VIDEOS } from '@/components/gallery/gallery-content'
import { BACKDROP_IMAGE } from '@/components/blurred-backdrop'
import type { Gallery } from '@/type/galleryType'

// Real next/image on purpose: these tests check the srcset/sizes/loading it produces.
const render = (ui: ReactNode) => renderToStaticMarkup(<LanguageProvider>{ui}</LanguageProvider>)
const unescape = (html: string) => html.replace(/&amp;/g, '&')
const imgTags = (html: string): string[] => html.match(/<img [^>]*>/g) ?? []
const attr = (tag: string, name: string) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1]

describe('hero (landing-page.tsx)', () => {
  const html = render(<LandingPage />)

  it('plays the web-optimised MP4, not the QuickTime file', () => {
    expect(HERO_VIDEO).toBe('/LandingPageVideo2.mp4')
    expect(html).toContain(`<source src="${HERO_VIDEO}" type="video/mp4"/>`)
    expect(html).not.toMatch(/\.mov/i)
  })

  it('shows the first frame as a poster until the video plays', () => {
    expect(html).toMatch(new RegExp(`<video [^>]*poster="${HERO_POSTER}"`))
  })

  it('preloads the poster with high priority', () => {
    expect(html).toMatch(new RegExp(`<link rel="preload" href="${HERO_POSTER}" as="image" fetchPriority="high"/>`))
  })
})

describe('below-the-fold images', () => {
  it('lazy-loads the introduction photo at the size it is shown', () => {
    const [img] = imgTags(render(<Introduction />))
    expect(attr(img, 'loading')).toBe('lazy')
    expect(attr(img, 'fetchPriority')).toBeUndefined()
    expect(attr(img, 'sizes')).toBe(INTRO_IMAGE_SIZES)
  })

  it('renders the reservation and parking backdrops identically, so the photo downloads once', () => {
    const [reservation] = imgTags(render(<Reservations />)).filter((tag) => tag.includes('Sanjis_Julio-34'))
    const [parking] = imgTags(render(<Maps />)).filter((tag) => tag.includes('Sanjis_Julio-34'))

    expect(reservation).toBeDefined()
    expect(parking).toBe(reservation)
    expect(attr(reservation, 'loading')).toBe('lazy')
    expect(attr(reservation, 'fetchPriority')).toBeUndefined()
  })

  it('asks for a half-width backdrop (it is blurred and at 40% opacity)', () => {
    const [img] = imgTags(render(<Maps />)).filter((tag) => tag.includes('Sanjis_Julio-34'))
    expect(attr(img, 'sizes')).toBe('50vw')
    // Width-based srcset, so a retina laptop picks ~1920px instead of the 2x 3840px file.
    expect(unescape(attr(img, 'srcSet')!)).toMatch(new RegExp(`url=${encodeURIComponent(BACKDROP_IMAGE)}&w=1920&q=75 1920w`))
  })
})

describe('gallery (gallery-content.tsx)', () => {
  const gallery = [
    { id: '1', images: { id: 'a', url: '/api/media/file/a.jpg', alt: 'A', filename: 'a.jpg' } },
    { id: '2', images: { id: 'b', url: '/api/media/file/b.jpg', alt: 'B', filename: 'b.jpg' } },
  ] as unknown as Gallery[]
  const html = render(<GalleryContent gallery={gallery} />)

  it('server-renders the videos without a source, so nothing downloads at page load', () => {
    const videos = html.match(/<video [^>]*>/g) ?? []
    expect(videos).toHaveLength(GALLERY_VIDEOS.length)
    for (const tag of videos) {
      expect(attr(tag, 'src')).toBeUndefined()
      expect(attr(tag, 'preload')).toBe('none')
    }
  })

  it('lazy-loads the grid images at their grid-cell size', () => {
    const imgs = imgTags(html)
    expect(imgs).toHaveLength(2)
    for (const tag of imgs) {
      expect(attr(tag, 'loading')).toBe('lazy')
      expect(attr(tag, 'sizes')).toBe(GALLERY_IMAGE_SIZES)
    }
  })
})
