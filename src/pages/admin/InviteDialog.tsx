import { useEffect, useState, type FormEvent } from 'react'
import QRCode from 'qrcode'
import { supabase } from '../../lib/supabase'
import { friendlyError } from '../../lib/errors'

type Props = { unitId: string; unitLabel: string; onClose: (changed: boolean) => void }
type Result = { code: string; expires_at: string; method: 'email' | 'office_qr' }

/**
 * Screen 8: Bewohner einladen.
 * – E-Mail: Code 14 Tage gültig. (Automatischer Versand über Resend folgt; bis dahin Code selbst weitergeben.)
 * – Büro-QR: Bewohner scannt im Büro mit dem eigenen Handy, 15 Minuten gültig, einmal nutzbar.
 * Der Code wird nur dieses eine Mal angezeigt – gespeichert ist nur sein Hash.
 */
export default function InviteDialog({ unitId, unitLabel, onClose }: Props) {
  const [method, setMethod] = useState<'email' | 'office_qr'>('email')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [qr, setQr] = useState('')
  const [now, setNow] = useState(Date.now())

  const activateUrl = result ? `${location.origin}/activate?code=${result.code}` : ''

  useEffect(() => {
    if (result?.method === 'office_qr') QRCode.toDataURL(activateUrl, { margin: 1, width: 280, color: { dark: '#1E1B4B', light: '#FFFFFF' } }).then(setQr)
  }, [result, activateUrl])

  useEffect(() => {
    if (result?.method !== 'office_qr') return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [result])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const { data, error } = await supabase.rpc('create_invite', { p_unit: unitId, p_method: method, p_email: method === 'email' ? email : null })
    setBusy(false)
    if (error) return setError(friendlyError(error))
    const row = (data as { code: string; expires_at: string }[])[0]
    setResult({ ...row, method })
  }

  const secondsLeft = result ? Math.max(0, Math.round((new Date(result.expires_at).getTime() - now) / 1000)) : 0

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={`Bewohner einladen – ${unitLabel}`}>
      <div className="dialog">
        <header className="row between"><h2>Bewohner einladen · {unitLabel}</h2>
          <button className="link" onClick={() => onClose(!!result)} aria-label="Schließen">✕</button></header>

        {!result && (
          <form className="stack" onSubmit={onSubmit}>
            <div className="tabs">
              <button type="button" className={method === 'email' ? 'tab active' : 'tab'} onClick={() => setMethod('email')}>Per E-Mail</button>
              <button type="button" className={method === 'office_qr' ? 'tab active' : 'tab'} onClick={() => setMethod('office_qr')}>QR im Büro</button>
            </div>
            {method === 'email' ? (
              <label className="field"><span>E-Mail des Bewohners</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            ) : (
              <p className="muted">Nur verwenden, wenn die Person <strong>jetzt im Büro</strong> ist. Der QR-Code ist 15 Minuten gültig und nur einmal nutzbar.</p>
            )}
            {error && <p className="error">{error}</p>}
            <button className="btn" disabled={busy}>Code erstellen</button>
          </form>
        )}

        {result && result.method === 'email' && (
          <div className="stack">
            <p>Einmal-Code für <strong>{email}</strong> (14 Tage gültig):</p>
            <p className="codebox">{result.code}</p>
            <p className="muted small">Der automatische E-Mail-Versand wird noch eingerichtet. Bis dahin den Code bitte selbst weitergeben. Er wird nur jetzt angezeigt.</p>
            <button className="btn secondary" onClick={() => navigator.clipboard?.writeText(result.code)}>Code kopieren</button>
          </div>
        )}

        {result && result.method === 'office_qr' && (
          <div className="stack center">
            {secondsLeft > 0 ? (
              <>
                {qr && <img src={qr} alt={`QR-Code für ${unitLabel}`} width={280} height={280} />}
                <p className="codebox">{result.code}</p>
                <p className="muted">Gültig noch {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')} Min.</p>
              </>
            ) : <p className="error">Abgelaufen. Bitte neuen Code erstellen.</p>}
          </div>
        )}
      </div>
    </div>
  )
}
