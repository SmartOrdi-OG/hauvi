import type { LangCode } from './languages'

/** UI-Texte. Deutsch ist Pflicht; fehlende Übersetzungen fallen auf Deutsch zurück. */
const de = {
  appName: 'HAUVI',
  tagline: 'Haus · Verwaltung · Info',
  adminArea: 'Verwaltung',
  residentArea: 'Bewohner',
  activateTitle: 'Konto aktivieren',
  activateHint: 'Gib den Code ein, den du von deiner Hausverwaltung bekommen hast.',
  machineTranslation: 'Automatische Übersetzung – maßgeblich ist der deutsche Text.',
  showOriginal: 'Original anzeigen',
  comingSoon: 'Kommt in der nächsten Phase.',
}

type Strings = typeof de

const en: Partial<Strings> = {
  adminArea: 'Management',
  residentArea: 'Residents',
  activateTitle: 'Activate account',
  activateHint: 'Enter the code you received from your property management.',
  machineTranslation: 'Automatic translation – the German text is authoritative.',
  showOriginal: 'Show original',
  comingSoon: 'Coming in the next phase.',
}

const ar: Partial<Strings> = {
  adminArea: 'الإدارة',
  residentArea: 'السكان',
  activateTitle: 'تفعيل الحساب',
  activateHint: 'أدخل الرمز الذي حصلت عليه من إدارة المبنى.',
  machineTranslation: 'ترجمة آلية – النص الألماني هو المعتمد.',
  showOriginal: 'عرض النص الأصلي',
  comingSoon: 'في المرحلة القادمة.',
}

const table: Partial<Record<LangCode, Partial<Strings>>> = { de, en, ar }

export function t(lang: LangCode, key: keyof Strings): string {
  return table[lang]?.[key] ?? de[key]
}
