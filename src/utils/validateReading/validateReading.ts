export interface ValidReadingValidation {
  valid: true
  value: number
}

export interface InvalidReadingValidation {
  valid: false
  error: string
}

export type ReadingValidationResult =
  | ValidReadingValidation
  | InvalidReadingValidation

export function validateReading(
  input: string,
  lastValue?: number,
): ReadingValidationResult {
  const normalized = input.trim()
  if (!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?$/.test(normalized)) {
    return {
      valid: false,
      error: 'Bitte einen gültigen Zählerstand eingeben (z. B. 11900,5).',
    }
  }

  const value = Number(normalized.replaceAll('.', '').replace(',', '.'))
  if (!Number.isFinite(value) || value > 999999999) {
    return { valid: false, error: 'Der Zählerstand ist zu groß.' }
  }
  if (lastValue !== undefined && value < lastValue) {
    return {
      valid: false,
      error: 'Der neue Zählerstand darf nicht kleiner als der letzte sein.',
    }
  }
  return { valid: true, value }
}
