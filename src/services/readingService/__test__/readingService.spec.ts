import { afterEach, describe, expect, it, vi } from "vitest";
import { getReadings, sendReading } from "../readingService"

afterEach(() => vi.unstubAllGlobals());

describe("readingService", () => {
  it("loads a meter's readings", async () => {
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

  it("translates a 503 error while loading", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    }));

    await expect(getReadings(3)).rejects.toThrow(
      "Der Dienst ist zurzeit nicht erreichbar.",
    );
  });

  it("reports other HTTP errors while loading", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({}),
    }));

    await expect(getReadings(2)).rejects.toThrow(
      "Die Anfrage ist fehlgeschlagen.",
    );
  });

  it("sends a new reading as JSON", async () => {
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

    await expect(sendReading(2, 12.5)).resolves.toEqual(reading);
    expect(fetchMock).toHaveBeenCalledWith("/api/meters/2/readings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: 12.5 }),
    });
  });

  it("reports saving errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({}),
    }));

    await expect(sendReading(2, 12.5)).rejects.toThrow(
      "Die Anfrage ist fehlgeschlagen.",
    );
  });

  it("translates a 503 error while saving", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    }));

    await expect(sendReading(2, 12.5)).rejects.toThrow(
      "Der Dienst ist zurzeit nicht erreichbar.",
    );
  });
});
