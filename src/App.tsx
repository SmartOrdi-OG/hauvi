import { Link, Route, Routes } from 'react-router-dom'
import { t } from './i18n/strings'
import Placeholder from './pages/Placeholder'
import Logo from './components/Logo'
import Login from './pages/admin/Login'
import RequireAdmin from './pages/admin/RequireAdmin'
import Dashboard from './pages/admin/Dashboard'
import NewBuilding from './pages/admin/NewBuilding'
import BuildingUnits from './pages/admin/BuildingUnits'
import Notices from './pages/admin/Notices'
import NewNotice from './pages/admin/NewNotice'
import Contacts from './pages/admin/Contacts'
import Tickets from './pages/admin/Tickets'
import TicketDetail from './pages/admin/TicketDetail'
import NewTicket from './pages/admin/NewTicket'
import Contractors from './pages/admin/Contractors'
import { RequireResident } from './lib/resident'
import ResidentLogin from './pages/resident/Login'
import Activate from './pages/resident/Activate'
import ResidentHome from './pages/resident/Home'
import NoticeView from './pages/resident/NoticeView'
import ContactPage from './pages/resident/ContactPage'
import Emergency from './pages/resident/Emergency'
import Rights from './pages/resident/Rights'
import Report from './pages/resident/Report'
import MyReports from './pages/resident/MyReports'
import WorkDetail from './pages/resident/WorkDetail'

const admin = (el: React.ReactNode) => <RequireAdmin>{el}</RequireAdmin>
const resident = (el: React.ReactNode) => <RequireResident>{el}</RequireResident>

/** Routen = Screens aus Design v1 (Nummern in Klammern). */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Verwaltung (Web-Dashboard) */}
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={admin(<Dashboard />)} />
      <Route path="/admin/buildings/new" element={admin(<NewBuilding />)} />
      <Route path="/admin/buildings/:id" element={admin(<BuildingUnits />)} />
      <Route path="/admin/buildings/:id/notices" element={admin(<Notices />)} />
      <Route path="/admin/buildings/:id/notices/new" element={admin(<NewNotice />)} />
      <Route path="/admin/buildings/:id/contacts" element={admin(<Contacts />)} />
      <Route path="/admin/buildings/:id/tickets" element={admin(<Tickets />)} />
      <Route path="/admin/buildings/:id/tickets/new" element={admin(<NewTicket />)} />
      <Route path="/admin/buildings/:id/tickets/:tid" element={admin(<TicketDetail />)} />
      <Route path="/admin/contractors" element={admin(<Contractors />)} />
      {/* Bewohner */}
      <Route path="/app/login" element={<ResidentLogin />} />
      <Route path="/activate" element={<Activate />} />
      <Route path="/app" element={resident(<ResidentHome />)} />
      <Route path="/app/notices/:id" element={resident(<NoticeView />)} />
      <Route path="/app/contact" element={resident(<ContactPage />)} />
      <Route path="/app/emergency" element={resident(<Emergency />)} />
      <Route path="/app/rights" element={resident(<Rights />)} />
      <Route path="/app/report" element={resident(<Report />)} />
      <Route path="/app/reports" element={resident(<MyReports />)} />
      <Route path="/app/works/:id" element={resident(<WorkDetail />)} />
      <Route path="*" element={<Placeholder title="404" />} />
    </Routes>
  )
}

function Home() {
  return (
    <main className="page">
      <h1><Logo size={56} /></h1>
      <p className="muted">{t('de', 'tagline')}</p>
      <nav className="stack">
        <Link className="btn" to="/app">{t('de', 'residentArea')}</Link>
        <Link className="btn secondary" to="/admin">{t('de', 'adminArea')}</Link>
      </nav>
    </main>
  )
}
