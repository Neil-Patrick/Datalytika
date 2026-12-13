import { expect, test } from "./test";
import { copy } from "../src/content/copy";
import { SITE_URL } from "../src/lib/site";

/*
 * Search metadata (src/app/layout.tsx), robots.txt, the sitemap and the
 * structured data. In tests SITE_URL is the local fallback; on Vercel it is
 * the production domain.
 */

// Next writes the home URL without a trailing slash; the sitemap and JSON-LD match it.
const HOME = SITE_URL;

const meta = (page: import("@playwright/test").Page, attr: "name" | "property", key: string) =>
  page.locator(`meta[${attr}="${key}"]`).getAttribute("content");

test("the page carries its title, description, canonical link and share tags", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(copy.meta.title);
  expect(await meta(page, "name", "description")).toBe(copy.meta.description);
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(HOME);
  expect(await meta(page, "name", "robots")).toBe("index, follow");
  // Search Console ownership check (keep it: Google rechecks it).
  expect(await meta(page, "name", "google-site-verification")).toBe("nmYI-9ATTLOTQRgr8Y8hda8t5h2gI-rn1z7R1mdyfys");

  expect(await meta(page, "property", "og:title")).toBe(copy.meta.title);
  expect(await meta(page, "property", "og:description")).toBe(copy.meta.description);
  expect(await meta(page, "property", "og:url")).toBe(HOME);
  expect(await meta(page, "property", "og:type")).toBe("website");
  expect(await meta(page, "property", "og:site_name")).toBe(copy.meta.name);
  expect(await meta(page, "name", "twitter:card")).toBe("summary_large_image");

  // One main heading.
  await expect(page.locator("h1")).toHaveCount(1);
});

test("robots.txt allows crawling and names the sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.ok()).toBe(true);
  const text = await response.text();
  expect(text).toContain("User-Agent: *");
  expect(text).toContain("Allow: /");
  expect(text).not.toContain("Disallow: /\n");
  expect(text).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
});

test("the sitemap lists the page, with no ignored or untrustworthy tags", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
  expect(xml.match(/<loc>/g)).toHaveLength(1);
  expect(xml).toContain(`<loc>${HOME}</loc>`);
  expect(xml).not.toMatch(/<(lastmod|priority|changefreq)>/);
});

test("structured data describes the site, the app and its author, with absolute URLs", async ({ page }) => {
  await page.goto("/");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks).toHaveLength(1);
  const data = JSON.parse(blocks[0]);
  expect(data["@context"]).toBe("https://schema.org");
  const byType = Object.fromEntries(data["@graph"].map((node: { "@type": string }) => [node["@type"], node]));
  expect(Object.keys(byType).sort()).toEqual(["Person", "WebApplication", "WebSite"]);

  expect(byType.WebApplication).toMatchObject({
    name: copy.meta.name,
    url: HOME,
    description: copy.meta.description,
    applicationCategory: "DeveloperApplication",
    author: { "@id": byType.Person["@id"] },
  });
  expect(byType.WebApplication).not.toHaveProperty("offers");
  expect(byType.WebApplication).not.toHaveProperty("aggregateRating");
  expect(byType.WebSite).toMatchObject({ name: copy.meta.name, url: HOME });
  expect(byType.Person.name).toBe(copy.meta.author);

  // Every URL in it is absolute.
  const urls = JSON.stringify(data).match(/"(url|@id)":"[^"]*"/g) ?? [];
  for (const entry of urls) expect(entry).toMatch(/"(https?:\/\/)/);
});

/** Width and height from a PNG's header (IHDR). */
function pngSize(bytes: Buffer) {
  expect(bytes.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

test("the share image and the Apple touch icon are served at their sizes", async ({ page, request }) => {
  await page.goto("/");
  const ogImage = await meta(page, "property", "og:image");
  expect(ogImage).toMatch(new RegExp(`^${SITE_URL}/opengraph-image\\.png`));
  expect(await meta(page, "property", "og:image:width")).toBe("1200");
  expect(await meta(page, "property", "og:image:height")).toBe("630");
  expect(await meta(page, "property", "og:image:alt")).toContain("Know if your data fits");
  // X reads the same image through the twitter tags.
  expect(await meta(page, "name", "twitter:image")).toBe(ogImage);

  const og = await request.get(new URL(ogImage!).pathname + new URL(ogImage!).search);
  expect(og.headers()["content-type"]).toBe("image/png");
  expect(pngSize(await og.body())).toEqual({ width: 1200, height: 630 });

  const appleHref = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  const apple = await request.get(appleHref!);
  expect(apple.headers()["content-type"]).toBe("image/png");
  expect(pngSize(await apple.body())).toEqual({ width: 180, height: 180 });
});
