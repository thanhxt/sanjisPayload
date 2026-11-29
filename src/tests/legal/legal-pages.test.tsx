import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ImpressumContent } from '@/components/impressum'
import { DatenschutzContent } from '@/components/datenschutz'
import { POLICY_VERSION } from '@/components/cookie-consent/cookieconsent-config'
import { operator } from '@/lib/legal'
import { metadata as impressumMetadata } from '@/app/(frontend)/impressum/page'

type Language = 'de' | 'en'
const languages: Language[] = ['de', 'en']

/** Visible text of rendered markup, with tags dropped and React's entity escapes undone. */
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')

describe('Impressum', () => {
  const render = (language: Language, vatId?: string) =>
    renderToStaticMarkup(<ImpressumContent language={language} vatId={vatId} />)

  it.each(languages)('cites § 5 DDG, not the repealed TMG (%s)', (language) => {
    const text = textOf(render(language))

    expect(text).toContain('§ 5 DDG')
    expect(text).not.toMatch(/\bTMG\b/)
  })

  it.each(languages)('names the owner, address and clickable contact details (%s)', (language) => {
    const html = render(language)
    const text = textOf(html)

    expect(text).toContain(operator.businessName)
    expect(text).toContain(operator.owner)
    expect(text).toContain(`${operator.postalCode} ${operator.city}`)
    expect(html).toContain(`href="${operator.phoneHref}"`)
    expect(html).toContain(`href="mailto:${operator.email}"`)
  })

  it.each(languages)('drops the EU online dispute resolution platform, shut down in July 2025 (%s)', (language) => {
    const html = render(language)

    expect(html).not.toMatch(/ec\.europa\.eu\/consumers\/odr/)
    expect(textOf(html)).not.toMatch(/EU-Streitschlichtung|EU Mediation/)
  })

  it('states the consumer dispute resolution position (§ 36 VSBG) without the old typo', () => {
    const text = textOf(render('de'))

    expect(text).toContain('Verbraucherstreitbeilegung')
    expect(text).toContain('an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen')
    expect(text).not.toContain('Streitbeteilugung')
  })

  it('hides the VAT section until a USt-IdNr is configured', () => {
    expect(textOf(render('de', ''))).not.toContain('Umsatzsteuer')
    expect(textOf(render('de', 'DE123456789'))).toContain(
      'Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz: DE123456789',
    )
    expect(textOf(render('en', 'DE123456789'))).toContain('DE123456789')
  })

  it('only accepts a real USt-IdNr, never a Steuernummer like 146/132/93354', () => {
    expect(operator.vatId === '' || /^DE\d{9}$/.test(operator.vatId)).toBe(true)
  })

  it('shows the Wirtschafts-IdNr once it is configured', () => {
    const withBusinessId = (language: Language) =>
      textOf(renderToStaticMarkup(<ImpressumContent language={language} vatId="" businessId="DE123456789-00001" />))

    expect(textOf(render('de', ''))).not.toContain('Wirtschafts-Identifikationsnummer')
    expect(withBusinessId('de')).toContain('Wirtschafts-Identifikationsnummer gemäß § 139c Abgabenordnung: DE123456789-00001')
    expect(withBusinessId('de')).not.toContain('Umsatzsteuer')
    expect(withBusinessId('en')).toContain('DE123456789-00001')
  })

  it('only accepts a Wirtschafts-IdNr in the official format', () => {
    expect(operator.businessId === '' || /^DE\d{9}-\d{5}$/.test(operator.businessId)).toBe(true)
  })

  it('links to the privacy policy', () => {
    expect(render('de')).toContain('href="/datenschutz"')
  })

  it('page description no longer mentions TMG or EU dispute resolution', () => {
    expect(impressumMetadata.description).toContain('§ 5 DDG')
    expect(impressumMetadata.description).not.toMatch(/TMG|EU-Streitschlichtung/)
  })
})

describe('Datenschutzerklärung', () => {
  const render = (language: Language) => renderToStaticMarkup(<DatenschutzContent language={language} />)

  it.each(languages)('names every service the site uses (%s)', (language) => {
    const text = textOf(render(language))

    for (const service of ['IONOS SE', 'Umami', 'Cap', 'OpenTable', 'Google Maps', 'Gmail', 'Stripe', 'Instagram']) {
      expect(text, service).toContain(service)
    }
  })

  it.each(languages)('lists the browser storage keys the code actually uses (%s)', (language) => {
    const text = textOf(render(language))

    // vanilla-cookieconsent cookie, CookieConsentComponent and LanguageProvider localStorage keys
    for (const key of ['cc_cookie', 'consent_id', 'language']) {
      expect(text, key).toContain(key)
    }
  })

  it.each(languages)('uses the current law names (TDDDG, not TTDSG/TMG) (%s)', (language) => {
    const text = textOf(render(language))

    expect(text).toContain('§ 25 TDDDG')
    expect(text).not.toMatch(/\bTTDSG\b|\bTMG\b/)
  })

  it.each(languages)('shows the policy version that consent logs record (%s)', (language) => {
    expect(textOf(render(language))).toContain(`Version ${POLICY_VERSION.replace(/^v/, '')}`)
  })

  it.each(languages)('highlights the right to object and names the Bavarian supervisory authority (%s)', (language) => {
    const text = textOf(render(language))

    expect(text).toContain('Art. 21')
    expect(text).toContain('Bayerisches Landesamt für Datenschutzaufsicht')
  })

  it.each(languages)('points to the cookie button, not a footer link that does not exist (%s)', (language) => {
    const text = textOf(render(language))

    expect(text).not.toMatch(/footer/i)
    expect(text).toMatch(/Cookie-Symbol unten links|cookie icon at the bottom left/)
  })

  it.each(languages)('never calls hashed (pseudonymous) data anonymous (%s)', (language) => {
    const text = textOf(render(language))

    expect(text).toContain('SHA-256')
    expect(text).toMatch(/pseudonymisiert|pseudonymised/)
    // We hold the salt for the consent-log IP hash and Umami's visit hash.
    expect(text).not.toMatch(/anonym/i)
  })

  it.each(languages)('describes what the Umami tracker really collects and reads (%s)', (language) => {
    const text = textOf(render(language))

    expect(text).toContain('Core Web Vitals') // data-performance
    expect(text).toMatch(/Land, Region und Stadt|country, region and city/)
    expect(text).toContain('umami.disabled') // read by the tracker script
    expect(text).toMatch(/mit Betrag und Währung|with amount and currency/) // voucher-purchase revenue event
  })

  it.each(languages)('names the standard contractual clauses and Stripe’s automated fraud check (%s)', (language) => {
    const text = textOf(render(language))

    expect(text).toMatch(/Standardvertragsklauseln|standard contractual clauses/)
    expect(text).toContain('Stripe Radar')
  })

  it.each(languages)('runs Umami only with consent to the statistics category (%s)', (language) => {
    const text = textOf(render(language))
    const de = language === 'de'

    // Matches the `analytics` cookie category ("Statistik" / "Statistics") in cookieconsent-config.
    expect(text).toContain(de ? 'Statistik (nur mit Ihrer Einwilligung)' : 'Statistics (only with your consent)')
    expect(text).toContain(de ? 'der Kategorie „Statistik“ zustimmen' : 'accept the “Statistics” category')
    expect(text).toContain(de ? 'wird das Skript nicht geladen' : 'the script is not loaded')
    // Reach measurement is never "strictly necessary" (§ 25 TDDDG), so no legitimate-interest basis.
    expect(text).not.toMatch(/statistischen Auswertung|legitimate interest is statistical analysis/)
  })
})

describe('third-party requests', () => {
  const sourceRoots = ['src/components', 'src/lib', 'src/app/(frontend)', 'src/app/api']
  const sourceFiles = (dir: string): string[] =>
    readdirSync(dir).flatMap((entry) => {
      const full = path.join(dir, entry)
      if (statSync(full).isDirectory()) return sourceFiles(full)
      return /\.(tsx?|jsx?|css)$/.test(entry) ? [full] : []
    })
  const files = sourceRoots.flatMap((root) => sourceFiles(path.join(process.cwd(), root)))

  /** Hosts referenced in code (ignoring comments). Keep in sync with the Datenschutzerklärung. */
  const disclosedHosts = new Set([
    'sanjiskitchen.de', // own site
    'umami.sanjiskitchen.de', // Umami, section 6
    'cap.sanjis.thanhxt.com', // Cap, section 7
    'policies.google.com', // Google privacy policy link
    'www.google.com', // Google Maps embed, section 9 (consent-gated)
    'maps.app.goo.gl', // Google Maps links, section 9
    'www.opentable.de', // OpenTable widget and links, section 8 (consent-gated)
    'www.opentable.com', // OpenTable privacy policy link
    'stripe.com', // Stripe privacy policy link, section 10
    'www.instagram.com', // Instagram link, section 11
    'help.instagram.com', // Instagram privacy policy link
    'www.lda.bayern.de', // supervisory authority link, section 13
    'schema.org', // JSON-LD vocabulary, never fetched
    'www.w3.org', // SVG namespace, never fetched
  ])
  const isReservedTestHost = (host: string) => /\.(test|invalid|example|localhost)$/.test(host)

  it('only references hosts that the privacy policy covers', () => {
    const undisclosed: string[] = []

    for (const file of files) {
      const code = readFileSync(file, 'utf8')
        .split('\n')
        .filter((line) => !/^\s*(\/\/|\/?\*)/.test(line))
        .join('\n')

      for (const [, host] of code.matchAll(/(?:https?:)?\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi)) {
        const normalized = host.toLowerCase()
        if (!disclosedHosts.has(normalized) && !isReservedTestHost(normalized)) {
          undisclosed.push(`${path.relative(process.cwd(), file)}: ${normalized}`)
        }
      }
    }

    expect(undisclosed, 'add the service to the Datenschutzerklärung, then to disclosedHosts').toEqual([])
  })

  it('serves the flag icons from our own bundle instead of a CDN', () => {
    const navbar = readFileSync(path.join(process.cwd(), 'src/components/navbar.tsx'), 'utf8')

    expect(navbar).toContain('import "flag-icons/css/flag-icons.min.css"')
    expect(navbar).not.toContain('cdn.jsdelivr.net')
  })
})
