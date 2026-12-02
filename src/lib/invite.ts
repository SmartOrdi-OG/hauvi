/** Einladungs-Code im Format XXXX-XXXX (nur A–Z, 0–9). */
export function formatInviteCode(v: string): string {
  const raw = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
  return raw.length > 4 ? `${raw.slice(0, 4)}-${raw.slice(4)}` : raw
}

/** Holt den Code aus einem gescannten QR-Inhalt: Aktivierungs-Link (…/activate?code=…) oder der Code selbst.
 *  Links auf fremde Seiten werden ignoriert. */
export function extractInviteCode(text: string, origin: string): string | null {
  const t = text.trim()
  if (/^https?:\/\//i.test(t)) {
    try {
      const u = new URL(t)
      if (u.origin !== origin || !u.pathname.endsWith('/activate')) return null
      const c = formatInviteCode(u.searchParams.get('code') ?? '')
      return c.length === 9 ? c : null
    } catch { return null }
  }
  if (!/^[A-Za-z0-9]{4}-?[A-Za-z0-9]{4}$/.test(t)) return null
  return formatInviteCode(t)
}
