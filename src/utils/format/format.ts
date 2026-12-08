/**
 * Formatiert eine Zählernummer für die Anzeige in 4er-Blöcken.
 * Beispiel: "1ESY1160123456" -> "1ESY 1160 1234 56"
 */
export const formatMeterNumber = (meterNumber: string): string => {
  return meterNumber.replace(/\s+/g, '').replace(/(.{4})(?=.)/g, '$1 ')
}

export const formatReadingValue = (value: number): string => {
  return new Intl.NumberFormat('de-DE', {
    maximumFractionDigits: 3,
  }).format(value)
}

export const formatReadingDate = (date: string): string => {
  return new Intl.DateTimeFormat('de-DE').format(new Date(`${date}T12:00:00`))
}
