import { afterEach, describe, expect, it, vi } from "vitest";

/** SITE_URL is read once when the module loads, so each case loads it fresh. */
async function loadSiteUrl() {
  vi.resetModules();
  return (await import("./site")).SITE_URL;
}

describe("SITE_URL", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("uses Vercel's production domain over HTTPS", async () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "datassentials.example.app");
    expect(await loadSiteUrl()).toBe("https://datassentials.example.app");
  });

  it("falls back to the local dev server without it", async () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    expect(await loadSiteUrl()).toBe("http://localhost:3000");
  });
});
