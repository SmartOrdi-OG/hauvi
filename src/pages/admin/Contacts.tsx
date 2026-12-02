import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'
import type { ContactKind } from '../../lib/types'
import BuildingNav from './BuildingNav'

type Row = { id: string; kind: ContactKind; name: string; phone: string | null; email: string | null; hours: string | null; show_phone: boolean }
const KIND_DE: Record<ContactKind, string> = { hausmeister: 'Hausmeister', verwaltung: 'Hausverwaltung', notdienst: 'Notdienst' }
const empty = { kind: 'hausmeister' as ContactKind, name: '', phone: '', email: '', hours: '', show_phone: false }

/** Kontakte & Notdienst eines Gebäudes (Quelle für Screen 12 und den Notfall-Button). */
export default function Contacts() {
  const { id } = useParams()
  const [rows, setRows] = useState<Row[]>([])
  const [name, setName] = useState('')
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !id) return
    const [b, c] = await Promise.all([
      supabase.from('buildings').select('name').eq('id', id).single(),
      supabase.from('contacts').select('id, kind, name, phone, email, hours, show_phone').eq('building_id', id).order('kind'),
    ])
    const err = b.error ?? c.error
    if (err) return setError(friendlyError(err))
    setName(b.data?.name ?? ""); setRows((c.data ?? []) as Row[])
  }, [id])
  useEffect(() => { load() }, [load])

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!supabase || !id) return
    const { error } = await supabase.from('contacts').insert({
      building_id: id, kind: form.kind, name: form.name.trim(),
      phone: form.phone.trim() || null, email: form.email.trim() || null, hours: form.hours.trim() || null,
      show_phone: form.kind === 'hausmeister' ? form.show_phone : true,
    })
    if (error) setError(friendlyError(error)); else { setForm(empty); setError(''); load() }
  }

  async function toggleShow(r: Row) {
    const { error } = await supabase!.from('contacts').update({ show_phone: !r.show_phone }).eq('id', r.id)
    if (error) setError(friendlyError(error)); else load()
  }

  async function remove(r: Row) {
    if (!window.confirm(`Kontakt „${r.name}“ löschen?`)) return
    const { error } = await supabase!.from('contacts').delete().eq('id', r.id)
    if (error) setError(friendlyError(error)); else load()
  }

  if (!id) return null
  return (
    <main className="page wide">
      <Link to="/admin" className="link">← Gebäude</Link>
      <h1>{name || '…'}</h1>
      <BuildingNav id={id} />
      <h2>Kontakte</h2>
      <p className="muted small">Der Notdienst erscheint beim Notfall-Button der Bewohner. Telefon/E-Mail des Hausmeisters sehen Bewohner nur, wenn er sie freigibt.</p>
      {error && <p className="error">{error}</p>}
      <ul className="units">
        {rows.map((r) => (
          <li key={r.id} className="unit">
            <span className="badge">{KIND_DE[r.kind]}</span>
            <span className="grow1"><strong>{r.name}</strong><br />
              <span className="muted small">{[r.phone, r.email, r.hours].filter(Boolean).join(' · ') || '–'}</span>
            </span>
            {r.kind === 'hausmeister' && (
              <label className="check small"><input type="checkbox" checked={r.show_phone} onChange={() => toggleShow(r)} /> Für Bewohner sichtbar</label>
            )}
            <button className="link" onClick={() => remove(r)}>Löschen</button>
          </li>
        ))}
      </ul>

      <form className="stack hint" onSubmit={add}>
        <strong>Kontakt hinzufügen</strong>
        <div className="row">
          <label className="field grow1"><span>Art</span>
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as ContactKind })}>
              {(Object.keys(KIND_DE) as ContactKind[]).map((k) => <option key={k} value={k}>{KIND_DE[k]}</option>)}
            </select>
          </label>
          <label className="field grow3"><span>Name</span>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="z. B. Installateur Müller (24h)" />
          </label>
        </div>
        <div className="row">
          <label className="field grow1"><span>Telefon</span><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label className="field grow1"><span>E-Mail</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="field grow1"><span>Erreichbar</span><input value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} placeholder="Mo–Fr 7–12" /></label>
        </div>
        {form.kind === 'hausmeister' && (
          <label className="check"><input type="checkbox" checked={form.show_phone} onChange={(e) => setForm({ ...form, show_phone: e.target.checked })} /> Telefon/E-Mail für Bewohner sichtbar (Hausmeister entscheidet selbst)</label>
        )}
        <button className="btn">Hinzufügen</button>
      </form>
    </main>
  )
}
