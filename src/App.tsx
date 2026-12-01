import { Link, Route, Routes } from 'react-router-dom'
import { t } from './i18n/strings'
import Placeholder from './pages/Placeholder'
import Activate from './pages/resident/Activate'
import Login from './pages/admin/Login'
import RequireAdmin from './pages/admin/RequireAdmin'
import Dashboard from './pages/admin/Dashboard'
import NewBuilding from './pages/admin/NewBuilding'
import BuildingUnits from './pages/admin/BuildingUnits'

/** Routen = Screens aus Design v1 (Nummern in Klammern). */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Verwaltung (Web-Dashboard) – Phase 1 */}
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<RequireAdmin><Dashboard /></RequireAdmin>} />
      <Route path="/admin/buildings/new" element={<RequireAdmin><NewBuilding /></RequireAdmin>} />
      <Route path="/admin/buildings/:id" element={<RequireAdmin><BuildingUnits /></RequireAdmin>} />
      <Route path="/admin/tickets" element={<Placeholder title="Meldungen (5)" />} />
      <Route path="/admin/tickets/:id" element={<Placeholder title="Meldung-Detail (6)" />} />
      <Route path="/admin/notices/new" element={<Placeholder title="Neuer Aushang (7)" />} />
      {/* Bewohner – Phase 2 */}
      <Route path="/activate" element={<Activate />} />
      <Route path="/app" element={<Placeholder title="Start (3)" />} />
      <Route path="/app/report" element={<Placeholder title="Neue Meldung (4)" />} />
      <Route path="/app/works/:id" element={<Placeholder title="Arbeit-Detail (10)" />} />
      <Route path="/app/notices/:id" element={<Placeholder title="Aushang (11)" />} />
      <Route path="/app/contact" element={<Placeholder title="Kontakt (12)" />} />
      <Route path="*" element={<Placeholder title="404" />} />
    </Routes>
  )
}

function Home() {
  return (
    <main className="page">
      <h1>{t('de', 'appName')}</h1>
      <p className="muted">{t('de', 'tagline')}</p>
      <nav className="stack">
        <Link className="btn" to="/admin">{t('de', 'adminArea')}</Link>
        <Link className="btn secondary" to="/activate">{t('de', 'activateTitle')}</Link>
      </nav>
    </main>
  )
}
