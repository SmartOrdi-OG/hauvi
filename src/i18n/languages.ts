/** Sprachen laut Entscheidung 01.12.2026: Deutsch (Original) + 8 Übersetzungssprachen. */
export const LANGUAGES = [
  { code: 'de', name: 'Deutsch', rtl: false },
  { code: 'ar', name: 'العربية', rtl: true },
  { code: 'tr', name: 'Türkçe', rtl: false },
  { code: 'bs', name: 'Bosanski / Hrvatski / Srpski', rtl: false },
  { code: 'en', name: 'English', rtl: false },
  { code: 'ro', name: 'Română', rtl: false },
  { code: 'pl', name: 'Polski', rtl: false },
  { code: 'uk', name: 'Українська', rtl: false },
  { code: 'fa', name: 'فارسی', rtl: true },
] as const

export type LangCode = (typeof LANGUAGES)[number]['code']

export const isRtl = (code: LangCode) => LANGUAGES.find((l) => l.code === code)?.rtl ?? false
