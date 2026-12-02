import { Link, useNavigate } from 'react-router-dom'
import { useLang } from '../../lib/lang'
import { useResident } from '../../lib/resident'
import TicketForm from '../../components/TicketForm'

/** Screen 4 (Bewohner): Schaden melden. */
export default function Report() {
  const { lang, tr, dir } = useLang()
  const { residency } = useResident()
  const navigate = useNavigate()
  return (
    <main className="page" dir={dir}>
      <Link to="/app" className="link">← {tr('back')}</Link>
      <h1>{tr('reportIssue')}</h1>
      <TicketForm lang={lang} buildingId={residency.building.id}
        units={[{ id: residency.unit.id, label: `Top ${residency.unit.top}` }]}
        onDone={(id, photoError) => navigate(`/app/works/${id}?sent=1${photoError ? '&photo=0' : ''}`, { replace: true })} />
    </main>
  )
}
