import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'

type Org = { id: string; name: string }
type Building = { id: string; name: string; street: string; zip: string; city: string; stiegen: number }

/** Übersicht der Verwaltung: Organisation + Gebäude. Erstes Login → Organisation anlegen. */
export default function Dashboard() {
  const [org, setOrg] = useState<Org | null | undefined>(undefined)
  const [buildings, setBuildings] = useState<Building[]>([])
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  async function load() {
    if (!supabase) return
    const { data, error } = await supabase.from('organizations').select('id, name').limit(1)
    if (error) return setError(friendlyError(error))
    const first = data?.[0] ?? null
    setOrg(first)
    if (first) {
      const b = await supabase.from('buildings').select('id, name, street, zip, city, stiegen').eq('org_id', first.id).order('created_at')
      if (b.error) setError(friendlyError(b.error)); else setBuildings(b.data ?? [])
    }
  }
  useEffect(() => { load() }, [])

  async function createOrg(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    const { error } = await supabase.rpc('create_organization', { p_name: name })
    if (error) setError(friendlyError(error)); else load()
  }

  async function logout() { await supabase?.auth.signOut() }

  if (org === undefined) return <main className="page"><p className="muted">…</p></main>

  if (org === null) {
    return (
      <main className="page">
        <h1>Willkommen bei HAUVI</h1>
        <p className="muted">Lege zuerst deine Hausverwaltung bzw. deinen Hausmeister-Betrieb an.</p>
        <form className="stack" onSubmit={createOrg}>
          <label className="field"><span>Name der Verwaltung</span>
            <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} placeholder="z. B. Hausverwaltung Muster GmbH" />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn">Anlegen</button>
        </form>
      </main>
    )
  }

  return (
    <main className="page wide">
      <header className="row between">
        <div><h1>{org.name}</h1><p className="muted">Gebäude</p></div>
        <span className="row"><Link className="link" to="/admin/contractors">Handwerker</Link><button className="link" onClick={logout}>Abmelden</button></span>
      </header>
      {error && <p className="error">{error}</p>}
      <div className="cards">
        {buildings.map((b) => (
          <Link key={b.id} className="card" to={`/admin/buildings/${b.id}`}>
            <strong>{b.name}</strong>
            <span className="muted">{b.street}, {b.zip} {b.city}</span>
            <span className="muted small">{b.stiegen} {b.stiegen === 1 ? 'Stiege' : 'Stiegen'}</span>
          </Link>
        ))}
        <Link className="card add" to={`/admin/buildings/new?org=${org.id}`}>+ Neues Gebäude</Link>
      </div>
    </main>
  )
}
