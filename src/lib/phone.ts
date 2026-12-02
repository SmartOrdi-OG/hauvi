/** Gleiche Regel wie in der Datenbank (residents_phone_format): +, Ziffern, Leerzeichen, ( ) / -; 6–20 Zeichen. */
export const PHONE_RE = /^\+?[0-9 ()/-]{6,20}$/

/** Leere Eingabe = keine Nummer (null). Ungültig = undefined. */
export function normalizePhone(v: string): string | null | undefined {
  const t = v.trim()
  if (!t) return null
  return PHONE_RE.test(t) ? t : undefined
}
