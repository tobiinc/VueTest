import type { Reading } from "../../types";

export async function getReadings(meterId: number): Promise<Reading[]> {
  const response = await fetch(`/api/meters/${meterId}/readings`);
  if (!response.ok) {
    throw new Error(
      response.status === 503
        ? "Der Dienst ist zurzeit nicht erreichbar."
        : "Die Anfrage ist fehlgeschlagen.",
    );
  }
  return response.json() as Promise<Reading[]>;
}

export async function createReading(
  meterId: number,
  value: number,
): Promise<Reading> {
  const response = await fetch(`/api/meters/${meterId}/readings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value }),
  });
  if (!response.ok) {
    throw new Error(
      response.status === 503
        ? "Der Dienst ist zurzeit nicht erreichbar."
        : "Die Anfrage ist fehlgeschlagen.",
    );
  }
  return response.json() as Promise<Reading>;
}
