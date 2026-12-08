import { afterEach, describe, expect, it, vi } from "vitest";
import { createReading, getReadings } from "../readingService";

afterEach(() => vi.unstubAllGlobals());

describe("readingService", () => {
  it("lädt Zählerstände eines Zählers", async () => {
    const readings = [
      { id: 1, meterId: 2, value: 10, readAt: "2026-01-01", source: "customer" },
    ];
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => readings,
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(getReadings(2)).resolves.toEqual(readings);
    expect(fetchMock).toHaveBeenCalledWith("/api/meters/2/readings");
  });

  it("übersetzt einen 503-Fehler beim Laden", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    }));

    await expect(getReadings(3)).rejects.toThrow(
      "Der Dienst ist zurzeit nicht erreichbar.",
    );
  });

  it("meldet sonstige HTTP-Fehler beim Laden", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({}),
    }));

    await expect(getReadings(2)).rejects.toThrow(
      "Die Anfrage ist fehlgeschlagen.",
    );
  });

  it("sendet einen neuen Zählerstand als JSON", async () => {
    const reading = {
      id: 3,
      meterId: 2,
      value: 12.5,
      readAt: "2026-01-02",
      source: "customer",
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => reading,
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(createReading(2, 12.5)).resolves.toEqual(reading);
    expect(fetchMock).toHaveBeenCalledWith("/api/meters/2/readings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: 12.5 }),
    });
  });

  it("meldet Fehler beim Speichern", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({}),
    }));

    await expect(createReading(2, 12.5)).rejects.toThrow(
      "Die Anfrage ist fehlgeschlagen.",
    );
  });

  it("übersetzt einen 503-Fehler beim Speichern", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    }));

    await expect(createReading(2, 12.5)).rejects.toThrow(
      "Der Dienst ist zurzeit nicht erreichbar.",
    );
  });
});
