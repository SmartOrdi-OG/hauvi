import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'
import { LANGUAGES } from '../../i18n/languages'

export type ResidentInfo = {
  id: string; unit_id: string; display_name: string; email: string | null
  phone: string | null; language: string; since: string
}

const langName = (c: string) => LANGUAGES.find((l) => l.code === c)?.name ?? c

/** Bewohner einer Wohnung: Kontaktdaten + Auszug (löscht Verknüpfung und persönliche Daten). */
export default function ResidentsDialog({ unitLabel, residents, onClose }: {
  unitLabel: string; residents: ResidentInfo[]; onClose: (changed: boolean) => void
}) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [changed, setChanged] = useState(false)
  const [gone, setGone] = useState<string[]>([])

  async function moveOut(r: ResidentInfo) {
    if (!supabase) return
    if (!window.confirm(`${r.display_name} ist ausgezogen?\n\nName, Telefon und Verknüpfung mit ${unitLabel} werden gelöscht. Das kann nicht rückgängig gemacht werden.`)) return
    setBusy(r.id); setError('')
    const { error } = await supabase.rpc('move_out_resident', { p_resident: r.id })
    setBusy(null)
    if (error) return setError(friendlyError(error))
    setGone((g) => [...g, r.id]); setChanged(true)
  }

  const shown = residents.filter((r) => !gone.includes(r.id))

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={`Bewohner – ${unitLabel}`}>
      <div className="dialog">
        <header className="row between"><h2>Bewohner · {unitLabel}</h2>
          <button className="link" onClick={() => onClose(changed)} aria-label="Schließen">✕</button></header>
        {shown.length === 0 && <p className="muted">Keine Bewohner mehr verbunden.</p>}
        <ul className="list">
          {shown.map((r) => (
            <li key={r.id} className="stack">
              <strong>{r.display_name}</strong>
              {r.email && <a className="link" dir="ltr" href={`mailto:${r.email}`}>{r.email}</a>}
              {r.phone ? <a className="link" dir="ltr" href={`tel:${r.phone.replace(/[^+0-9]/g, '')}`}>{r.phone}</a>
                : <span className="muted small">Keine Telefonnummer angegeben</span>}
              <span className="muted small">Sprache: {langName(r.language)} · seit {new Date(r.since).toLocaleDateString('de-AT')}</span>
              <button className="btn small secondary" disabled={busy === r.id} onClick={() => moveOut(r)}>Ausgezogen</button>
            </li>
          ))}
        </ul>
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  )
}
