import type { Meter, Reading } from '../types'

type EnergyType = 'gas' | 'strom'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options)
  if (!response.ok) {
    throw new Error(
      response.status === 503
        ? 'Der Dienst ist zurzeit nicht erreichbar.'
        : 'Die Anfrage ist fehlgeschlagen.',
    )
  }
  return response.json() as Promise<T>
}

export function getMeters(energyType: EnergyType): Promise<Meter[]> {
  return request<Meter[]>(`/api/meters?energyType=${energyType}`)
}

export function getReadings(meterId: number): Promise<Reading[]> {
  return request<Reading[]>(`/api/meters/${meterId}/readings`)
}

export function createReading(meterId: number, value: number): Promise<Reading> {
  return request<Reading>(`/api/meters/${meterId}/readings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value }),
  })
}
