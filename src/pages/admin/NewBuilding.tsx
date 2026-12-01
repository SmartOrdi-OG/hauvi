import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { distributeUnits } from '../../lib/distribution'
import { friendlyError } from '../../lib/errors'

/** Screen 1: Neues Gebäude. Wohnungen werden automatisch auf die Stiegen verteilt. */
export default function NewBuilding() {
  const [params] = useSearchParams()
  const orgId = params.get('org') ?? ''
  const navigate = useNavigate()
  const [f, setF] = useState({ name: '', street: '', zip: '', city: '', stiegen: 1, units: 12 })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const preview = distributeUnits(f.units, f.stiegen)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF({ ...f, [k]: k === 'stiegen' || k === 'units' ? Number(e.target.value) : e.target.value })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const { data, error } = await supabase.rpc('create_building', {
      p_org: orgId, p_name: f.name, p_street: f.street, p_zip: f.zip, p_city: f.city,
      p_stiegen: f.stiegen, p_units: f.units,
    })
    setBusy(false)
    if (error) setError(friendlyError(error)); else navigate(`/admin/buildings/${data}`)
  }

  return (
    <main className="page">
      <h1>Neues Gebäude</h1>
      <form className="stack" onSubmit={onSubmit}>
        <label className="field"><span>Name</span><input required value={f.name} onChange={set('name')} placeholder="z. B. Wohnhausanlage Steingasse" /></label>
        <label className="field"><span>Straße und Hausnummer</span><input required value={f.street} onChange={set('street')} /></label>
        <div className="row">
          <label className="field grow1"><span>PLZ</span><input required inputMode="numeric" value={f.zip} onChange={set('zip')} /></label>
          <label className="field grow3"><span>Ort</span><input required value={f.city} onChange={set('city')} /></label>
        </div>
        <div className="row">
          <label className="field grow1"><span>Anzahl Stiegen</span><input type="number" min={1} max={50} required value={f.stiegen} onChange={set('stiegen')} /></label>
          <label className="field grow1"><span>Anzahl Wohnungen</span><input type="number" min={1} max={2000} required value={f.units} onChange={set('units')} /></label>
        </div>
        <div className="hint">
          {preview.map((p) => <div key={p.stiege}>Stiege {p.stiege}: Top {p.from}–{p.to}</div>)}
          <div className="muted small">Bezeichnungen kannst du danach in der Wohnungsübersicht anpassen.</div>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy || !orgId}>Gebäude anlegen</button>
      </form>
    </main>
  )
}
