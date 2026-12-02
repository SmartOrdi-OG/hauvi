import { Link } from 'react-router-dom'
import { useLang } from '../../lib/lang'
import { RIGHTS } from '../../content/rights'

/** „Wer zahlt was?“ – statische Infos in der Sprache des Bewohners. */
export default function Rights() {
  const { lang, tr, dir } = useLang()
  const r = RIGHTS[lang]
  return (
    <main className="page" dir={dir}>
      <Link to="/app" className="link">← {tr('back')}</Link>
      <h1>{r.title}</h1>
      <p className="muted">{r.intro}</p>
      <ul className="list">
        {r.items.map((i) => (
          <li key={i.title} className="item">
            <strong>{i.title}</strong>
            <span className="who">→ {i.who}</span>
            <span>{i.text}</span>
          </li>
        ))}
      </ul>
      <p className="hint">{r.help}</p>
      <p className="muted small">{r.disclaimer}</p>
    </main>
  )
}
