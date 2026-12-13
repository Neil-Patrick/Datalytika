import path from "node:path";
import { expect, test } from "./test";

const SMALL_CSV = path.join(__dirname, "fixtures", "small.csv");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("the hero states the promise, with one page heading", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Know if your data fits before you build on it.");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "How it works" })).toBeAttached();
  for (const step of ["Load a file", "Say what you need", "Get a verdict"]) {
    await expect(page.getByRole("heading", { level: 3, name: step })).toBeVisible();
  }
});

test("the header holds only the logo and wordmark; the privacy facts sit under the hero buttons", async ({ page }) => {
  await expect(page.locator("header")).toHaveText("Datalytika");
  // The logo is decorative: the wordmark beside it carries the name.
  await expect(page.locator('header svg[aria-hidden="true"] [data-logo-verdict]')).toHaveCount(3);
  const badge = page.getByRole("list").filter({ hasText: "In your browser" });
  await expect(badge.getByRole("listitem")).toHaveText(["In your browser", "No uploads", "Nothing saved"]);
  const [badgeTop, buttonBottom] = await Promise.all([
    badge.evaluate((el) => el.getBoundingClientRect().top),
    page.getByRole("button", { name: "Load a dataset" }).evaluate((el) => el.getBoundingClientRect().bottom),
  ]);
  expect(badgeTop).toBeGreaterThan(buttonBottom);
  // The example card is gone: the hero is text and buttons only.
  await expect(page.locator("figure")).toHaveCount(0);
});

test("the page is light only, even when the system prefers dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe("rgb(250, 250, 250)");
});

test("how it works: the steps stack vertically and rise in on scroll only when motion is allowed", async ({ page }) => {
  const steps = page.getByRole("region", { name: "How it works" }).getByRole("listitem");
  // Measure the resting layout, without steps waiting to rise in.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(steps).toHaveCount(3);
  const boxes = await steps.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom - 1);
    expect(Math.abs(boxes[i].left - boxes[0].left)).toBeLessThan(1);
  }

  // With motion, steps below the fold wait faded and low, then rise in when scrolled to.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
  await expect(steps.last()).toHaveCSS("opacity", "0");
  await steps.last().scrollIntoViewIfNeeded();
  await expect(steps.last()).toHaveAttribute("data-revealed", "");
  await expect(steps.last()).toHaveCSS("opacity", "1");

  // Reduced motion: nothing waits, so the steps sit in their resting place.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(steps.first()).toHaveCSS("opacity", "1");
  await expect(steps.first()).toHaveCSS("translate", "none");
});

test("Load a dataset opens the tool's file picker and analyzes the file", async ({ page }) => {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Load a dataset" }).click();
  await (await chooser).setFiles(SMALL_CSV);
  await expect(page.getByRole("status").first()).toContainText("Analyzed small.csv");
  // Focus moved to the tool's own Choose file button, in view.
  await expect(page.getByRole("button", { name: "Choose file" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Choose file" })).toBeInViewport();
});

test("Try a sample moves focus to the first sample, even after the samples fold away", async ({ page }) => {
  await page.getByRole("button", { name: "Try a sample", exact: true }).click();
  await expect(page.getByRole("button", { name: "Customer churn (CSV)" })).toBeFocused();

  await page.locator('input[type="file"]').setInputFiles(SMALL_CSV);
  await expect(page.getByRole("button", { name: "Set requirements" })).toBeVisible();
  await page.getByRole("button", { name: "Try a sample", exact: true }).click();
  const first = page.getByRole("button", { name: "Customer churn (CSV)" });
  await expect(first).toBeFocused();
  await expect(first).toBeInViewport();
});

test("each How it works step has a decorative illustration, beside the text from 40rem", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const section = page.getByRole("region", { name: "How it works" });
  const images = section.locator("img");
  await expect(images).toHaveCount(3);
  for (const img of await images.all()) {
    await expect(img).toHaveAttribute("alt", "");
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  // Decorative images stay out of the accessibility tree.
  await expect(section.getByRole("img")).toHaveCount(0);

  const heading = (await section.getByRole("heading", { level: 3 }).first().boundingBox())!;
  const art = (await images.first().boundingBox())!;
  if (isMobile) {
    expect(art.y + art.height).toBeLessThanOrEqual(heading.y + 1);
  } else {
    expect(art.x).toBeGreaterThanOrEqual(heading.x + heading.width - 1);
  }
});
