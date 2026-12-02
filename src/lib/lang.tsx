import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { LANGUAGES, isRtl, type LangCode } from '../i18n/languages'
import { t, type StringKey } from '../i18n/strings'

const KEY = 'hauvi.lang'
const isLang = (v: unknown): v is LangCode => LANGUAGES.some((l) => l.code === v)

function readStored(): LangCode {
  try { const v = localStorage.getItem(KEY); if (isLang(v)) return v } catch { /* privat/gesperrt */ }
  const nav = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'de'
  const map: Record<string, LangCode> = { hr: 'bs', sr: 'bs', bs: 'bs' }
  const guess = map[nav] ?? nav
  return isLang(guess) ? guess : 'de'
}

type LangState = { lang: LangCode; setLang: (l: LangCode) => void; tr: (k: StringKey) => string; dir: 'rtl' | 'ltr' }
const LangContext = createContext<LangState | null>(null)

/** Sprache der Bewohner-Oberfläche: gespeichert im Browser, beim Login aus dem Profil übernommen. */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(readStored)
  const setLang = useCallback((l: LangCode) => {
    setLangState(l)
    try { localStorage.setItem(KEY, l) } catch { /* egal */ }
  }, [])
  const value = useMemo<LangState>(() => ({ lang, setLang, tr: (k) => t(lang, k), dir: isRtl(lang) ? 'rtl' : 'ltr' }), [lang, setLang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): LangState {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('LangProvider fehlt')
  return ctx
}
