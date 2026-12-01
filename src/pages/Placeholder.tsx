import { Link } from 'react-router-dom'
import { t } from '../i18n/strings'

export default function Placeholder({ title }: { title: string }) {
  return (
    <main className="page">
      <h1>{title}</h1>
      <p className="muted">{t('de', 'comingSoon')}</p>
      <Link to="/">← HAUVI</Link>
    </main>
  )
}
