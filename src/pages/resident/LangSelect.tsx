import { LANGUAGES, type LangCode } from '../../i18n/languages'
import { useLang } from '../../lib/lang'

export default function LangSelect({ onChange }: { onChange?: (l: LangCode) => void }) {
  const { lang, setLang, tr } = useLang()
  return (
    <label className="field">
      <span>{tr('language')} / Sprache</span>
      <select value={lang} onChange={(e) => { const l = e.target.value as LangCode; setLang(l); onChange?.(l) }}>
        {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
      </select>
    </label>
  )
}
