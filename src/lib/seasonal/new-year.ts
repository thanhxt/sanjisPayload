/**
 * New Year's Eve ("Silvester") special.
 *
 * Everything that changes from year to year lives in this file, so bringing
 * the special back next year (or tweaking it this year) is a one-file change.
 */

export type Language = 'de' | 'en'
export type Localized = Record<Language, string>

/** Route of the New Year's Eve page (kept stable for links and SEO). */
export const NEW_YEAR_PATH = '/newyear'

export const newYearEve = {
  /** Shown above the page heading. */
  date: '31.12.2026',

  /** Offer as text (the poster has it baked in, but text is readable by search engines and screen readers). */
  offer: {
    de: '3-Gänge-Menü · 119 € pro Person',
    en: '3-course menu · €119 per person',
  } satisfies Localized,

  /**
   * OpenTable booking for 31.12. at 20:00 (opens in a new tab), in the
   * visitor's language. Internal paths like '/reservierung' also work.
   */
  reservationUrl: {
    de: 'https://www.opentable.de/booking/restref/availability?rid=347604&restRef=347604&lang=de-DE&color=1&r3uid=cfe&dark=false&partySize=2&dateTime=2026-12-31T20%3A00&otSource=Restaurant%20website',
    en: 'https://www.opentable.de/booking/restref/availability?rid=347604&restRef=347604&lang=en-US&color=1&r3uid=cfe&dark=false&partySize=2&dateTime=2026-12-31T20%3A00&otSource=Restaurant%20website',
  } satisfies Localized,

  /** Event poster in /public (also used as the social sharing image). */
  poster: {
    src: '/newyear.jpeg',
    width: 1080,
    height: 1350,
    alt: {
      de: "Sanji's New Year's Eve Special am 31.12.2026: 3-Gänge-Menü für 119 € pro Person",
      en: "Sanji's New Year's Eve Special on 31.12.2026: 3-course menu for €119 per person",
    } satisfies Localized,
  },

  /** Menu graphic in /public (replace the file to update the menu). */
  menuImage: {
    src: '/newyear-menu.jpeg',
    width: 1080,
    height: 1350,
    alt: {
      de: "Sanji's Silvester-Menü: Crémant zur Begrüßung, Starter-Sharing, Steak nach Wahl, Beilagen und Mousse au Chocolat",
      en: "Sanji's New Year's Eve menu: Crémant welcome drink, sharing starters, choice of steak, side dishes and mousse au chocolat",
    } satisfies Localized,
  },

  navLabel: { de: 'Silvester', en: "New Year's Eve" } satisfies Localized,
} as const

/** True for absolute http(s) links, which open in a new tab. */
export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url)
}
