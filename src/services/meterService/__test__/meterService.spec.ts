import { afterEach, describe, expect, it, vi } from "vitest";
import { getMeters } from "../meterService";

afterEach(() => vi.unstubAllGlobals());

describe("meterService", () => {
  it("loads meters by energy type", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });
    vi.stubGlobal("fetch", fetchMock);

    await getMeters("strom");

    expect(fetchMock).toHaveBeenCalledWith("/api/meters?energyType=strom");
  });

  it("translates a 503 error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    }));

    await expect(getMeters("gas")).rejects.toThrow(
      "Der Dienst ist zurzeit nicht erreichbar.",
    );
  });

  it("reports other HTTP errors", async () => {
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
