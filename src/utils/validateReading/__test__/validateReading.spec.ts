import { describe, expect, it } from 'vitest'
import { validateReading } from '../validateReading'

describe('validateReading', () => {
  it('akzeptiert Dezimalkomma und Tausenderpunkt', () => {
    expect(validateReading({ input: '11900,5', lastValue: 11820.1 })).toEqual({
      valid: true,
      value: 11900.5,
    })
    expect(validateReading({ input: '11.900,5', lastValue: 11820.1 })).toEqual({
      valid: true,
      value: 11900.5,
    })
  })

  it('akzeptiert den unveränderten letzten Stand', () => {
    expect(validateReading({ input: '11820,1', lastValue: 11820.1 })).toEqual({
      valid: true,
      value: 11820.1,
    })
  })

  it('lehnt ungültige, kleinere und zu große Werte ab', () => {
    expect(validateReading({ input: '' })).toMatchObject({ valid: false, error: expect.stringMatching(/gültigen/) })
    expect(validateReading({ input: 'abc' })).toMatchObject({ valid: false, error: expect.stringMatching(/gültigen/) })
    expect(validateReading({ input: '11.90,5' })).toMatchObject({ valid: false, error: expect.stringMatching(/gültigen/) })
    expect(validateReading({ input: '-1' })).toMatchObject({ valid: false, error: expect.stringMatching(/gültigen/) })
    expect(validateReading({ input: '11820', lastValue: 11820.1 })).toMatchObject({ valid: false, error: expect.stringMatching(/kleiner/) })
    expect(validateReading({ input: '1000000000' })).toMatchObject({ valid: false, error: expect.stringMatching(/groß/) })
  })
})
