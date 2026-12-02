import { describe, expect, it } from 'vitest'
import { extractInviteCode, formatInviteCode } from '../src/lib/invite'

const O = 'https://hauvi.vercel.app'

describe('Einladungs-Code aus QR', () => {
  it('liest den Code aus dem Aktivierungs-Link', () => {
    expect(extractInviteCode(`${O}/activate?code=WETB-XKBR`, O)).toBe('WETB-XKBR')
  })
  it('akzeptiert den Code selbst, auch klein und ohne Bindestrich', () => {
    expect(extractInviteCode('wetbxkbr', O)).toBe('WETB-XKBR')
  })
  it('ignoriert fremde Seiten und andere Pfade', () => {
    expect(extractInviteCode('https://evil.example/activate?code=WETB-XKBR', O)).toBeNull()
    expect(extractInviteCode(`${O}/admin?code=WETB-XKBR`, O)).toBeNull()
  })
  it('ignoriert sonstigen Text und kaputte Codes', () => {
    expect(extractInviteCode('Hallo Welt', O)).toBeNull()
    expect(extractInviteCode(`${O}/activate?code=ABC`, O)).toBeNull()
  })
  it('formatiert Eingaben', () => {
    expect(formatInviteCode('ab-cd ef!gh12')).toBe('ABCD-EFGH')
  })
})

import { normalizePhone } from '../src/lib/phone'

describe('Telefonnummer', () => {
  it('leer = keine Nummer', () => { expect(normalizePhone('  ')).toBeNull() })
  it('übliche Formate sind gültig', () => {
    expect(normalizePhone(' +43 660 1234567 ')).toBe('+43 660 1234567')
    expect(normalizePhone('0732/123-456')).toBe('0732/123-456')
  })
  it('Text und zu kurze Nummern sind ungültig', () => {
    expect(normalizePhone('ruf mich an')).toBeUndefined()
    expect(normalizePhone('123')).toBeUndefined()
  })
})
