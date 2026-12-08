import { describe, expect, it } from 'vitest'
import {
  formatMeterNumber,
  formatReadingDate,
  formatReadingValue,
} from '../format'

describe('formatMeterNumber', () => {
  it('gruppiert die Zählernummer in 4er-Blöcke', () => {
    expect(formatMeterNumber('1ESY1160123456')).toBe('1ESY 1160 1234 56')
  })

  it('entfernt vorhandene Leerzeichen vor dem Gruppieren', () => {
    expect(formatMeterNumber('1ESY 116 0123456')).toBe('1ESY 1160 1234 56')
  })
})

describe('formatReadingValue', () => {
  it('formatiert Zählerstände nach deutscher Schreibweise', () => {
    expect(formatReadingValue(11900.5)).toBe('11.900,5')
  })
})

describe('formatReadingDate', () => {
  it('formatiert ein Datum für die deutsche Anzeige', () => {
    expect(formatReadingDate('2026-07-01')).toBe('1.7.2026')
  })
})
