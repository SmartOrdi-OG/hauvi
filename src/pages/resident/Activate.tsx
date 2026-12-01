import { useState, type FormEvent } from 'react'
import { LANGUAGES, isRtl, type LangCode } from '../../i18n/languages'
import { t } from '../../i18n/strings'

/** Screen 9: Sprache wählen → einmaligen Code eingeben → Konto wird aktiviert (Logik folgt in Phase 2). */
export default function Activate() {
  const [lang, setLang] = useState<LangCode>('de')
  const [code, setCode] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    // Phase 2: supabase.rpc('redeem_invite', { p_code: code })
  }

  return (
    <main className="page" dir={isRtl(lang) ? 'rtl' : 'ltr'}>
      <h1>{t(lang, 'activateTitle')}</h1>
      <label className="field">
        <span>Sprache / Language</span>
        <select value={lang} onChange={(e) => setLang(e.target.value as LangCode)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.name}</option>
          ))}
        </select>
      </label>
      <form onSubmit={onSubmit} className="stack">
        <p className="muted">{t(lang, 'activateHint')}</p>
        <input
          className="code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="XXXX-XXXX"
          autoComplete="one-time-code"
          maxLength={9}
        />
        <button className="btn" type="submit" disabled={code.length < 9}>OK</button>
      </form>
    </main>
  )
}
