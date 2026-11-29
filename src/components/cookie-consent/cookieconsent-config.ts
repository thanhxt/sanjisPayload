import { CookieConsentConfig } from 'vanilla-cookieconsent';
import { ANALYTICS_CONSENT_CATEGORY } from '@/lib/analytics';

export const POLICY_VERSION = 'v1.0';

export const cookieConsentConfig: CookieConsentConfig = {
  // Bump when a new purpose is added, so returning visitors are asked again.
  // 1: statistics (Umami) added.
  revision: 1,
  guiOptions: {
    consentModal: {
      layout: 'box',
      position: 'bottom left',
      equalWeightButtons: true,
      flipButtons: false,
    },
    preferencesModal: {
      layout: 'box',
      position: 'right',
      equalWeightButtons: true,
      flipButtons: false,
    },
  },
  categories: {
    necessary: {
      readOnly: true,
    },
    functionality: {},
    [ANALYTICS_CONSENT_CATEGORY]: {
      // Withdrawing consent reloads the page, so the already loaded tracker is gone.
      autoClear: { cookies: [], reloadPage: true },
    },
  },
  language: {
    default: 'de',
    autoDetect: 'browser',
    translations: {
      de: {
        consentModal: {
          title: 'Wir verwenden Cookies',
          description: 'Mit Ihrer Einwilligung laden wir Karte und Reservierungs-Widget (funktional) und erstellen mit unserer selbst gehosteten Statistik Umami Auswertungen zur Nutzung der Website. Ihre Auswahl können Sie jederzeit über das Cookie-Symbol ändern.',
          acceptAllBtn: 'Alle akzeptieren',
          acceptNecessaryBtn: 'Alle ablehnen',
          showPreferencesBtn: 'Einstellungen verwalten',
          footer: '<a href="/datenschutz">Datenschutzerklärung</a>\n<a href="/impressum">Impressum</a>',
        },
        preferencesModal: {
          title: 'Cookie-Einstellungen',
          acceptAllBtn: 'Alle akzeptieren',
          acceptNecessaryBtn: 'Alle ablehnen',
          savePreferencesBtn: 'Einstellungen speichern',
          closeIconLabel: 'Modal schließen',
          serviceCounterLabel: 'Dienst|Dienste',
          sections: [
            {
              title: 'Notwendige Cookies',
              description: 'Diese Cookies sind für das ordnungsgemäße Funktionieren der Website unerlässlich.',
              linkedCategory: 'necessary',
            },
            {
              title: 'Funktionale Cookies',
              description: 'Diese Cookies ermöglichen es der Website, erweiterte Funktionen und Personalisierung bereitzustellen (z.B. Karten, Reservierungen).',
              linkedCategory: 'functionality',
            },
            {
              title: 'Statistik',
              description: 'Mit Umami messen wir, wie unsere Website genutzt wird, z. B. aufgerufene Seiten, Klicks auf Telefonnummer oder Wegbeschreibung, Gutscheinkäufe und Ladezeiten. Umami läuft auf unserem eigenen Server, setzt keine Cookies und gibt keine Daten an Dritte weiter.',
              linkedCategory: ANALYTICS_CONSENT_CATEGORY,
            },
            {
              title: 'Ihre Consent-ID',
              description: 'Für Anfragen bezüglich Ihrer Einwilligung geben Sie bitte Ihre Consent-ID an:<br><strong style="user-select: all;">{{consent_id}}</strong>',
            },
          ],
        },
      },
      en: {
        consentModal: {
          title: 'We use cookies',
          description: 'With your consent, we load the map and the reservation widget (functional) and use our self-hosted statistics tool Umami to see how the website is used. You can change your choice at any time via the cookie icon.',
          acceptAllBtn: 'Accept all',
          acceptNecessaryBtn: 'Reject all',
          showPreferencesBtn: 'Manage preferences',
          footer: '<a href="/datenschutz">Privacy Policy</a>\n<a href="/impressum">Imprint</a>',
        },
        preferencesModal: {
          title: 'Cookie Preferences',
          acceptAllBtn: 'Accept all',
          acceptNecessaryBtn: 'Reject all',
          savePreferencesBtn: 'Save preferences',
          closeIconLabel: 'Close modal',
          serviceCounterLabel: 'Service|Services',
          sections: [
            {
              title: 'Necessary Cookies',
              description: 'These cookies are essential for the proper functioning of the website.',
              linkedCategory: 'necessary',
            },
            {
              title: 'Functional Cookies',
              description: 'These cookies allow the website to provide enhanced functionality and personalization (e.g. Maps, Reservations).',
              linkedCategory: 'functionality',
            },
            {
              title: 'Statistics',
              description: 'With Umami we measure how our website is used, e.g. pages viewed, taps on our phone number or directions, voucher purchases and loading times. Umami runs on our own server, sets no cookies and shares no data with third parties.',
              linkedCategory: ANALYTICS_CONSENT_CATEGORY,
            },
            {
              title: 'Your Consent ID',
              description: 'For inquiries regarding your consent, please provide your Consent ID:<br><strong style="user-select: all;">{{consent_id}}</strong>',
            },
          ],
        },
      },
    },
  },
};
