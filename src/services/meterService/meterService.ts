import type { EnergyType, Meter } from "../../types";

export const getMeters = async (
  energyType: EnergyType,
): Promise<Meter[]> => {
  const response = await fetch(`/api/meters?energyType=${energyType}`);
  if (!response.ok) {
    throw new Error(
      response.status === 503
        ? "Der Dienst ist zurzeit nicht erreichbar."
        : "Die Anfrage ist fehlgeschlagen.",
    );
  }
  return response.json() as Promise<Meter[]>;
}
