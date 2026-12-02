import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { useLang } from '../../lib/lang'
import LangSelect from './LangSelect'
import Logo from '../../components/Logo'

/** Screen 9: Sprache → Einladungs-Code + Name + Zustimmung → Konto mit der Wohnung verbunden. */
export default function Activate() {
  const { lang, tr, dir } = useLang()
  const { session, loading } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [code, setCode] = useState((params.get('code') ?? '').toUpperCase().slice(0, 9))
  const [name, setName] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (loading) return <main className="page"><p className="muted">…</p></main>
  if (!session) {
    const next = `/activate${code ? `?code=${encodeURIComponent(code)}` : ''}`
    return <Navigate to={`/app/login?next=${encodeURIComponent(next)}`} replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const { data, error } = await supabase.rpc('redeem_invite', { p_code: code, p_display_name: name.trim(), p_language: lang })
    setBusy(false)
    if (error) return setError(error.message === 'too_many_attempts' ? tr('tooManyAttempts') : tr('error'))
    if (!data) return setError(tr('wrongCode'))
    navigate('/app', { replace: true })
  }

  const formatted = (v: string) => {
    const raw = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
    return raw.length > 4 ? `${raw.slice(0, 4)}-${raw.slice(4)}` : raw
  }

  return (
    <main className="page" dir={dir}>
      <Logo size={36} />
      <h1>{tr('activateTitle')}</h1>
      <LangSelect />
      <form onSubmit={onSubmit} className="stack">
        <p className="muted">{tr('activateHint')}</p>
        <label className="field"><span>{tr('inviteCode')}</span>
          <input className="code" dir="ltr" value={code} onChange={(e) => setCode(formatted(e.target.value))}
            placeholder="XXXX-XXXX" autoComplete="one-time-code" maxLength={9} />
        </label>
        <label className="field"><span>{tr('yourName')}</span>
          <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>
        <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>{tr('consent')}</span>
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit" disabled={busy || code.length < 9 || !name.trim() || !consent}>{tr('confirm')}</button>
      </form>
    </main>
  )
}
