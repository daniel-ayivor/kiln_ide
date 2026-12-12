import { afterEach, describe, expect, it, vi } from "vitest";
import { checkRelease, CURRENT_VERSION, isNewerRelease, RELEASES_API, RELEASES_URL } from "./releases";

afterEach(() => vi.unstubAllGlobals());

describe("GitHub update detection", () => {
  it("offers a newer release and links to its exact GitHub tag", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ tag_name: "v0.1.7", body: "Fixes", html_url: "https://untrusted.example" }) });
    vi.stubGlobal("fetch", fetchMock);
    const result = await checkRelease("0.1.6");
    expect(result.status).toBe("available");
    expect(result.release?.url).toBe(`${RELEASES_URL}/tag/v0.1.7`);
    expect(fetchMock.mock.calls[0][0]).toBe(RELEASES_API);
  });
  it("does not offer the currently installed version", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ tag_name: `v${CURRENT_VERSION}` }) }));
    expect((await checkRelease()).status).toBe("current");
  });
  it("does not offer an older release", () => {
    expect(isNewerRelease("0.1.5", "0.1.6")).toBe(false);
  });
  it("compares versions numerically rather than alphabetically", () => {
    expect(isNewerRelease("0.1.10", "0.1.9")).toBe(true);
  });
  it("excludes prereleases on the stable channel", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ tag_name: "v0.1.7", prerelease: true }) }));
    const result = await checkRelease("0.1.6");
    expect(result.status).toBe("error");
    expect(result.release).toBeUndefined();
  });
  it("does not claim the app is current when GitHub cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
    expect((await checkRelease()).status).toBe("error");
  });
});