import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { useLang } from '../../lib/lang'
import LangSelect from './LangSelect'
import Logo from '../../components/Logo'
import QrScanner from '../../components/QrScanner'
import { extractInviteCode, formatInviteCode } from '../../lib/invite'
import { normalizePhone } from '../../lib/phone'

/** Screen 9: Sprache → Einladungs-Code (eintippen oder QR scannen) + Name + Telefon (freiwillig) + Zustimmung → Konto mit der Wohnung verbunden. */
export default function Activate() {
  const { lang, tr, dir } = useLang()
  const { session, loading } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [code, setCode] = useState((params.get('code') ?? '').toUpperCase().slice(0, 9))
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [scan, setScan] = useState(false)

  if (loading) return <main className="page"><p className="muted">…</p></main>
  if (!session) {
    const next = `/activate${code ? `?code=${encodeURIComponent(code)}` : ''}`
    return <Navigate to={`/app/login?next=${encodeURIComponent(next)}`} replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    const p = normalizePhone(phone)
    if (p === undefined) return setError(tr('invalidPhone'))
    setBusy(true); setError('')
    const { data, error } = await supabase.rpc('redeem_invite', { p_code: code, p_display_name: name.trim(), p_language: lang })
    if (error || !data) {
      setBusy(false)
      const m = error?.message ?? 'invalid_or_expired_code'
      return setError(m === 'too_many_attempts' ? tr('tooManyAttempts') : m.includes('invalid_or_expired_code') ? tr('wrongCode') : tr('error'))
    }
    if (p) await supabase.rpc('set_my_phone', { p_phone: p })  // freiwillig; Fehler hier blockiert die Aktivierung nicht
    setBusy(false)
    navigate('/app', { replace: true })
  }

  return (
    <main className="page" dir={dir}>
      <Logo size={36} />
      <h1>{tr('activateTitle')}</h1>
      <LangSelect />
      <form onSubmit={onSubmit} className="stack">
        <p className="muted">{tr('activateHint')}</p>
        <label className="field"><span>{tr('inviteCode')}</span>
          <input className="code" dir="ltr" value={code} onChange={(e) => setCode(formatInviteCode(e.target.value))}
            placeholder="XXXX-XXXX" autoComplete="one-time-code" maxLength={9} />
        </label>
        {scan
          ? <QrScanner accept={(t) => extractInviteCode(t, location.origin)} onResult={(c) => { setCode(c); setScan(false) }} onClose={() => setScan(false)} />
          : <button type="button" className="btn secondary" onClick={() => setScan(true)}>{tr('scanQr')}</button>}
        <label className="field"><span>{tr('yourName')}</span>
          <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>
        <label className="field"><span>{tr('phoneLabel')}</span>
          <input type="tel" dir="ltr" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="+43 …" />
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
