import { Link } from 'react-router-dom'
import { useLang } from '../../lib/lang'
import { useResident } from '../../lib/resident'
import type { StringKey } from '../../i18n/strings'
import { ContactCard, useContacts } from './ContactPage'

/** Notrufnummern Österreich (Stand 12/2026). */
const NUMBERS: { key: StringKey; nr: string }[] = [
  { key: 'fire', nr: '122' }, { key: 'police', nr: '133' }, { key: 'ambulance', nr: '144' },
  { key: 'gas', nr: '128' }, { key: 'euro', nr: '112' },
]

/** Notfall: erst Lebensgefahr (öffentliche Notrufe), dann der Notdienst des Hauses – direkt anrufen, kein Ticket. */
export default function Emergency() {
  const { tr, dir } = useLang()
  const { residency } = useResident()
  const { contacts } = useContacts(residency.building.id)
  const house = contacts?.filter((c) => c.kind === 'notdienst') ?? []
  return (
    <main className="page" dir={dir}>
      <Link to="/app" className="link">← {tr('back')}</Link>
      <h1>{tr('emergency')}</h1>
      <p className="hint"><strong>{tr('emergencyIntro')}</strong></p>
      <div className="numbers">
        {NUMBERS.map((n) => (
          <a key={n.nr} className="num" href={`tel:${n.nr}`}><b dir="ltr">{n.nr}</b><span>{tr(n.key)}</span></a>
        ))}
      </div>
      <h2>{tr('houseEmergency')}</h2>
      {contacts && house.length === 0 && <p className="muted">{tr('noHouseEmergency')}</p>}
      <ul className="list">{house.map((c) => <ContactCard key={c.id} c={c} />)}</ul>
    </main>
  )
}
