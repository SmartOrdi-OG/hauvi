export type NoticeType = 'info' | 'maintenance' | 'cleaning' | 'urgent'
export type Notice = {
  id: string; building_id: string; type: NoticeType; title: string; body: string
  event_at: string | null; publish_at: string; stiegen: number[] | null; created_at: string
}
export type ContactKind = 'hausmeister' | 'verwaltung' | 'notdienst'
export type Contact = { id: string; kind: ContactKind; name: string; phone: string | null; email: string | null; hours: string | null }

export const NOTICE_TYPE_KEY = { info: 'typeInfo', maintenance: 'typeMaintenance', cleaning: 'typeCleaning', urgent: 'typeUrgent' } as const
export const NOTICE_TYPE_DE: Record<NoticeType, string> = { info: 'Info', maintenance: 'Wartung', cleaning: 'Reinigung', urgent: 'Dringend' }

/** Datum/Uhrzeit in der Sprache des Bewohners, Zeitzone Wien. */
export function formatDateTime(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'bs' ? 'hr' : locale, {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Vienna',
  }).format(new Date(iso))
}
