import { describe, expect, it } from 'vitest'
import { validateReading } from '../validateReading'

describe('validateReading', () => {
  it('akzeptiert Dezimalkomma und Tausenderpunkt', () => {
    expect(validateReading('11900,5', 11820.1)).toBe(11900.5)
    expect(validateReading('11.900,5', 11820.1)).toBe(11900.5)
  })

  it('akzeptiert den unveränderten letzten Stand', () => {
    expect(validateReading('11820,1', 11820.1)).toBe(11820.1)
  })

  it('lehnt ungültige, kleinere und zu große Werte ab', () => {
    expect(validateReading('')).toMatch(/gültigen/)
    expect(validateReading('abc')).toMatch(/gültigen/)
    expect(validateReading('11.90,5')).toMatch(/gültigen/)
    expect(validateReading('-1')).toMatch(/gültigen/)
    expect(validateReading('11820', 11820.1)).toMatch(/kleiner/)
    expect(validateReading('1000000000')).toMatch(/groß/)
  })
})
