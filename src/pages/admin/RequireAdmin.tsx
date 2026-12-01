import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../../lib/auth'
import { supabase } from '../../lib/supabase'

export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  if (!supabase) return <main className="page"><p className="error">Supabase ist nicht konfiguriert (.env.local).</p></main>
  if (loading) return <main className="page"><p className="muted">…</p></main>
  if (!session) return <Navigate to="/admin/login" replace />
  return <>{children}</>
}
