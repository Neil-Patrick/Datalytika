# Datassentials

Check a dataset in your browser. Datassentials profiles a file and tells you whether it fits your project. You load a CSV, TSV, or JSON file, say what you need from it, and get a verdict with a reason for every check. Your data never leaves your device.

**Live site:** https://datassentials.vercel.app

## What it does

1. **Load a file**: drop it, choose it, or open "Try a sample" and pick one of three sample datasets.
2. **Say what you need** in the Set requirements section, which opens the requirements popup. Every field is optional, and the step can be skipped:
   - a minimum number of rows
   - required columns
   - expected column types
   - the most missing values allowed, overall and per column
   - the biggest class imbalance you'll accept for a target column
   - whether duplicate rows are allowed
3. **Get a fit report** after a fit check (the report and export appear only then): the verdict is *Fits*, *Fits with warnings*, or *Does not fit*.
   - Each check shows what you asked for, what the file contains, and the result.
   - Status is always shown with an icon and a word, never by color alone.
4. **Read the dataset profile**: row, column, duplicate and missing-cell counts. Each column gets:
   - an inferred type
   - numeric statistics or a date range
   - its most common values
   - example values, plus examples of values that don't match the type
5. **Download the report** as Markdown or JSON, once a fit check has run.
6. **Visualize the data**:
   - suggested charts, one per suitable column: a histogram for numbers, a part-to-whole bar or a bar chart for categories, a line over time for dates
   - a builder for more: bar, part-to-whole bar, pie, histogram, line over time (count, total or average), scatter, and pivot table
   - every chart has a table view and notes on the rows it leaves out

A short FAQ at the bottom of the page answers common questions with the app's real limits. The footer has the author's contact links, and a Back to top button appears once you're halfway down the page.

## Privacy model

Your data never leaves your device. This is guaranteed by how the app is built, not just promised:

- **No server processing.** Files are read and analyzed entirely in the browser, in a Web Worker. The app has no API routes, no database, and no accounts.
- **Charts are computed in the same worker.** After analysis the worker keeps the parsed table in its own memory so it can answer chart queries; only small aggregated results (counts, bins, averages, at most 2,000 scatter points) come back to the page.
- **No uploads.** No request carries file contents. The UI tests check that analyzing, charting and exporting make no requests outside the site. Loading a sample fetches a static file from the site itself.
- **Nothing persisted.** There's no localStorage, IndexedDB, cookies, or URL parameters for data. **Clear**, or loading another file, stops the worker and releases the dataset, the report, the form, and every chart.
- **No third-party scripts**, analytics, or error reporting.
- **The browser enforces it too.** Every response carries a Content-Security-Policy (set in `next.config.ts`) whose `connect-src 'self'` blocks any request to another site, so even a bug or a compromised dependency couldn't send data away. The policy also blocks plugins, framing and `<base>` changes, and other headers turn off MIME sniffing and unused device features (camera, microphone, location). Scripts still allow inline code, because Next.js's own inline scripts need it unless every page is rendered on the server. The UI tests check the headers and run a full check under the policy with no violations.
- **Values are shown as text only**, never as HTML.
- **Exports are safe to open in spreadsheets.** In the Markdown export, values starting with `=`, `+`, `-`, `@`, a tab, or a carriage return get a leading `'`. The JSON export keeps values exact.

## Supported formats and limits

| | |
|---|---|
| Formats | CSV and TSV (the delimiter is detected among `,` `;` tab `\|`), and JSON as an array of objects |
| Size limit | 50 MB. Larger files get a clear message and aren't read. |
| Encoding | UTF-8 (a BOM is accepted) |
| JSON | Columns are the union of all keys, in the order first seen. A missing key counts as a missing value. Nested objects or arrays are kept as text and noted. |
| File structure | Blank and duplicate headers are renamed, short rows are padded, and long rows add columns. Each fix is reported as a file structure note. |

Speed depends on the device. As one measurement on the developer's machine in Chromium, a 45 MB CSV took about 6 seconds.

### Analysis rules

The rules are documented in the code, and every rule has unit tests.

- **Missing values** ([src/lib/missing.ts](src/lib/missing.ts)): a value is missing if it is empty, whitespace only, JSON `null`, or exactly one of `NA`, `na`, `N/A`, `n/a`, `null`, `NULL`, `Null`, `NaN` or `nan`. Matching is case-sensitive, so `Na` (sodium) stays a value.
- **Types** ([src/lib/infer.ts](src/lib/infer.ts)): integer, decimal, boolean (`true`/`false`/`yes`/`no`), date (ISO formats only), categorical, text, mixed, or empty.
  - A column gets a type when at least **95%** of its non-missing values match it.
  - `0` and `1` stay integers.
  - Slash dates like `01/02/2024` are treated as text, because they're ambiguous.
- **Statistics:**
  - The standard deviation is the sample standard deviation (n−1), which matches pandas.
  - The median is exact.
  - Duplicate rows follow pandas `duplicated().sum()` rules: missing values count as equal.
- **Exactness:** the profile and the fit report are never sampled or estimated; every count covers the whole file.
- **Charts** ([src/lib/charts.ts](src/lib/charts.ts)):
  - Every chart says how many rows it is based on, and how many it left out as missing or of the wrong type.
  - Bar charts show the 12 most common values, and part-to-whole charts the 4 most common, with the rest combined as "Other".
  - A scatter plot with more than 2,000 points draws a random sample (fixed seed, so it is repeatable), and says so on the chart.
  - Chart labels round to 2 decimals; each chart's table view keeps 4.
  - Integer columns where almost every value is different (at least 95%) look like IDs, so they get no suggested chart.

## Sample data

The three samples in [public/samples/](public/samples/) are **synthetic**. Every value is made up by [scripts/generate-samples.mjs](scripts/generate-samples.mjs) from a fixed seed, so rerunning it produces identical files. The unit tests check each file against the description shown on the page.

```bash
node scripts/generate-samples.mjs
```

## Stack

- [Next.js](https://nextjs.org) 16 (App Router, Turbopack), React 19, TypeScript (strict)
- Tailwind CSS v4, with design tokens in [src/app/globals.css](src/app/globals.css); fonts self-hosted through `next/font`
- [Papa Parse](https://www.papaparse.com) for CSV and TSV, and the native `JSON.parse` for JSON
- Vitest for unit tests and Playwright for end-to-end tests
- Hosted on Vercel

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run test` | Unit tests (Vitest) for the analysis engine, parsing, requirements, export, and samples |
| `npm run test:ui` | End-to-end tests (Playwright, Chromium, desktop and Pixel 7) against a production build on port 3100 |

The first time you run the UI tests, install the browser with `npx playwright install chromium`. The UI tests include layout checks at 320–1440px (no sideways scroll, 44px touch targets), keyboard order and focus rings, reduced motion, and screenshots saved to `test-results/screenshots/`.

## Deploying

The app is a static page with no server code and no environment variables to set, so it deploys to Vercel as a standard Next.js project:

1. Import the repository in Vercel. It detects Next.js automatically.
2. Deploy. No settings or secrets are needed.

The site's public address comes from Vercel itself (see SEO below), so adding a custom domain later needs no code change, only a redeploy.

## SEO

Search engines and link previews get everything from static files built with the page:

| What | Where |
|---|---|
| Title, description, canonical link, Open Graph and X tags | `metadata` in `src/app/layout.tsx`; the text is `copy.meta` in `src/content/copy.ts` |
| `/robots.txt` (everything may be crawled) and `/sitemap.xml` (the one page) | `src/app/robots.ts`, `src/app/sitemap.ts` |
| Structured data: schema.org `WebSite`, `WebApplication` and the author as `Person`, as one JSON-LD graph | `StructuredData` in `src/app/page.tsx` |
| Link-preview image (1200×630) and its alt text; Apple touch icon (180×180) | `src/app/opengraph-image.png`, `opengraph-image.alt.txt`, `apple-icon.png` |

- **The site's address** is `SITE_URL` in `src/lib/site.ts`. On Vercel it's built from `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets on every build to the production domain (the custom domain once there is one). Preview deployments use it too, so search engines only ever see one canonical address. Locally it's `http://localhost:3000`.
- **Deliberately left out:** FAQ structured data (Google stopped showing FAQ rich results for all sites in May 2026), prices and ratings in the structured data (there are none to state), and `lastmod`, `priority` and `changefreq` in the sitemap (Google ignores the last two, and a build date in `lastmod` would claim a change on every deploy).
- **Regenerating the preview image and icon** after a design or copy change: `npm run build && npm run start -- -p 3100`, then `node scripts/render-og.mjs`. It draws them from the built site, so the fonts, logo and colours are the real ones.

### After the first deploy

Only the site's owner can do these:

1. **Google Search Console:** add the site as a property (a Domain property if you have a custom domain, otherwise a URL-prefix property for the `.vercel.app` address), verify it, then submit `https://<your-domain>/sitemap.xml` under Sitemaps. Use URL Inspection on the home page and choose Request indexing to speed up the first crawl.
2. **Bing Webmaster Tools** (also feeds DuckDuckGo and Yahoo): sign in and import the site from Search Console.
3. **Check the link preview** by pasting the address into LinkedIn's Post Inspector or a chat app.
4. **Update "Live site"** at the top of this README.

Indexing usually takes a few days after the sitemap is submitted.

## Project structure

```
src/
  app/          page, layout, design tokens (globals.css), robots, sitemap, preview image and icons
  components/   UI: drop zone, requirements popup, fit report, profile, export, Visualize, FAQ
    intro/      the loading screen
    charts/     the chart components (SVG and HTML), their frame and scales
  content/      all UI text (copy.ts) and sample metadata
  hooks/        useAnalysisWorker: one worker per file, which also answers chart queries
  lib/          analysis engine: pure TypeScript, no React
    parse/      CSV/TSV/JSON parsing and header and row normalization
  workers/      the Web Worker and its message types
e2e/            Playwright tests and fixtures
public/samples/ generated sample datasets
public/illustrations/ How it works illustrations (drawn in Figma)
scripts/        sample generator, preview image and Apple icon renderer
```

## Key decisions

- **Everything runs in the browser.** It's the simplest way to make the privacy promise true by construction: there's no server that could ever receive data.
- **Parsing runs in a Web Worker.** It keeps the page responsive on large files and shows progress. Every load shows the progress bar filling to 100% (at least about a second, so even an instant file shows it; never ahead of the real progress) before the results appear, except with reduced motion. Each file gets a fresh worker. After the profile is shown the worker stays alive, holding the parsed table for charts; it is terminated on Clear or when a new file is loaded. That's how cancelling and freeing memory work. If the worker runs out of memory after the profile is shown, the profile stays and only the charts stop, with a message.
- **The engine is pure functions.** Rows go in and a profile and report come out, deterministic and independent of the UI. That makes every metric unit-testable in Node.
- **The fit check runs on the profile, not on the raw rows.** Requirements are evaluated on the page from the profile alone; only the worker holds rows, for charts.
- **Charts are custom SVG and HTML in TypeScript, with no chart library.** The charts only need counts, bins and averages, which the existing engine computes. Python (pandas, matplotlib) would need either a server, which breaks the privacy model, or Pyodide, a download of tens of megabytes that renders charts as images, which are hard to make accessible. The colours follow a validated colour-blind-safe set: chart blue for single series, four hues for parts of a whole.
- **Exact over fast:**
  - Every count covers the whole file.
  - Duplicate detection uses a hash per row, then confirms matches with an exact comparison.
  - The per-cell code avoids string-keyed `Map` and `Set` lookups, which are slow in Chromium. Reworking those paths cut a 45 MB file from about 39 s to about 6 s on the developer's machine.
- **Explicit missing-value and type rules,** each defined in one place, with a documented threshold, so results are predictable and explainable.
- **Accessibility built in:**
  - semantic tables and fieldsets
  - full keyboard access, including the drop zone
  - status announced through live regions
  - 44px targets and WCAG AA contrast
  - every chart has a table view, keyboard reading of each value, and a text summary of what it leaves out
  - reduced motion respected
- **Design:** "The Exposure Record", light only. Your requirements are always in magenta and what the file contains stays neutral; every result is written out in a word, so the verdict reads at a glance even without colour. Fonts (Barlow Condensed, Manrope, JetBrains Mono) are self-hosted, and motion stops under reduced motion. Each full load opens with a short loading screen (about 1.85s) that draws the checked-sheet logo; a click or key press skips it, and it never plays with reduced motion. Motion is CSS, with three small scripts: the page's own scroll jumps (Back to top, the hero buttons, a new report or chart) glide over 600–1400ms by distance and are cancelled by any wheel, touch or key input; sections rise in once as they scroll into view; and the page's scrollbar is replaced by a slim bar that shows only while scrolling. Normal scrolling is never altered. The full system is in [DESIGN.md](DESIGN.md).
