import { readFileSync } from "node:fs";
import { test as playing, type Page } from "@playwright/test";
import { expect, test } from "./test";
import { expectLoaded, openRequirements, openSamples } from "./helpers";

/*
 * The security headers from next.config.ts, and proof that the page works
 * under its Content-Security-Policy: no violations, no console errors, and
 * no request off this site through a full check.
 */

/** Records CSP violations, console errors and page errors from the start. */
async function watch(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      console.error(`CSP violation: ${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  return problems;
}

test("every response carries the security headers, and no X-Powered-By", async ({ page }) => {
  const response = await page.goto("/");
  const headers = response!.headers();
  const csp = headers["content-security-policy"];
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("connect-src 'self'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toContain("unsafe-eval");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["x-powered-by"]).toBeUndefined();

  // Static files too, such as the samples the page fetches.
  const sample = await page.request.get("/samples/customer_churn.csv");
  expect(sample.headers()["content-security-policy"]).toBe(csp);
});

test("a full check runs under the policy: no violations, errors or requests off the site", async ({
  page,
  baseURL,
}) => {
  const problems = await watch(page);
  const offSite: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith(baseURL!) && !url.startsWith("blob:") && !url.startsWith("data:")) offSite.push(url);
  });

  await page.goto("/");
  await openSamples(page);
  await page.getByRole("button", { name: "Customer churn (CSV)" }).click();
  await expectLoaded(page);

  // Charts come from the worker.
  await expect(page.getByRole("region", { name: "Suggested charts" }).getByRole("figure").first()).toBeVisible();

  await openRequirements(page);
  await page.getByLabel("Minimum number of rows").fill("1");
  await page.getByRole("button", { name: "Check fit" }).click();
  await expect(page.getByRole("region", { name: "Fit report" })).toBeVisible();

  for (const button of ["Download Markdown", "Download JSON"]) {
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: button }).click();
    const file = await (await pending).path();
    expect(readFileSync(file, "utf8").length).toBeGreaterThan(0);
  }

  expect(problems).toEqual([]);
  expect(offSite).toEqual([]);
});

// Playwright's own test, so the loading screen and its <head> script run.
playing("the loading screen plays under the policy", async ({ page }) => {
  const problems = await watch(page);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-intro", "play");
  await expect(page.locator("html")).toHaveAttribute("data-intro", "done", { timeout: 5_000 });
  expect(problems).toEqual([]);
});
