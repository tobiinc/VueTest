import { describe, expect, it } from 'vitest'
import {
  formatMeterNumber,
  formatReadingDate,
  formatReadingValue,
} from '../format'

describe('formatMeterNumber', () => {
  it('groups the meter number into blocks of four', () => {
    expect(formatMeterNumber('1ESY1160123456')).toBe('1ESY 1160 1234 56')
  })

  it('removes existing spaces before grouping', () => {
    expect(formatMeterNumber('1ESY 116 0123456')).toBe('1ESY 1160 1234 56')
  })
})

describe('formatReadingValue', () => {
  it('formats readings using German notation', () => {
    expect(formatReadingValue(11900.5)).toBe('11.900,5')
  })
})

describe('formatReadingDate', () => {
  it('formats a date for German display', () => {
    expect(formatReadingDate('2026-07-01')).toBe('1.7.2026')
  })
})
