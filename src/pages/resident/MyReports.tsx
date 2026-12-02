import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useLang } from '../../lib/lang'
import { useResident } from '../../lib/resident'
import { CATEGORY_KEY, STATUS_KEY, formatDateTime, type Ticket, type Work } from '../../lib/types'
import type { StringKey } from '../../i18n/strings'
import type { LangCode } from '../../i18n/languages'

export function WorkItem({ w, lang, tr }: { w: Work; lang: LangCode; tr: (k: StringKey) => string }) {
  return (
    <li>
      <Link to={`/app/works/${w.id}`} className={`item status-${w.status}`}>
        <span className="row between">
          <strong>{tr(CATEGORY_KEY[w.category])}{w.location ? ` · ${w.location}` : ''}</strong>
          <span className={`badge st-${w.status}`}>{tr(STATUS_KEY[w.status])}</span>
        </span>
        <span className="muted small">
          {w.scheduled_at ? `${tr('scheduled')}: ${formatDateTime(w.scheduled_at, lang)}` : formatDateTime(w.created_at, lang)}
        </span>
      </Link>
    </li>
  )
}

/** Hook: Arbeiten im Haus (öffentliche Meldungen, ohne Melder/Wohnung). */
export function useWorks(buildingId: string) {
  const [works, setWorks] = useState<Work[] | null>(null)
  useEffect(() => {
    if (!supabase) return
    supabase.rpc('building_works', { p_building: buildingId }).then(({ data }) => setWorks((data ?? []) as Work[]))
  }, [buildingId])
  return works
}

/** Meine Meldungen (eigene + Wohnung) und Arbeiten im Haus. */
export default function MyReports() {
  const { lang, tr, dir } = useLang()
  const { residency } = useResident()
  const [mine, setMine] = useState<Ticket[] | null>(null)
  const works = useWorks(residency.building.id)

  useEffect(() => {
    if (!supabase) return
    supabase.from('tickets').select('*').eq('building_id', residency.building.id).order('created_at', { ascending: false })
      .then(({ data }) => setMine((data ?? []) as Ticket[]))
  }, [residency.building.id])

  return (
    <main className="page" dir={dir}>
      <Link to="/app" className="link">← {tr('back')}</Link>
      <h1>{tr('myReports')}</h1>
      <Link to="/app/report" className="btn">+ {tr('reportIssue')}</Link>
      {mine?.length === 0 && <p className="muted">{tr('noReports')}</p>}
      <ul className="list">{mine?.map((w) => <WorkItem key={w.id} w={w} lang={lang} tr={tr} />)}</ul>
      <h2>{tr('works')}</h2>
      {works?.length === 0 && <p className="muted">{tr('noWorks')}</p>}
      <ul className="list">{works?.map((w) => <WorkItem key={w.id} w={w} lang={lang} tr={tr} />)}</ul>
    </main>
  )
}
