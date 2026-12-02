import { describe, expect, it } from 'vitest'
import { buildIcs } from '../src/lib/ics'
import { missingKeys } from '../src/i18n/strings'
import { LANGUAGES } from '../src/i18n/languages'
import { RIGHTS } from '../src/content/rights'
import { friendlyError } from '../src/lib/errors'

describe('ICS', () => {
  it('baut einen gültigen Termin mit 1 Stunde Dauer und escaped Text', () => {
    const ics = buildIcs({ uid: 'abc', title: 'Wasser, abgedreht; Stiege 1', description: 'Zeile1\nZeile2', start: new Date('2026-12-05T08:00:00Z') }, new Date('2026-12-01T00:00:00Z'))
    expect(ics).toContain('DTSTART:20261205T080000Z')
    expect(ics).toContain('DTEND:20261205T090000Z')
    expect(ics).toContain('SUMMARY:Wasser\\, abgedreht\\; Stiege 1')
    expect(ics).toContain('DESCRIPTION:Zeile1\\nZeile2')
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR')
  })
})

describe('Übersetzungen', () => {
  const adminOnly = ['appName', 'tagline', 'adminArea', 'residentArea', 'comingSoon']
  it.each(LANGUAGES.map((l) => l.code).filter((c) => c !== 'de'))('%s hat alle Bewohner-Texte', (code) => {
    expect(missingKeys(code).filter((k) => !adminOnly.includes(k))).toEqual([])
  })
  it('„Wer zahlt was?“ hat in jeder Sprache gleich viele Punkte', () => {
    for (const l of LANGUAGES) expect(RIGHTS[l.code].items.length).toBe(RIGHTS.de.items.length)
  })
})

describe('Fehlertexte', () => {
  it('übersetzt Check-Constraint-Fehler', () => {
    expect(friendlyError({ message: 'new row for relation "notices" violates check constraint "notices_title_len"' })).toBe('Titel: 2 bis 140 Zeichen.')
    expect(friendlyError(new Error('forbidden'))).toBe('Keine Berechtigung für dieses Gebäude.')
  })
})

import { fitSize } from '../src/lib/image'
describe('Fotos verkleinern', () => {
  it('lässt kleine Bilder unverändert', () => expect(fitSize(800, 600)).toEqual({ w: 800, h: 600 }))
  it('skaliert die längere Seite auf 1600', () => {
    expect(fitSize(4000, 3000)).toEqual({ w: 1600, h: 1200 })
    expect(fitSize(3000, 4000)).toEqual({ w: 1200, h: 1600 })
  })
})
