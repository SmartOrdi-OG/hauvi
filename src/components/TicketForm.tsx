import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { compressImage } from '../lib/image'
import { t, type StringKey } from '../i18n/strings'
import type { LangCode } from '../i18n/languages'
import { CATEGORIES, CATEGORY_KEY, type TicketCategory } from '../lib/types'

type UnitOpt = { id: string; label: string }
type Props = {
  lang: LangCode
  buildingId: string
  /** Bewohner: genau seine Wohnung. Verwaltung: Liste aller Wohnungen (optional auswählbar). */
  units: UnitOpt[]
  staff?: boolean
  onDone: (ticketId: string, photoError: boolean) => void
}

/** Screen 4: Neue Meldung – gemeinsam für Bewohner und Hausmeister/Verwaltung. */
export default function TicketForm({ lang, buildingId, units, staff = false, onDone }: Props) {
  const tr = (k: StringKey) => t(lang, k)
  const [category, setCategory] = useState<TicketCategory>('water')
  const [unitId, setUnitId] = useState<string>(staff ? '' : units[0]?.id ?? '')
  const [inFlat, setInFlat] = useState(true)
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [urgent, setUrgent] = useState(false)
  const [isPublic, setIsPublic] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const unit = staff ? unitId || null : inFlat ? unitId : null
    const { data, error } = await supabase.from('tickets').insert({
      building_id: buildingId, unit_id: unit, category, description: description.trim(),
      location: location.trim() || null, urgent,
      ...(staff ? { public: isPublic, priority: urgent ? 1 : 2 } : {}),
    }).select('id').single()
    if (error || !data) { setBusy(false); return setError(tr('error')) }

    let photoError = false
    for (const f of files) {
      try {
        const blob = await compressImage(f)
        const path = `${data.id}/${crypto.randomUUID()}.jpg`
        const up = await supabase.storage.from('ticket-photos').upload(path, blob, { contentType: 'image/jpeg' })
        if (up.error) throw up.error
        const row = await supabase.from('ticket_photos').insert({ ticket_id: data.id, storage_path: path })
        if (row.error) throw row.error
      } catch { photoError = true }
    }
    setBusy(false)
    onDone(data.id, photoError)
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <fieldset className="field">
        <legend>{tr('category')}</legend>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button type="button" key={c} className={c === category ? 'tab active' : 'tab'} onClick={() => setCategory(c)}>{tr(CATEGORY_KEY[c])}</button>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend>{tr('where')}</legend>
        {staff ? (
          <select value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            <option value="">Allgemeinbereich</option>
            {units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </select>
        ) : (
          <>
            <label className="check"><input type="radio" checked={inFlat} onChange={() => setInFlat(true)} /> {tr('myFlat')}</label>
            <label className="check"><input type="radio" checked={!inFlat} onChange={() => setInFlat(false)} /> {tr('commonArea')}</label>
          </>
        )}
        <input maxLength={120} value={location} onChange={(e) => setLocation(e.target.value)} placeholder={tr('locationPlaceholder')} />
      </fieldset>

      <label className="field"><span>{tr('describe')}</span>
        <textarea required minLength={3} maxLength={2000} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>

      <label className="check"><input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> {tr('urgentLabel')}</label>
      {urgent && !staff && <p className="hint small">{tr('urgentHint')}</p>}
      {staff && (
        <label className="check"><input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} /> Für alle Bewohner als „Arbeit im Haus“ zeigen</label>
      )}

      <fieldset className="field">
        <legend>{tr('photos')}</legend>
        <div className="thumbs">
          {files.map((f, i) => (
            <figure key={i} className="thumb">
              <img src={URL.createObjectURL(f)} alt="" />
              <button type="button" className="link small" onClick={() => setFiles(files.filter((_, j) => j !== i))}>{tr('removePhoto')}</button>
            </figure>
          ))}
          {files.length < 3 && (
            <label className="thumb add">+ {tr('addPhoto')}
              <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setFiles([...files, f]); e.target.value = '' }} />
            </label>
          )}
        </div>
      </fieldset>

      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy || description.trim().length < 3}>{busy ? '…' : tr('sendReport')}</button>
    </form>
  )
}
