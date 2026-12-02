import { t, type StringKey } from '../i18n/strings'
import type { LangCode } from '../i18n/languages'
import { STATUS_KEY, formatDateTime, type TicketUpdate } from '../lib/types'

/** Verlauf einer Meldung: Statuswechsel + Notizen der Verwaltung. */
export default function Timeline({ updates, lang }: { updates: TicketUpdate[]; lang: LangCode }) {
  const tr = (k: StringKey) => t(lang, k)
  return (
    <ol className="timeline">
      {updates.map((u) => (
        <li key={u.id}>
          <span className="muted small">{formatDateTime(u.created_at, lang)}</span>
          {u.status && <strong>{tr(STATUS_KEY[u.status])}</strong>}
          {u.note && <span dir="ltr" className="de body">{u.note}</span>}
        </li>
      ))}
    </ol>
  )
}
