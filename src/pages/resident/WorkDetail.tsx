import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useLang } from '../../lib/lang'
import { useResident } from '../../lib/resident'
import { CATEGORY_KEY, STATUS_KEY, formatDateTime, type Ticket, type TicketUpdate, type Work } from '../../lib/types'
import Timeline from '../../components/Timeline'
import Photos from '../../components/Photos'

type Full = Ticket & { ticket_updates: TicketUpdate[]; ticket_photos: { storage_path: string }[] }

/** Screen 10: Arbeit-Detail. Eigene Meldung → mit Verlauf und Fotos; Arbeit im Haus → nur das Nötigste. */
export default function WorkDetail() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { lang, tr, dir } = useLang()
  const { residency } = useResident()
  const [full, setFull] = useState<Full | null>(null)
  const [work, setWork] = useState<Work | null | undefined>(undefined)

  useEffect(() => {
    if (!supabase || !id) return
    supabase.from('tickets').select('*, ticket_updates(id, status, note, created_at), ticket_photos(storage_path)').eq('id', id).maybeSingle()
      .then(async ({ data }) => {
        if (data) { setFull(data as Full); setWork(data as Work); return }
        const { data: list } = await supabase!.rpc('building_works', { p_building: residency.building.id })
        setWork(((list ?? []) as Work[]).find((w) => w.id === id) ?? null)
      })
  }, [id, residency.building.id])

  if (work === undefined) return <main className="page"><p className="muted">…</p></main>
  return (
    <main className="page" dir={dir}>
      <Link to="/app/reports" className="link">← {tr('myReports')}</Link>
      {params.get('sent') && <p className="hint ok">{tr('reportSent')}</p>}
      {params.get('photo') === '0' && <p className="error">{tr('photoFailed')}</p>}
      {!work ? <p className="error">{tr('error')}</p> : (
        <article className="stack">
          <span className={`badge st-${work.status}`}>{tr(STATUS_KEY[work.status])}</span>
          <h1>{tr(CATEGORY_KEY[work.category])}{work.location ? ` · ${work.location}` : ''}</h1>
          <p className="body">{work.description}</p>
          {work.scheduled_at && <p><strong>{tr('scheduled')}:</strong> {formatDateTime(work.scheduled_at, lang)}</p>}
          {work.expected_done_at && <p><strong>{tr('expectedDone')}:</strong> {formatDateTime(work.expected_done_at, lang)}</p>}
          {full && <Photos paths={full.ticket_photos.map((p) => p.storage_path)} />}
          {full && (
            <>
              <h2>{tr('history')}</h2>
              <Timeline lang={lang} updates={[...full.ticket_updates].sort((a, b) => b.created_at.localeCompare(a.created_at))} />
            </>
          )}
        </article>
      )}
    </main>
  )
}
