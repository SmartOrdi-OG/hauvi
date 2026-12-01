import { describe, expect, it } from 'vitest'
import { distributeUnits } from '../src/lib/distribution'

describe('distributeUnits', () => {
  it('verteilt 24 Wohnungen auf 2 Stiegen wie im Design', () => {
    expect(distributeUnits(24, 2)).toEqual([
      { stiege: 1, from: 1, to: 12 },
      { stiege: 2, from: 13, to: 24 },
    ])
  })
  it('gibt den Rest an die ersten Stiegen', () => {
    expect(distributeUnits(10, 3)).toEqual([
      { stiege: 1, from: 1, to: 4 },
      { stiege: 2, from: 5, to: 7 },
      { stiege: 3, from: 8, to: 10 },
    ])
  })
  it('liefert nichts bei ungültigen Werten', () => {
    expect(distributeUnits(0, 2)).toEqual([])
  })
})
