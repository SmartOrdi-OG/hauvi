import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'
import { t } from '../../i18n/strings'
import { CATEGORY_KEY, type Ticket, type TicketStatus, type TicketUpdate } from '../../lib/types'
import Timeline from '../../components/Timeline'
import Photos from '../../components/Photos'

type Full = Ticket & {
  units: { stiege: number; top: string } | null
  ticket_updates: TicketUpdate[]; ticket_photos: { storage_path: string }[]
}
type Contractor = { id: string; name: string; trade: string; phone: string | null }

/** ISO → Wert für <input type="datetime-local"> (lokale Zeit) */
const toLocal = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}
const toIso = (v: string) => (v ? new Date(v).toISOString() : null)

/** Screen 6: Meldung bearbeiten – Status, Priorität, Handwerker, Termin, „für alle“, Nachricht an Bewohner. */
export default function TicketDetail() {
  const { id, tid } = useParams()
  const [tk, setTk] = useState<Full | null>(null)
  const [contractors, setContractors] = useState<Contractor[]>([])
  const [form, setForm] = useState({ status: 'open' as TicketStatus, priority: 2, contractor_id: '', scheduled_at: '', expected_done_at: '', public: false })
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !tid) return
    const { data, error } = await supabase.from('tickets')
      .select('*, units(stiege, top), ticket_updates(id, status, note, created_at), ticket_photos(storage_path)').eq('id', tid).single()
    if (error) return setError(friendlyError(error))
    const t0 = data as unknown as Full
    setTk(t0)
    setForm({ status: t0.status, priority: t0.priority, contractor_id: t0.contractor_id ?? '', scheduled_at: toLocal(t0.scheduled_at),
      expected_done_at: toLocal(t0.expected_done_at), public: t0.public })
    const c = await supabase.from('contractors').select('id, name, trade, phone').order('name')
    setContractors((c.data ?? []) as Contractor[])
  }, [tid])
  useEffect(() => { load() }, [load])

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!supabase || !tk) return
    setMsg(''); setError('')
    const { error } = await supabase.from('tickets').update({
      status: form.status, priority: form.priority, contractor_id: form.contractor_id || null,
      scheduled_at: toIso(form.scheduled_at), expected_done_at: toIso(form.expected_done_at), public: form.public,
    }).eq('id', tk.id)
    if (error) return setError(friendlyError(error))
    setMsg('Gespeichert.'); load()
  }

  async function addNote(e: FormEvent) {
    e.preventDefault()
    if (!supabase || !tk || !note.trim()) return
    const { error } = await supabase.from('ticket_updates').insert({ ticket_id: tk.id, note: note.trim() })
    if (error) return setError(friendlyError(error))
    setNote(''); load()
  }

  if (!tk) return <main className="page">{error ? <p className="error">{error}</p> : <p className="muted">…</p>}</main>
  const contractor = contractors.find((c) => c.id === form.contractor_id)
  return (
    <main className="page wide">
      <Link to={`/admin/buildings/${id}/tickets`} className="link">← Meldungen</Link>
      <h1>{tk.urgent && '⚠ '}{t('de', CATEGORY_KEY[tk.category])}</h1>
      <p className="muted">{tk.units ? `Stiege ${tk.units.stiege} · Top ${tk.units.top}` : 'Allgemeinbereich'}{tk.location ? ` · ${tk.location}` : ''}</p>
      <p className="hint body">{tk.description}</p>
      <Photos paths={tk.ticket_photos.map((p) => p.storage_path)} />

      <form className="stack hint" onSubmit={save}>
        <div className="row">
          <label className="field grow1"><span>Status</span>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as TicketStatus })}>
              <option value="open">Neu / eingegangen</option><option value="in_progress">In Arbeit</option><option value="done">Erledigt</option>
            </select>
          </label>
          <label className="field grow1"><span>Priorität</span>
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}>
              <option value={1}>1 – hoch</option><option value={2}>2 – normal</option><option value={3}>3 – niedrig</option>
            </select>
          </label>
        </div>
        <label className="field"><span>Handwerker</span>
          <select value={form.contractor_id} onChange={(e) => setForm({ ...form, contractor_id: e.target.value })}>
            <option value="">– keiner –</option>
            {contractors.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.trade})</option>)}
          </select>
        </label>
        {contractor?.phone && <a className="link" href={`tel:${contractor.phone.replace(/\s/g, '')}`}>📞 {contractor.phone}</a>}
        <Link to="/admin/contractors" className="link small">Handwerker verwalten →</Link>
        <div className="row">
          <label className="field grow1"><span>Termin</span>
            <input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} /></label>
          <label className="field grow1"><span>Voraussichtlich fertig</span>
            <input type="datetime-local" value={form.expected_done_at} onChange={(e) => setForm({ ...form, expected_done_at: e.target.value })} /></label>
        </div>
        <label className="check"><input type="checkbox" checked={form.public} onChange={(e) => setForm({ ...form, public: e.target.checked })} />
          Für alle Bewohner als „Arbeit im Haus“ zeigen (ohne Name, Wohnung und Fotos)</label>
        {error && <p className="error">{error}</p>}
        {msg && <p className="ok">{msg}</p>}
        <button className="btn">Speichern</button>
      </form>

      <form className="stack" onSubmit={addNote}>
        <label className="field"><span>Nachricht an den Bewohner (erscheint im Verlauf)</span>
          <textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="z. B. Installateur kommt Donnerstag zwischen 8 und 10 Uhr." />
        </label>
        <button className="btn secondary" disabled={!note.trim()}>Senden</button>
      </form>

      <h2>Verlauf</h2>
      <Timeline lang="de" updates={[...tk.ticket_updates].sort((a, b) => b.created_at.localeCompare(a.created_at))} />
    </main>
  )
}
