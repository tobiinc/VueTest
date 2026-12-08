import { afterEach, describe, expect, it, vi } from "vitest";
import { request } from "../request";

const jsonResponse = (body: unknown, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

afterEach(() => vi.unstubAllGlobals());

describe("request", () => {
  it("gibt eine erfolgreiche JSON-Antwort zurück", async () => {
    const response = { value: "ok" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(response)));

    await expect(request<typeof response>("/api/test")).resolves.toEqual(response);
  });

  it("übersetzt einen 503-Fehler in eine verständliche Meldung", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 503)));

    await expect(request("/api/test")).rejects.toThrow(
      "Der Dienst ist zurzeit nicht erreichbar.",
    );
  });

  it("meldet sonstige HTTP-Fehler als fehlgeschlagene Anfrage", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 400)));

    await expect(request("/api/test")).rejects.toThrow(
      "Die Anfrage ist fehlgeschlagen.",
    );
  });
});
