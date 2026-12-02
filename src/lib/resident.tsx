import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase } from './supabase'
import { useAuth } from './auth'
import { useLang } from './lang'
import type { LangCode } from '../i18n/languages'

export type Residency = {
  id: string; display_name: string; language: LangCode
  unit: { id: string; stiege: number; top: string }
  building: { id: string; name: string; street: string; zip: string; city: string }
}
type Row = {
  id: string; display_name: string; language: LangCode
  units: { id: string; stiege: number; top: string; buildings: Residency['building'] } | null
}

const ResidentContext = createContext<{ residency: Residency; reload: () => void } | null>(null)
export const useResident = () => {
  const ctx = useContext(ResidentContext)
  if (!ctx) throw new Error('RequireResident fehlt')
  return ctx
}

/** Bewohner-Bereich: angemeldet + mit einer aktiven Wohnung verbunden, sonst Login bzw. Aktivierung. */
export function RequireResident({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  const { setLang } = useLang()
  const location = useLocation()
  const [state, setState] = useState<{ r: Residency | null; done: boolean; error?: string }>({ r: null, done: false })
  const [tick, setTick] = useState(0)
  const userId = session?.user.id

  useEffect(() => {
    if (!supabase || !userId) return
    supabase.from('residents')
      .select('id, display_name, language, units(id, stiege, top, buildings(id, name, street, zip, city))')
      .eq('user_id', userId).eq('status', 'active').order('created_at').limit(1)
      .then(({ data, error }) => {
        if (error) return setState({ r: null, done: true, error: error.message })
        const row = (data?.[0] ?? null) as unknown as Row | null
        if (row?.units) {
          setLang(row.language)
          setState({ done: true, r: { id: row.id, display_name: row.display_name, language: row.language,
            unit: { id: row.units.id, stiege: row.units.stiege, top: row.units.top }, building: row.units.buildings } })
        } else setState({ r: null, done: true })
      })
  }, [userId, tick, setLang])

  if (!supabase) return <main className="page"><p className="error">Supabase ist nicht konfiguriert.</p></main>
  if (loading) return <main className="page"><p className="muted">…</p></main>
  if (!session) return <Navigate to={`/app/login?next=${encodeURIComponent(location.pathname)}`} replace />
  if (!state.done) return <main className="page"><p className="muted">…</p></main>
  if (state.error) return <main className="page"><p className="error">{state.error}</p></main>
  if (!state.r) return <Navigate to="/activate" replace />
  return <ResidentContext.Provider value={{ residency: state.r, reload: () => setTick((x) => x + 1) }}>{children}</ResidentContext.Provider>
}
