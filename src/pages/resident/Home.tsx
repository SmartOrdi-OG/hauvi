import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useLang } from '../../lib/lang'
import { useResident } from '../../lib/resident'
import { NOTICE_TYPE_KEY, formatDateTime, type Notice } from '../../lib/types'
import LangSelect from './LangSelect'
import PhoneEdit from '../../components/PhoneEdit'
import { WorkItem, useWorks } from './MyReports'

type Row = Notice & { notice_reads: { resident_id: string }[] }

/** Screen 3: Start für Bewohner – Notfall, Aushänge (Neu-Markierung), Kontakt, „Wer zahlt was?“. */
export default function ResidentHome() {
  const { lang, tr, dir } = useLang()
  const { residency } = useResident()
  const [notices, setNotices] = useState<Row[] | null>(null)
  const [error, setError] = useState('')
  const works = useWorks(residency.building.id)

  useEffect(() => {
    if (!supabase) return
    supabase.from('notices')
      .select('id, building_id, type, title, body, event_at, publish_at, stiegen, created_at, notice_reads(resident_id)')
      .eq('building_id', residency.building.id).order('publish_at', { ascending: false }).limit(50)
      .then(({ data, error }) => { if (error) setError(tr('error')); else setNotices((data ?? []) as Row[]) })
  }, [residency.building.id, tr])

  async function changeLang(l: string) {
    await supabase?.rpc('update_my_profile', { p_display_name: residency.display_name, p_language: l })
  }

  return (
    <main className="page" dir={dir}>
      <header className="row between">
        <div>
          <h1>{residency.building.name}</h1>
          <p className="muted">Stiege {residency.unit.stiege} · Top {residency.unit.top}</p>
        </div>
        <button className="link" onClick={() => supabase?.auth.signOut()}>{tr('logout')}</button>
      </header>

      <Link to="/app/emergency" className="btn danger">⚠ {tr('emergency')}</Link>
      <Link to="/app/report" className="btn report">+ {tr('reportIssue')}</Link>
      <nav className="quick">
        <Link to="/app/reports" className="btn secondary">{tr('myReports')}</Link>
        <Link to="/app/contact" className="btn secondary">{tr('contact')}</Link>
        <Link to="/app/rights" className="btn secondary">{tr('rights')}</Link>
      </nav>

      {works && works.length > 0 && (
        <>
          <h2>{tr('works')}</h2>
          <ul className="list">{works.slice(0, 3).map((w) => <WorkItem key={w.id} w={w} lang={lang} tr={tr} />)}</ul>
        </>
      )}

      <h2>{tr('notices')}</h2>
      {lang !== 'de' && <p className="muted small">{tr('germanOnly')}</p>}
      {error && <p className="error">{error}</p>}
      {notices && notices.length === 0 && <p className="muted">{tr('noNotices')}</p>}
      <ul className="list">
        {notices?.map((n) => {
          const isNew = !n.notice_reads.some((r) => r.resident_id === residency.id)
          return (
            <li key={n.id}>
              <Link to={`/app/notices/${n.id}`} className={`item type-${n.type}`}>
                <span className="row between">
                  <span className="badge">{tr(NOTICE_TYPE_KEY[n.type])}</span>
                  {isNew && <span className="badge new">{tr('newBadge')}</span>}
                </span>
                <strong dir="ltr" className="de">{n.title}</strong>
                <span className="muted small">{formatDateTime(n.event_at ?? n.publish_at, lang)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      <LangSelect onChange={changeLang} />
      <PhoneEdit residentId={residency.id} />
    </main>
  )
}
