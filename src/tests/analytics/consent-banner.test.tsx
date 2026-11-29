// @vitest-environment happy-dom
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const runBanner = vi.hoisted(() => vi.fn(() => Promise.resolve()))
vi.mock('vanilla-cookieconsent', () => ({
  run: runBanner,
  setLanguage: vi.fn(),
  showPreferences: vi.fn(),
  getUserPreferences: vi.fn(() => ({})),
}))

import CookieConsentComponent from '@/components/cookie-consent/CookieConsentComponent'
import { cookieConsentConfig } from '@/components/cookie-consent/cookieconsent-config'
import { CONSENT_UPDATED_EVENT } from '@/components/analytics/umami-analytics'
import { LanguageProvider } from '@/components/contexts/language-context'
import { ANALYTICS_CONSENT_CATEGORY } from '@/lib/analytics'
import { mount } from '../seasonal/dom-helpers'

type Section = { title: string; linkedCategory?: string }
const sections = (language: 'de' | 'en') =>
  (cookieConsentConfig.language.translations[language] as { preferencesModal: { sections: Section[] } })
    .preferencesModal.sections

describe('cookie banner: statistics category', () => {
  it('offers Umami as its own opt-in category, separate from functional cookies', () => {
    const category = cookieConsentConfig.categories[ANALYTICS_CONSENT_CATEGORY]

    expect(ANALYTICS_CONSENT_CATEGORY).toBe('analytics')
    expect(category).toBeDefined()
    // Not pre-selected and not forced on.
    expect(category?.enabled).toBeFalsy()
    expect(category?.readOnly).toBeFalsy()
  })

  it('reloads the page when statistics are withdrawn, so the loaded tracker is gone', () => {
    expect(cookieConsentConfig.categories[ANALYTICS_CONSENT_CATEGORY]?.autoClear?.reloadPage).toBe(true)
  })

  it('asks returning visitors again, since a new purpose was added', () => {
    expect(cookieConsentConfig.revision).toBeGreaterThanOrEqual(1)
  })

  // The privacy policy quotes these labels, so they must not drift.
  it.each([
    ['de', 'Statistik'],
    ['en', 'Statistics'],
  ] as const)('labels the %s section "%s" and names Umami', (language, title) => {
    const section = sections(language).find((s) => s.linkedCategory === ANALYTICS_CONSENT_CATEGORY) as
      | (Section & { description: string })
      | undefined

    expect(section?.title).toBe(title)
    expect(section?.description).toContain('Umami')
  })
})

describe('cookie banner start-up', () => {
  let view: ReturnType<typeof mount> | undefined

  afterEach(() => {
    view?.unmount()
    view = undefined
  })

  it('reports once it has started, so analytics learns "no consent" without a click', async () => {
    const listener = vi.fn()
    window.addEventListener(CONSENT_UPDATED_EVENT, listener)

    view = mount(
      <LanguageProvider>
        <CookieConsentComponent />
      </LanguageProvider>,
    )
    await act(async () => {
      await Promise.resolve()
    })

    expect(runBanner).toHaveBeenCalledTimes(1)
    expect(listener).toHaveBeenCalled()
    window.removeEventListener(CONSENT_UPDATED_EVENT, listener)
  })
})
