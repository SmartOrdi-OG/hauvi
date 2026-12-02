import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useLang } from '../../lib/lang'
import { useResident } from '../../lib/resident'
import { buildIcs, downloadIcs } from '../../lib/ics'
import { NOTICE_TYPE_KEY, formatDateTime, type Notice } from '../../lib/types'

/** Screen 11: Aushang lesen, „Gelesen“, „In den Kalender“. Übersetzung folgt später (vorerst nur Deutsch). */
export default function NoticeView() {
  const { id } = useParams()
  const { lang, tr, dir } = useLang()
  const { residency } = useResident()
  const [notice, setNotice] = useState<Notice | null | undefined>(undefined)
  const [read, setRead] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase || !id) return
    supabase.from('notices').select('id, building_id, type, title, body, event_at, publish_at, stiegen, created_at, notice_reads(resident_id)')
      .eq('id', id).maybeSingle()
      .then(({ data, error }) => {
        if (error) return setError(tr('error'))
        const row = data as (Notice & { notice_reads: { resident_id: string }[] }) | null
        setNotice(row)
        setRead(!!row?.notice_reads.some((r) => r.resident_id === residency.id))
      })
  }, [id, residency.id, tr])

  async function markRead() {
    if (!supabase || !notice) return
    const { error } = await supabase.from('notice_reads')
      .upsert({ notice_id: notice.id, resident_id: residency.id }, { onConflict: 'notice_id,resident_id', ignoreDuplicates: true })
    if (error) setError(tr('error')); else setRead(true)
  }

  function toCalendar() {
    if (!notice?.event_at) return
    const b = residency.building
    downloadIcs('hauvi-aushang.ics', buildIcs({ uid: notice.id, title: notice.title, description: notice.body,
      start: new Date(notice.event_at), location: `${b.street}, ${b.zip} ${b.city}` }))
  }

  if (notice === undefined) return <main className="page"><p className="muted">…</p></main>
  return (
    <main className="page" dir={dir}>
      <Link to="/app" className="link">← {tr('back')}</Link>
      {!notice ? <p className="error">{error || tr('error')}</p> : (
        <article className="stack">
          <span className="badge">{tr(NOTICE_TYPE_KEY[notice.type])}</span>
          <h1 dir="ltr" className="de">{notice.title}</h1>
          {notice.event_at && <p><strong>{tr('when')}:</strong> {formatDateTime(notice.event_at, lang)}</p>}
          {lang !== 'de' && <p className="muted small">{tr('germanOnly')}</p>}
          <p dir="ltr" className="de body">{notice.body}</p>
          {error && <p className="error">{error}</p>}
          <button className="btn" onClick={markRead} disabled={read}>{read ? tr('isRead') : tr('markRead')}</button>
          {notice.event_at && <button className="btn secondary" onClick={toCalendar}>{tr('addToCalendar')}</button>}
        </article>
      )}
    </main>
  )
}
