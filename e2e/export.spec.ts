import { readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "./test";
import { expectLoaded, openRequirements } from "./helpers";

const SMALL_CSV = path.join(__dirname, "fixtures", "small.csv");

async function load(page: Page, files: Parameters<ReturnType<Page["locator"]>["setInputFiles"]>[0]) {
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles(files);
  await expectLoaded(page);
}

/** Exports appear with the fit report, so set one requirement and check. */
async function checkFit(page: Page) {
  await openRequirements(page);
  await page.getByLabel("Minimum number of rows").fill("1");
  await page.getByRole("button", { name: "Check fit" }).click();
  await expect(page.getByRole("region", { name: "Fit report" })).toBeVisible();
}

async function downloadText(page: Page, button: "Download Markdown" | "Download JSON") {
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: button }).click();
  const download = await pending;
  const file = await download.path();
  return { name: download.suggestedFilename(), text: readFileSync(file, "utf8") };
}

test("no export until a fit check: then downloads appear with the report", async ({ page }) => {
  await load(page, SMALL_CSV);
  await expect(page.getByRole("button", { name: "Download Markdown" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Download JSON" })).toHaveCount(0);
  await checkFit(page);
  await expect(page.getByRole("button", { name: "Download Markdown" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Download JSON" })).toBeVisible();
});

test("full flow: requirements, report, and both downloads", async ({ page }) => {
  await load(page, SMALL_CSV);
  await openRequirements(page);
  await page.getByLabel("Minimum number of rows").fill("10");
  await page.getByLabel("Not allowed").check();
  await page.getByRole("button", { name: "Check fit" }).click();
  await expect(page.getByRole("region", { name: "Fit report" })).toContainText("Does not fit");
  await expect(page.getByText("Downloads include the dataset profile and the fit report.")).toBeVisible();

  const md = await downloadText(page, "Download Markdown");
  expect(md.text).toContain("**Verdict: Does not fit** (0 passed, 0 warnings, 2 failed)");
  expect(md.text).toContain("- **Fail**: Minimum rows. 4 rows is below the minimum of 10.");
  expect(md.text).toContain("- Duplicate rows: not allowed");

  const json = await downloadText(page, "Download JSON");
  const data = JSON.parse(json.text);
  expect(data.report.verdict).toBe("does_not_fit");
  expect(data.report.checks.map((c: { status: string }) => c.status)).toEqual(["fail", "fail"]);
  expect(data.report.requirements).toEqual({ minRows: 10, allowDuplicates: false });
  expect(data.generator).toBe("Datalytika");
});

test("neutralizes hostile values in Markdown but keeps them exact in JSON", async ({ page }) => {
  // The page must show hostile values as text: no script may run.
  const dialogs: string[] = [];
  page.on("dialog", async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });
  await load(page, {
    name: "hostile.csv",
    mimeType: "text/csv",
    buffer: Buffer.from('v\n"=HYPERLINK(""http://evil.example"")"\n<img src=x onerror=alert(1)>\nok\n'),
  });
  await checkFit(page);
  const md = await downloadText(page, "Download Markdown");
  expect(md.text).toContain('`\'=HYPERLINK("http://evil.example")`');
  expect(md.text).toContain("`<img src=x onerror=alert(1)>`");

  const json = JSON.parse((await downloadText(page, "Download JSON")).text);
  expect(json.profile.columns[0].examples).toEqual(['=HYPERLINK("http://evil.example")', "<img src=x onerror=alert(1)>", "ok"]);

  await expect(page.getByText("<img src=x onerror=alert(1)>").first()).toBeVisible();
  expect(dialogs).toEqual([]);
});

test("exports without any network request off the page", async ({ page, baseURL }) => {
  await load(page, SMALL_CSV);
  await checkFit(page);
  const foreign: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith(baseURL!) && !url.startsWith("blob:") && !url.startsWith("data:")) foreign.push(url);
  });
  await downloadText(page, "Download Markdown");
  await downloadText(page, "Download JSON");
  expect(foreign).toEqual([]);
});

test("Clear removes the export section", async ({ page }) => {
  await load(page, SMALL_CSV);
  await checkFit(page);
  await expect(page.getByRole("button", { name: "Download Markdown" })).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByRole("button", { name: "Download Markdown" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Download JSON" })).toHaveCount(0);
});
