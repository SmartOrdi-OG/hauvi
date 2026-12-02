import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'
import { NOTICE_TYPE_DE, formatDateTime, type Notice } from '../../lib/types'
import BuildingNav from './BuildingNav'

type Stat = { notice_id: string; reads: number; recipients: number }

/** Aushänge eines Gebäudes mit Lesequote (Screen 11, Sicht der Verwaltung). */
export default function Notices() {
  const { id } = useParams()
  const [notices, setNotices] = useState<Notice[]>([])
  const [stats, setStats] = useState<Record<string, Stat>>({})
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !id) return
    const [b, n, s] = await Promise.all([
      supabase.from('buildings').select('name').eq('id', id).single(),
      supabase.from('notices').select('id, building_id, type, title, body, event_at, publish_at, stiegen, created_at').eq('building_id', id).order('publish_at', { ascending: false }),
      supabase.rpc('notice_stats', { p_building: id }),
    ])
    const err = b.error ?? n.error ?? s.error
    if (err) return setError(friendlyError(err))
    setName(b.data?.name ?? "")
    setNotices((n.data ?? []) as Notice[])
    setStats(Object.fromEntries(((s.data ?? []) as Stat[]).map((x) => [x.notice_id, x])))
  }, [id])
  useEffect(() => { load() }, [load])

  async function remove(n: Notice) {
    if (!supabase || !window.confirm(`Aushang „${n.title}“ löschen? Das kann nicht rückgängig gemacht werden.`)) return
    const { error } = await supabase.from('notices').delete().eq('id', n.id)
    if (error) setError(friendlyError(error)); else load()
  }

  if (!id) return null
  return (
    <main className="page wide">
      <Link to="/admin" className="link">← Gebäude</Link>
      <h1>{name || '…'}</h1>
      <BuildingNav id={id} />
      <div className="row between">
        <h2>Aushänge</h2>
        <Link className="btn small" to={`/admin/buildings/${id}/notices/new`}>+ Neuer Aushang</Link>
      </div>
      {error && <p className="error">{error}</p>}
      {notices.length === 0 && !error && <p className="muted">Noch keine Aushänge.</p>}
      <ul className="units">
        {notices.map((n) => {
          const s = stats[n.id]
          const planned = new Date(n.publish_at).getTime() > Date.now()
          return (
            <li key={n.id} className="unit">
              <span className="grow1">
                <strong>{n.title}</strong><br />
                <span className="muted small">
                  {NOTICE_TYPE_DE[n.type]} · {n.stiegen ? `Stiege ${n.stiegen.join(', ')}` : 'ganzes Haus'} · {planned ? `geplant für ${formatDateTime(n.publish_at, 'de')}` : `seit ${formatDateTime(n.publish_at, 'de')}`}
                </span>
              </span>
              <span className={planned ? 'badge wait' : 'badge ok'} title="gelesen / Empfänger">
                {planned ? 'Geplant' : s ? `${s.reads} / ${s.recipients} gelesen` : '–'}
              </span>
              <button className="link" onClick={() => remove(n)}>Löschen</button>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
