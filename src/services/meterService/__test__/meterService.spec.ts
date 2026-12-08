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

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/meters?energyType=strom",
      undefined,
    );
  });
});
