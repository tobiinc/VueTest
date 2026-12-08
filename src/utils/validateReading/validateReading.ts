export function validateReading(input: string, lastValue?: number): number | string {
  const normalized = input.trim()
  if (!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?$/.test(normalized)) {
    return 'Bitte einen gültigen Zählerstand eingeben (z. B. 11900,5).'
  }

  const value = Number(normalized.replaceAll('.', '').replace(',', '.'))
  if (!Number.isFinite(value) || value > 999999999) {
    return 'Der Zählerstand ist zu groß.'
  }
  if (lastValue !== undefined && value < lastValue) {
    return 'Der neue Zählerstand darf nicht kleiner als der letzte sein.'
  }
  return value
}
