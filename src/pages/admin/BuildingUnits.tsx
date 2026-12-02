import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'
import InviteDialog from './InviteDialog'
import BuildingNav from './BuildingNav'
import ResidentsDialog, { type ResidentInfo } from './ResidentsDialog'

type Invite = { id: string; method: string; email: string | null; expires_at: string; used_at: string | null }
type Unit = { id: string; stiege: number; top: string; residents: { count: number }[]; invites: Invite[] }
type Building = { id: string; name: string; street: string; zip: string; city: string; stiegen: number }

const isOpen = (i: Invite) => !i.used_at && new Date(i.expires_at).getTime() > Date.now()

/** Screen 2 (+8): Wohnungen eines Gebäudes, Status pro Top, Bewohner-Kontakte, Einladungen. */
export default function BuildingUnits() {
  const { id } = useParams()
  const [building, setBuilding] = useState<Building | null>(null)
  const [units, setUnits] = useState<Unit[]>([])
  const [stiege, setStiege] = useState(1)
  const [inviteFor, setInviteFor] = useState<Unit | null>(null)
  const [people, setPeople] = useState<ResidentInfo[]>([])
  const [showFor, setShowFor] = useState<Unit | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !id) return
    const b = await supabase.from('buildings').select('id, name, street, zip, city, stiegen').eq('id', id).single()
    if (b.error) return setError(friendlyError(b.error))
    setBuilding(b.data)
    const u = await supabase.from('units')
      .select('id, stiege, top, residents(count), invites(id, method, email, expires_at, used_at)')
      .eq('building_id', id)
    // Natürliche Sortierung (Top 2 vor Top 10); created_at ist bei Wohnungen aus einem Insert identisch.
    const r = await supabase.rpc('building_residents', { p_building: id })
    if (r.error) setError(friendlyError(r.error)); else setPeople((r.data ?? []) as ResidentInfo[])
    if (u.error) setError(friendlyError(u.error))
    else setUnits(((u.data ?? []) as Unit[]).sort((a, b) => a.stiege - b.stiege || a.top.localeCompare(b.top, 'de', { numeric: true })))
  }, [id])
  useEffect(() => { load() }, [load])

  const stats = useMemo(() => {
    const confirmed = units.filter((u) => (u.residents[0]?.count ?? 0) > 0).length
    const pending = units.filter((u) => (u.residents[0]?.count ?? 0) === 0 && u.invites.some(isOpen)).length
    return { total: units.length, confirmed, pending }
  }, [units])

  async function rename(unit: Unit, top: string) {
    setEditing(null)
    if (!supabase || !top.trim() || top === unit.top) return
    const { error } = await supabase.from('units').update({ top: top.trim() }).eq('id', unit.id)
    if (error) setError(friendlyError(error)); else load()
  }

  if (!building) return <main className="page">{error ? <p className="error">{error}</p> : <p className="muted">…</p>}</main>
  const shown = units.filter((u) => u.stiege === stiege)

  return (
    <main className="page wide">
      <Link to="/admin" className="link">← Gebäude</Link>
      <h1>{building.name}</h1>
      <p className="muted">{building.street}, {building.zip} {building.city}</p>
      <BuildingNav id={building.id} />
      <p className="summary">{stats.total} Wohnungen · {stats.confirmed} bestätigt · {stats.pending} Einladung offen</p>
      {error && <p className="error">{error}</p>}

      {building.stiegen > 1 && (
        <div className="tabs">
          {Array.from({ length: building.stiegen }, (_, i) => i + 1).map((s) => (
            <button key={s} className={s === stiege ? 'tab active' : 'tab'} onClick={() => setStiege(s)}>Stiege {s}</button>
          ))}
        </div>
      )}

      <ul className="units">
        {shown.map((u) => {
          const residents = u.residents[0]?.count ?? 0
          const open = u.invites.find(isOpen)
          return (
            <li key={u.id} className="unit">
              {editing === u.id ? (
                <input autoFocus defaultValue={u.top} onBlur={(e) => rename(u, e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} aria-label="Bezeichnung" />
              ) : (
                <button className="unit-name" onClick={() => setEditing(u.id)} title="Bezeichnung ändern">Top {u.top}</button>
              )}
              {residents ? (
                <button className="badge ok" style={{ border: 0, cursor: 'pointer', font: 'inherit', fontSize: 13 }} onClick={() => setShowFor(u)} title="Bewohner anzeigen">
                  {people.filter((p) => p.unit_id === u.id).map((p) => p.display_name).join(', ') || `${residents} Bewohner`}
                </button>
              ) : (
                <span className={open ? 'badge wait' : 'badge'}>
                  {open ? (open.method === 'email' ? 'Eingeladen (E-Mail)' : 'QR offen') : 'Leer'}
                </span>
              )}
              <button className="btn small" onClick={() => setInviteFor(u)}>Einladen</button>
            </li>
          )
        })}
      </ul>

      {showFor && (
        <ResidentsDialog unitLabel={`Stiege ${showFor.stiege} · Top ${showFor.top}`}
          residents={people.filter((p) => p.unit_id === showFor.id)}
          onClose={(changed) => { setShowFor(null); if (changed) load() }} />
      )}

      {inviteFor && (
        <InviteDialog unitId={inviteFor.id} unitLabel={`Stiege ${inviteFor.stiege} · Top ${inviteFor.top}`}
          onClose={(changed) => { setInviteFor(null); if (changed) load() }} />
      )}
    </main>
  )
}
