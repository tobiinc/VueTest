export type EnergyType = "gas" | "strom";

export type ReadingSource = "customer" | "estimated" | "technician";
export interface Meter {
  id: number;
  meterNumber: string;
  energyType: EnergyType;
  unit: string;
  label: string;
  address: string;
}

export interface Reading {
  id: number;
  meterId: number;
  value: number;
  readAt: string;
  source: ReadingSource;
}
