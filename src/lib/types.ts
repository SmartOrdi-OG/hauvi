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

export type TicketStatus = 'open' | 'in_progress' | 'done'
export type TicketCategory = 'water' | 'electricity' | 'door_lock' | 'elevator' | 'heating' | 'cleaning' | 'other'
export type Ticket = {
  id: string; building_id: string; unit_id: string | null; location: string | null; category: TicketCategory
  description: string; urgent: boolean; public: boolean; status: TicketStatus; priority: number
  contractor_id: string | null; scheduled_at: string | null; expected_done_at: string | null; reported_by: string; created_at: string
}
export type TicketUpdate = { id: string; status: TicketStatus | null; note: string | null; created_at: string }
export type Work = Pick<Ticket, 'id' | 'category' | 'location' | 'description' | 'status' | 'scheduled_at' | 'expected_done_at' | 'created_at'>

export const CATEGORIES: TicketCategory[] = ['water', 'electricity', 'heating', 'door_lock', 'elevator', 'cleaning', 'other']
export const CATEGORY_KEY = {
  water: 'catWater', electricity: 'catElectricity', door_lock: 'catDoorLock', elevator: 'catElevator',
  heating: 'catHeating', cleaning: 'catCleaning', other: 'catOther',
} as const
export const STATUS_KEY = { open: 'statusOpen', in_progress: 'statusInProgress', done: 'statusDone' } as const
