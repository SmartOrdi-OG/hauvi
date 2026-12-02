import { NavLink } from 'react-router-dom'

/** Unter-Navigation eines Gebäudes in der Verwaltung. */
export default function BuildingNav({ id }: { id: string }) {
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'tab active' : 'tab')
  return (
    <nav className="tabs">
      <NavLink end to={`/admin/buildings/${id}`} className={cls}>Wohnungen</NavLink>
      <NavLink to={`/admin/buildings/${id}/tickets`} className={cls}>Meldungen</NavLink>
      <NavLink to={`/admin/buildings/${id}/notices`} className={cls}>Aushänge</NavLink>
      <NavLink to={`/admin/buildings/${id}/contacts`} className={cls}>Kontakte</NavLink>
    </nav>
  )
}
