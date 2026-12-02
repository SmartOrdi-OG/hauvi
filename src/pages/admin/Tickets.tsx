import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'
import { t } from '../../i18n/strings'
import { CATEGORY_KEY, STATUS_KEY, formatDateTime, type Ticket, type TicketStatus } from '../../lib/types'
import BuildingNav from './BuildingNav'

type Row = Ticket & { units: { stiege: number; top: string } | null; contractors: { name: string } | null }
const FILTERS: (TicketStatus | 'all')[] = ['open', 'in_progress', 'done', 'all']
const LABEL = { open: 'Neu', in_progress: 'In Arbeit', done: 'Erledigt', all: 'Alle' }

/** Screen 5: Meldungen eines Gebäudes – Filter, dringend/Priorität zuerst. */
export default function Tickets() {
  const { id } = useParams()
  const [rows, setRows] = useState<Row[]>([])
  const [name, setName] = useState('')
  const [filter, setFilter] = useState<TicketStatus | 'all'>('open')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase || !id) return
    Promise.all([
      supabase.from('buildings').select('name').eq('id', id).single(),
      supabase.from('tickets').select('*, units(stiege, top), contractors(name)').eq('building_id', id).order('created_at', { ascending: false }),
    ]).then(([b, tk]) => {
      const err = b.error ?? tk.error
      if (err) return setError(friendlyError(err))
      setName(b.data?.name ?? ''); setRows((tk.data ?? []) as unknown as Row[])
    })
  }, [id])

  const counts = useMemo(() => ({
    open: rows.filter((r) => r.status === 'open').length,
    in_progress: rows.filter((r) => r.status === 'in_progress').length,
    done: rows.filter((r) => r.status === 'done').length,
    all: rows.length,
  }), [rows])
  const shown = rows
    .filter((r) => filter === 'all' || r.status === filter)
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.priority - b.priority || b.created_at.localeCompare(a.created_at))

  if (!id) return null
  return (
    <main className="page wide">
      <Link to="/admin" className="link">← Gebäude</Link>
      <h1>{name || '…'}</h1>
      <BuildingNav id={id} />
      <div className="row between">
        <h2>Meldungen</h2>
        <Link className="btn small" to={`/admin/buildings/${id}/tickets/new`}>+ Neue Meldung</Link>
      </div>
      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f} className={f === filter ? 'tab active' : 'tab'} onClick={() => setFilter(f)}>{LABEL[f]} ({counts[f]})</button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {shown.length === 0 && !error && <p className="muted">Keine Meldungen.</p>}
      <ul className="units">
        {shown.map((r) => (
          <li key={r.id}>
            <Link to={`/admin/buildings/${id}/tickets/${r.id}`} className={`unit ticket${r.urgent ? ' urgent' : ''}`}>
              <span className="grow1">
                <strong>{r.urgent && '⚠ '}{t('de', CATEGORY_KEY[r.category])} · {r.units ? `Stiege ${r.units.stiege} · Top ${r.units.top}` : r.location || 'Allgemeinbereich'}</strong><br />
                <span className="muted small">{r.description.slice(0, 90)}{r.description.length > 90 ? '…' : ''}</span><br />
                <span className="muted small">{formatDateTime(r.created_at, 'de')}{r.contractors ? ` · ${r.contractors.name}` : ''}{r.public ? ' · für alle sichtbar' : ''}</span>
              </span>
              <span className={`badge st-${r.status}`}>{t('de', STATUS_KEY[r.status])}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
