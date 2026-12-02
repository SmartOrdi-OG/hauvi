/** Fehlercodes aus den SQL-Funktionen → verständliche Texte (Deutsch). */
const MESSAGES: Record<string, string> = {
  forbidden: 'Keine Berechtigung für dieses Gebäude.',
  invalid_email: 'Bitte eine gültige E-Mail-Adresse eingeben.',
  invalid_stiegen: 'Anzahl der Stiegen: 1 bis 50.',
  invalid_units: 'Anzahl der Wohnungen: 1 bis 2000.',
  name_required: 'Bitte einen Namen eingeben.',
  too_many_attempts: 'Zu viele Versuche. Bitte in einer Stunde erneut versuchen.',
  not_authenticated: 'Bitte zuerst anmelden.',
  invalid_language: 'Ungültige Sprache.',
  notices_title_len: 'Titel: 2 bis 140 Zeichen.',
  notices_body_len: 'Text: maximal 5000 Zeichen.',
}

export function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : String(err)
  const key = Object.keys(MESSAGES).find((k) => msg === k || msg.includes(`"${k}"`))
  return key ? MESSAGES[key] : msg
}
