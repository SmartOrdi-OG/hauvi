import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'

type Row = { id: string; name: string; trade: string; phone: string | null }

/** Handwerker der Verwaltung (nur Name/Gewerk/Telefon, kein Konto). */
export default function Contractors() {
  const [orgId, setOrgId] = useState<string | null>(null)
  const [rows, setRows] = useState<Row[]>([])
  const [form, setForm] = useState({ name: '', trade: '', phone: '' })
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase) return
    const o = await supabase.from('organizations').select('id').limit(1)
    setOrgId(o.data?.[0]?.id ?? null)
    const c = await supabase.from('contractors').select('id, name, trade, phone').order('trade').order('name')
    if (c.error) setError(friendlyError(c.error)); else setRows((c.data ?? []) as Row[])
  }, [])
  useEffect(() => { load() }, [load])

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!supabase || !orgId) return
    const { error } = await supabase.from('contractors').insert({ org_id: orgId, name: form.name.trim(), trade: form.trade.trim(), phone: form.phone.trim() || null })
    if (error) setError(friendlyError(error)); else { setForm({ name: '', trade: '', phone: '' }); setError(''); load() }
  }

  async function remove(r: Row) {
    if (!window.confirm(`Handwerker „${r.name}“ löschen? Zugewiesene Meldungen behalten ihren Verlauf.`)) return
    const { error } = await supabase!.from('contractors').delete().eq('id', r.id)
    if (error) setError(friendlyError(error)); else load()
  }

  return (
    <main className="page wide">
      <Link to="/admin" className="link">← Gebäude</Link>
      <h1>Handwerker</h1>
      {error && <p className="error">{error}</p>}
      <ul className="units">
        {rows.map((r) => (
          <li key={r.id} className="unit">
            <span className="badge">{r.trade}</span>
            <span className="grow1"><strong>{r.name}</strong>{r.phone && <span className="muted small"> · {r.phone}</span>}</span>
            <button className="link" onClick={() => remove(r)}>Löschen</button>
          </li>
        ))}
      </ul>
      <form className="stack hint" onSubmit={add}>
        <strong>Handwerker hinzufügen</strong>
        <div className="row">
          <label className="field grow1"><span>Gewerk</span><input required value={form.trade} onChange={(e) => setForm({ ...form, trade: e.target.value })} placeholder="z. B. Installateur" /></label>
          <label className="field grow1"><span>Name / Firma</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="field grow1"><span>Telefon</span><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        </div>
        <button className="btn" disabled={!orgId}>Hinzufügen</button>
      </form>
    </main>
  )
}
