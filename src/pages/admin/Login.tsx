import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { friendlyError } from '../../lib/errors'
import Logo from '../../components/Logo'

/** Anmeldung für Hausverwaltung / Hausmeister (E-Mail + Passwort). 2FA folgt. */
export default function Login() {
  const { session } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null)

  if (session) return <Navigate to="/admin" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true); setMsg(null)
    const res = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/admin` } })
    setBusy(false)
    if (res.error) setMsg({ kind: 'error', text: friendlyError(res.error) })
    else if (mode === 'signup' && !res.data.session) setMsg({ kind: 'ok', text: 'Bitte bestätige deine E-Mail-Adresse über den Link in der E-Mail.' })
  }

  return (
    <main className="page">
      <h1><Logo size={44} /> <span className="muted small">Verwaltung</span></h1>
      <div className="tabs">
        <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Anmelden</button>
        <button className={mode === 'signup' ? 'tab active' : 'tab'} onClick={() => setMode('signup')}>Registrieren</button>
      </div>
      <form className="stack" onSubmit={onSubmit}>
        <label className="field"><span>E-Mail</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field"><span>Passwort</span>
          <input type="password" required minLength={10} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {mode === 'signup' && <p className="muted small">Mindestens 10 Zeichen.</p>}
        {msg && <p className={msg.kind}>{msg.text}</p>}
        <button className="btn" disabled={busy}>{mode === 'login' ? 'Anmelden' : 'Konto erstellen'}</button>
      </form>
    </main>
  )
}
