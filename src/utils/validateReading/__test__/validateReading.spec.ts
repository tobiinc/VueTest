import { describe, expect, it } from 'vitest'
import { validateReading } from '../validateReading'

describe('validateReading', () => {
  it('akzeptiert Dezimalkomma und Tausenderpunkt', () => {
    expect(validateReading('11900,5', 11820.1)).toEqual({
      valid: true,
      value: 11900.5,
    })
    expect(validateReading('11.900,5', 11820.1)).toEqual({
      valid: true,
      value: 11900.5,
    })
  })

  it('akzeptiert den unveränderten letzten Stand', () => {
    expect(validateReading('11820,1', 11820.1)).toEqual({
      valid: true,
      value: 11820.1,
    })
  })

  it('lehnt ungültige, kleinere und zu große Werte ab', () => {
    expect(validateReading('')).toMatchObject({ valid: false, error: expect.stringMatching(/gültigen/) })
    expect(validateReading('abc')).toMatchObject({ valid: false, error: expect.stringMatching(/gültigen/) })
    expect(validateReading('11.90,5')).toMatchObject({ valid: false, error: expect.stringMatching(/gültigen/) })
    expect(validateReading('-1')).toMatchObject({ valid: false, error: expect.stringMatching(/gültigen/) })
    expect(validateReading('11820', 11820.1)).toMatchObject({ valid: false, error: expect.stringMatching(/kleiner/) })
    expect(validateReading('1000000000')).toMatchObject({ valid: false, error: expect.stringMatching(/groß/) })
  })
})
