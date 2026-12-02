import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import TicketForm from '../../components/TicketForm'

/** Screen 4 (Hausmeister/Verwaltung): Meldung anlegen, optional gleich für alle sichtbar. */
export default function NewTicket() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [units, setUnits] = useState<{ id: string; label: string }[] | null>(null)
  useEffect(() => {
    if (!supabase || !id) return
    supabase.from('units').select('id, stiege, top').eq('building_id', id).then(({ data }) => setUnits(
      (data ?? []).sort((a, b) => a.stiege - b.stiege || a.top.localeCompare(b.top, 'de', { numeric: true }))
        .map((u) => ({ id: u.id, label: `Stiege ${u.stiege} · Top ${u.top}` }))))
  }, [id])
  if (!id || !units) return <main className="page"><p className="muted">…</p></main>
  return (
    <main className="page">
      <Link to={`/admin/buildings/${id}/tickets`} className="link">← Meldungen</Link>
      <h1>Neue Meldung</h1>
      <TicketForm lang="de" staff buildingId={id} units={units}
        onDone={(tid) => navigate(`/admin/buildings/${id}/tickets/${tid}`, { replace: true })} />
    </main>
  )
}
