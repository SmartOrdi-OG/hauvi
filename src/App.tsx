import { Link, Route, Routes } from 'react-router-dom'
import { t } from './i18n/strings'
import Placeholder from './pages/Placeholder'
import Activate from './pages/resident/Activate'

/**
 * Routen = Screens aus Design v1 (Nummern in Klammern).
 * Phase 0 legt nur das Gerüst an; die Screens werden in Phase 1–3 gebaut.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Verwaltung (Web-Dashboard) */}
      <Route path="/admin/buildings/new" element={<Placeholder title="Neues Gebäude (1)" />} />
      <Route path="/admin/units" element={<Placeholder title="Wohnungen + Einladungen (2, 8)" />} />
      <Route path="/admin/tickets" element={<Placeholder title="Meldungen (5)" />} />
      <Route path="/admin/tickets/:id" element={<Placeholder title="Meldung-Detail (6)" />} />
      <Route path="/admin/notices/new" element={<Placeholder title="Neuer Aushang (7)" />} />
      {/* Bewohner */}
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
        <Link className="btn" to="/admin/units">{t('de', 'adminArea')}</Link>
        <Link className="btn secondary" to="/activate">{t('de', 'activateTitle')}</Link>
      </nav>
    </main>
  )
}
