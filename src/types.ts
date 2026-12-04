export interface Meter {
  id: number
  meterNumber: string
  energyType: 'gas' | 'strom'
  unit: string
  label: string
  address: string
}

export interface Reading {
  id: number
  meterId: number
  value: number
  readAt: string
  source: string
}
