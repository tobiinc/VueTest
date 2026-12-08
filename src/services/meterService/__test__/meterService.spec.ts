import { afterEach, describe, expect, it, vi } from "vitest";
import { getMeters } from "../meterService";

afterEach(() => vi.unstubAllGlobals());

describe("meterService", () => {
  it("lädt Zähler nach Energieart", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });
    vi.stubGlobal("fetch", fetchMock);

    await getMeters("strom");

    expect(fetchMock).toHaveBeenCalledWith("/api/meters?energyType=strom");
  });

  it("übersetzt einen 503-Fehler", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    }));

    await expect(getMeters("gas")).rejects.toThrow(
      "Der Dienst ist zurzeit nicht erreichbar.",
    );
  });

  it("meldet sonstige HTTP-Fehler", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({}),
    }));

    await expect(getMeters("gas")).rejects.toThrow(
      "Die Anfrage ist fehlgeschlagen.",
    );
  });
});
