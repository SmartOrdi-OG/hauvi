import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useLang } from '../../lib/lang'
import { useResident } from '../../lib/resident'
import type { Contact } from '../../lib/types'

export function useContacts(buildingId: string) {
  const [contacts, setContacts] = useState<Contact[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!supabase) return
    supabase.rpc('building_contacts', { p_building: buildingId })
      .then(({ data, error }) => { if (error) setFailed(true); else setContacts((data ?? []) as Contact[]) })
  }, [buildingId])
  return { contacts, failed }
}

export function ContactCard({ c }: { c: Contact }) {
  const { tr } = useLang()
  return (
    <li className="item">
      <span className="badge">{tr(c.kind)}</span>
      <strong>{c.name}</strong>
      {c.hours && <span className="muted small">{tr('hours')}: {c.hours}</span>}
      <span className="row">
        {c.phone ? <a className="btn small" href={`tel:${c.phone.replace(/\s/g, '')}`} dir="ltr">{tr('call')} {c.phone}</a>
          : c.kind === 'hausmeister' && <span className="muted small">{tr('phoneHidden')}</span>}
        {c.email && <a className="btn small secondary" href={`mailto:${c.email}`}>{tr('writeEmail')}</a>}
      </span>
    </li>
  )
}

/** Screen 12: Kontakt – Hausmeister (Telefon nur mit Freigabe), Verwaltung, Notdienst. */
export default function ContactPage() {
  const { tr, dir } = useLang()
  const { residency } = useResident()
  const { contacts, failed } = useContacts(residency.building.id)
  return (
    <main className="page" dir={dir}>
      <Link to="/app" className="link">← {tr('back')}</Link>
      <h1>{tr('contact')}</h1>
      {failed && <p className="error">{tr('error')}</p>}
      {contacts?.length === 0 && <p className="muted">{tr('noContacts')}</p>}
      <ul className="list">{contacts?.map((c) => <ContactCard key={c.id} c={c} />)}</ul>
    </main>
  )
}
