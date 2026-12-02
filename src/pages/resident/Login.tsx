import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { useLang } from '../../lib/lang'
import LangSelect from './LangSelect'
import Logo from '../../components/Logo'

/** Bewohner-Login ohne Passwort: E-Mail → Link (Standard-Vorlage von Supabase) oder Code (sobald eigene Vorlage mit {{ .Token }} aktiv ist). */
export default function ResidentLogin() {
  const { tr, dir } = useLang()
  const { session } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const next = params.get('next')?.startsWith('/') ? params.get('next')! : '/app'
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { if (session) navigate(next, { replace: true }) }, [session, next, navigate])

  async function send(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, emailRedirectTo: `${location.origin}${next}` } })
    setBusy(false)
    if (error) setError(error.status === 429 ? tr('tooManyAttempts') : error.message); else setSent(true)
  }

  async function verify(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: token.trim(), type: 'email' })
    setBusy(false)
    if (error) setError(tr('wrongCode'))  // Navigation passiert über useEffect, sobald die Session da ist
  }

  return (
    <main className="page" dir={dir}>
      <Logo size={36} />
      <h1>{tr('loginTitle')}</h1>
      <LangSelect />
      {!sent ? (
        <form className="stack" onSubmit={send}>
          <label className="field"><span>{tr('emailLabel')}</span>
            <input type="email" required dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn" disabled={busy}>{tr('sendCode')}</button>
        </form>
      ) : (
        <form className="stack" onSubmit={verify}>
          <p className="muted">{tr('codeSentTo')} <strong dir="ltr">{email}</strong></p>
          <p className="hint">{tr('checkEmail')}</p>
          <label className="field"><span>{tr('codeLabel')}</span>
            <input className="code" dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={8}
              value={token} onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))} />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn" disabled={busy || token.length < 6}>{tr('confirm')}</button>
          <button type="button" className="link" onClick={() => { setSent(false); setToken(''); setError('') }}>{tr('otherEmail')}</button>
        </form>
      )}
    </main>
  )
}
