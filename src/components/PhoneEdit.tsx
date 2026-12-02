import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/lang'
import { normalizePhone } from '../lib/phone'

/** Bewohner pflegt die eigene (freiwillige) Telefonnummer; leer speichern = löschen. */
export default function PhoneEdit({ residentId }: { residentId: string }) {
  const { tr } = useLang()
  const [phone, setPhone] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'saved'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    supabase?.from('residents').select('phone').eq('id', residentId).single()
      .then(({ data }) => setPhone((data?.phone as string | null) ?? ''))
  }, [residentId])

  async function save(e: FormEvent) {
    e.preventDefault()
    const p = normalizePhone(phone)
    if (p === undefined) return setError(tr('invalidPhone'))
    setError(''); setState('busy')
    const { error } = await supabase!.rpc('set_my_phone', { p_phone: p ?? '' })
    if (error) { setState('idle'); return setError(tr('error')) }
    setState('saved')
  }

  return (
    <form className="stack" onSubmit={save}>
      <label className="field"><span>{tr('myPhone')}</span>
        <input type="tel" dir="ltr" maxLength={20} value={phone} autoComplete="tel" placeholder="+43 …"
          onChange={(e) => { setPhone(e.target.value); setState('idle') }} />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn secondary" disabled={state === 'busy'}>{state === 'saved' ? tr('saved') : tr('save')}</button>
    </form>
  )
}
