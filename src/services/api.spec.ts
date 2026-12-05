import { afterEach, describe, expect, it, vi } from "vitest";
import { createReading, getMeters, getReadings } from "./api";

const jsonResponse = (body: unknown, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

afterEach(() => vi.unstubAllGlobals());

describe("api service", () => {
  it("lädt Zähler nach Energieart", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    await getMeters("strom");

    expect(fetchMock).toHaveBeenCalledWith("/api/meters?energyType=strom", undefined);
  });

  it("lädt Zählerstände eines Zählers", async () => {
    const readings = [{ id: 1, meterId: 2, value: 10, readAt: "2026-01-01", source: "customer" }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(readings));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getReadings(2)).resolves.toEqual(readings);
    expect(fetchMock).toHaveBeenCalledWith("/api/meters/2/readings", undefined);
  });

  it("sendet einen neuen Zählerstand als JSON", async () => {
    const reading = { id: 3, meterId: 2, value: 12.5, readAt: "2026-01-02", source: "customer" };
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(reading, 201));
    vi.stubGlobal("fetch", fetchMock);

    await expect(createReading(2, 12.5)).resolves.toEqual(reading);
    expect(fetchMock).toHaveBeenCalledWith("/api/meters/2/readings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: 12.5 }),
    });
  });

  it("übersetzt einen 503-Fehler in eine verständliche Meldung", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 503)));

    await expect(getReadings(3)).rejects.toThrow(
      "Der Dienst ist zurzeit nicht erreichbar.",
    );
  });

  it("meldet sonstige HTTP-Fehler als fehlgeschlagene Anfrage", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 400)));

    await expect(getMeters("gas")).rejects.toThrow(
      "Die Anfrage ist fehlgeschlagen.",
    );
  });
});
