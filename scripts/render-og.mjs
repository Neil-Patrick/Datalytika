/**
 * Renders the link-preview image and the Apple touch icon from the built
 * site, so they use its real fonts, logo and colour tokens:
 *   src/app/opengraph-image.png  1200×630
 *   src/app/apple-icon.png       180×180
 *
 * Run against a production server (nothing is downloaded):
 *   npm run build && npm run start -- -p 3100
 *   node scripts/render-og.mjs [base URL, default http://localhost:3100]
 *
 * The card is drawn on top of the loaded page from the page's own parts (the
 * logo, the hero headline, the privacy facts) with inline styles that use the
 * design tokens from globals.css, since Tailwind only ships classes the site
 * already uses.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3100";
const appDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "app");

const browser = await chromium.launch();

/** Opens the site at a size, skips the loading screen, and waits for the fonts. */
async function open(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/** Puts `html` in a fixed layer over the whole page and waits for its fonts. */
async function cover(page, html) {
  await page.evaluate((markup) => {
    const layer = document.createElement("div");
    layer.setAttribute("style", "position:fixed;inset:0;z-index:2147483647;overflow:hidden");
    layer.innerHTML = markup;
    document.documentElement.append(layer);
    window.scrollTo(0, 0);
  }, html);
  await page.evaluate(() => document.fonts.ready);
}

// --- Link-preview card ------------------------------------------------------
{
  const page = await open(1200, 630);
  const parts = await page.evaluate(() => ({
    logo: document.querySelector("header svg").outerHTML,
    wordmark: document.querySelector("header p span").innerHTML,
    headline: document.querySelector("h1").innerHTML,
    facts: [...document.querySelectorAll("main ul")[0].querySelectorAll("li")].map((li) => ({
      icon: li.querySelector("svg").outerHTML,
      text: li.textContent.trim(),
    })),
  }));
  const facts = parts.facts
    .map(
      ({ icon, text }, i) => `
      <li style="display:flex;align-items:center;gap:12px;padding:0 28px;${i ? "border-left:2px solid var(--color-line);" : ""}">
        <span style="display:flex;width:26px;height:26px;color:var(--color-ink)">${icon.replace(/class="[^"]*"/, 'style="width:26px;height:26px"')}</span>
        ${text}
      </li>`,
    )
    .join("");
  await cover(
    page,
    `<div style="width:1200px;height:630px;box-sizing:border-box;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:56px 72px;text-align:center;
        background-color:var(--color-bg);background-image:radial-gradient(60rem 30rem at 50% -6rem, var(--color-glow), transparent 65%);color:var(--color-ink);font-family:var(--font-sans)">
      <div style="position:absolute;top:44px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:16px;
          font-family:var(--font-display);font-weight:700;font-size:38px;letter-spacing:var(--tracking-rule);text-transform:uppercase">
        <span style="display:flex;width:52px;height:52px">${parts.logo.replace(/class="[^"]*"/, 'style="width:52px;height:52px"')}</span>
        <span>${parts.wordmark}</span>
      </div>
      <div style="width:56px;height:5px;background:var(--color-accent);margin:48px 0 26px"></div>
      <h1 style="margin:0;font-family:var(--font-display);font-weight:700;font-size:88px;line-height:0.95;letter-spacing:var(--tracking-display);text-transform:uppercase;text-wrap:balance;max-width:1000px">
        ${parts.headline}
      </h1>
      <ul style="list-style:none;margin:40px 0 0;padding:0;display:flex;font-size:26px;font-weight:500;color:var(--color-muted)">${facts}</ul>
    </div>`,
  );
  await page.screenshot({ path: path.join(appDir, "opengraph-image.png"), clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await page.close();
}

// --- Apple touch icon -------------------------------------------------------
// iOS rounds the corners itself and shows transparency as black, so the
// logo sits on a solid white tile.
{
  const page = await open(180, 180);
  const logo = await page.evaluate(() => document.querySelector("header svg").outerHTML);
  await cover(
    page,
    `<div style="width:180px;height:180px;display:flex;align-items:center;justify-content:center;background:var(--color-surface);color:var(--color-ink)">
      <span style="display:flex;width:124px;height:124px">${logo.replace(/class="[^"]*"/, 'style="width:124px;height:124px"')}</span>
    </div>`,
  );
  await page.screenshot({ path: path.join(appDir, "apple-icon.png"), clip: { x: 0, y: 0, width: 180, height: 180 } });
  await page.close();
}

await browser.close();
console.log("Wrote src/app/opengraph-image.png and src/app/apple-icon.png");
