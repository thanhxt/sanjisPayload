/**
 * Operator details shared by the Impressum and the Datenschutzerklärung,
 * so both legal pages always show the same name, address and contact data.
 */
export const operator = {
  /** Sole proprietor (Einzelunternehmen): the owner is the service provider. */
  owner: 'Duong Phan Hai',
  businessName: "Sanji's – Steak, Grill & Bar",
  street: 'Kellerstraße 32',
  postalCode: '81667',
  city: 'München',
  phoneDisplay: '+49 89 37505678',
  phoneHref: 'tel:+498937505678',
  email: 'info@sanjiskitchen.de',
  /**
   * Umsatzsteuer-Identifikationsnummer (format DE + 9 digits). The Impressum
   * only shows the VAT section while this is set. Do not put the Steuernummer
   * here: it is not a USt-IdNr and does not belong in the Impressum.
   */
  vatId: '',
} as const

/** Date shown as "Stand" on the privacy policy. Update it with every content change. */
export const privacyPolicyUpdated = {
  de: '29. November 2026',
  en: '29 November 2026',
} as const

/** Supervisory authority for private businesses in Bavaria (Art. 77 DSGVO). */
export const supervisoryAuthority = {
  name: 'Bayerisches Landesamt für Datenschutzaufsicht (BayLDA)',
  address: 'Promenade 18, 91522 Ansbach',
  url: 'https://www.lda.bayern.de',
} as const
