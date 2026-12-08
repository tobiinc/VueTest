import type { EnergyType, Meter } from "../../types";
import { request } from "../request/request";

export function getMeters(energyType: EnergyType): Promise<Meter[]> {
  return request<Meter[]>(`/api/meters?energyType=${energyType}`);
}
