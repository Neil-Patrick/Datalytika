import path from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "./test";

const SMALL_CSV = path.join(__dirname, "fixtures", "small.csv");
const requirements = (page: Page) => page.getByRole("button", { name: /^(Set|Edit) requirements$/ });

interface BarRecord {
  shown?: number;
  gone?: number;
  /** Every value the bar showed, in order. */
  values: number[];
  /** When the "Set/Edit requirements" button (the results) first appeared. */
  results?: number;
}

/**
 * Records the loading bar inside the page as it happens, so the checks don't
 * depend on how often Playwright gets to look (a busy machine starves that).
 */
async function watchBar(page: Page) {
  await page.evaluate(() => {
    const rec: BarRecord = { values: [] };
    (window as unknown as { __bar: BarRecord }).__bar = rec;
    const isResults = (el: Element) => /^(Set|Edit) requirements$/.test(el.textContent?.trim() ?? "");
    new MutationObserver(() => {
      const now = performance.now();
      const bar = document.querySelector("progress");
      if (bar) {
        rec.shown ??= now;
        const value = Number(bar.getAttribute("value"));
        if (rec.values.at(-1) !== value) rec.values.push(value);
      } else if (rec.shown !== undefined) {
        rec.gone ??= now;
      }
      if (rec.results === undefined && [...document.querySelectorAll("button")].some(isResults)) rec.results = now;
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["value"] });
  });
}
const barRecord = (page: Page) => page.evaluate(() => (window as unknown as { __bar: BarRecord }).__bar);

test("an instant file still shows the loading bar filling before the results", async ({ page }) => {
  await page.goto("/");
  await watchBar(page);
  await page.locator('input[type="file"]').setInputFiles(SMALL_CSV);

  await expect(page.getByRole("status").first()).toContainText("Analyzed small.csv", { timeout: 10_000 });
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  await expect(requirements(page)).toBeVisible();

  const rec = await barRecord(page);
  expect(rec.shown, "the bar appeared").toBeDefined();
  expect(rec.gone, "the bar went away").toBeDefined();
  // It filled: values only went up, and it got past empty. (Reaching exactly
  // 100% depends on a frame landing in the 150 ms hold, which a starved
  // machine can skip; src/lib/loadingBar.test.ts covers the timing.)
  expect(rec.values.length).toBeGreaterThan(0);
  rec.values.forEach((v, i) => expect(v).toBeGreaterThanOrEqual(rec.values[i - 1] ?? 0));
  expect(Math.max(...rec.values)).toBeGreaterThan(0);
  // The results waited for the bar.
  expect(rec.results).toBeDefined();
  expect(rec.results!).toBeGreaterThanOrEqual(rec.gone!);
  // At least the one-second fill (releaseAt holds it for 1150 ms).
  expect(rec.gone! - rec.shown!).toBeGreaterThanOrEqual(1000);
});

test("with reduced motion the file still loads, and the bar is gone afterwards", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles(SMALL_CSV);
  await expect(page.getByRole("status").first()).toContainText("Analyzed small.csv");
  await expect(requirements(page)).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(0);
});
