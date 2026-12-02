import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'
import { NOTICE_TYPE_DE, type NoticeType } from '../../lib/types'

/** datetime-local (lokale Zeit des Browsers) → ISO-String */
const toIso = (v: string) => (v ? new Date(v).toISOString() : null)

/** Screen 7: Neuer Aushang – Art, Titel, Text, Termin, Empfänger (Haus/Stiegen), geplante Veröffentlichung. */
export default function NewNotice() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [stiegenCount, setStiegenCount] = useState(1)
  const [type, setType] = useState<NoticeType>('info')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [eventAt, setEventAt] = useState('')
  const [whole, setWhole] = useState(true)
  const [stiegen, setStiegen] = useState<number[]>([])
  const [planned, setPlanned] = useState(false)
  const [publishAt, setPublishAt] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase || !id) return
    supabase.from('buildings').select('stiegen').eq('id', id).single().then(({ data }) => data && setStiegenCount(data.stiegen))
  }, [id])

  const toggle = (s: number) => setStiegen((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s].sort((a, b) => a - b)))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!supabase || !id) return
    if (!whole && stiegen.length === 0) return setError('Bitte mindestens eine Stiege wählen.')
    if (planned && (!publishAt || new Date(publishAt).getTime() <= Date.now())) return setError('Der Veröffentlichungszeitpunkt muss in der Zukunft liegen.')
    setBusy(true); setError('')
    const { error } = await supabase.from('notices').insert({
      building_id: id, type, title: title.trim(), body: body.trim(), event_at: toIso(eventAt),
      stiegen: whole || stiegenCount === 1 ? null : stiegen,
      ...(planned ? { publish_at: toIso(publishAt) } : {}),
    })
    setBusy(false)
    if (error) setError(friendlyError(error)); else navigate(`/admin/buildings/${id}/notices`)
  }

  return (
    <main className="page">
      <Link to={`/admin/buildings/${id}/notices`} className="link">← Aushänge</Link>
      <h1>Neuer Aushang</h1>
      <form className="stack" onSubmit={onSubmit}>
        <label className="field"><span>Art</span>
          <select value={type} onChange={(e) => setType(e.target.value as NoticeType)}>
            {(Object.keys(NOTICE_TYPE_DE) as NoticeType[]).map((k) => <option key={k} value={k}>{NOTICE_TYPE_DE[k]}</option>)}
          </select>
        </label>
        <label className="field"><span>Titel</span>
          <input required minLength={2} maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Wasser abgedreht" />
        </label>
        <label className="field"><span>Text</span>
          <textarea required maxLength={5000} rows={6} value={body} onChange={(e) => setBody(e.target.value)}
            placeholder="Kurz und klar – wird später automatisch übersetzt." />
        </label>
        <label className="field"><span>Termin (optional)</span>
          <input type="datetime-local" value={eventAt} onChange={(e) => setEventAt(e.target.value)} />
        </label>

        {stiegenCount > 1 && (
          <fieldset className="field">
            <legend>Empfänger</legend>
            <label className="check"><input type="radio" checked={whole} onChange={() => setWhole(true)} /> Ganzes Haus</label>
            <label className="check"><input type="radio" checked={!whole} onChange={() => setWhole(false)} /> Nur bestimmte Stiegen</label>
            {!whole && (
              <div className="tabs">
                {Array.from({ length: stiegenCount }, (_, i) => i + 1).map((s) => (
                  <button type="button" key={s} className={stiegen.includes(s) ? 'tab active' : 'tab'} onClick={() => toggle(s)}>Stiege {s}</button>
                ))}
              </div>
            )}
          </fieldset>
        )}

        <fieldset className="field">
          <legend>Veröffentlichung</legend>
          <label className="check"><input type="radio" checked={!planned} onChange={() => setPlanned(false)} /> Sofort</label>
          <label className="check"><input type="radio" checked={planned} onChange={() => setPlanned(true)} /> Geplant</label>
          {planned && <input type="datetime-local" value={publishAt} onChange={(e) => setPublishAt(e.target.value)} />}
        </fieldset>

        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>{planned ? 'Planen' : 'Veröffentlichen'}</button>
      </form>
    </main>
  )
}
