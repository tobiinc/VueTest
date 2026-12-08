import type { Reading } from "../../types";
import { request } from "../request/request";

export function getReadings(meterId: number): Promise<Reading[]> {
  return request<Reading[]>(`/api/meters/${meterId}/readings`);
}

export function createReading(
  meterId: number,
  value: number,
): Promise<Reading> {
  return request<Reading>(`/api/meters/${meterId}/readings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value }),
  });
}
