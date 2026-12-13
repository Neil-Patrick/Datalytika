# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, served by the same flow:

- **Data and ML practitioners**: analysts and ML people who have just received a dataset and need to know quickly whether it is usable for a model or an analysis, before investing time in it.
- **Non-specialists with a CSV**: people handed a spreadsheet export (operations staff, researchers, students) who want a clear read on the data's quality without knowing pandas terminology.

The job for both: load one file, optionally say what they need from it, and leave knowing whether it fits and what is wrong with it. It is a one-time check, not a workspace they return to.

## Product Purpose

Datalytika is a one-time dataset checker. A user loads a CSV, TSV, or JSON file (an array of objects). They can state requirements, and they get a dataset profile plus a fit report. Success means the user can decide, in one sitting, whether to use the dataset, fix it, or reject it, and can take a written report away with them.

## Positioning

**The fit check leads.** Most tools profile a dataset. Datalytika judges it against what the user says they need: minimum rows, required columns, expected column types, missing-value limits, target class balance, and duplicates. The result is a Fits / Fits with warnings / Does not fit verdict, with a reason for every check.

**Privacy is the trust guarantee underneath.** Files are parsed and analyzed entirely in the browser, in a Web Worker. Nothing is uploaded, stored, or logged. Clear releases everything.

## Operating Context

- The user arrives with a file already in hand, from a colleague, a download, or an export, usually just before starting a modeling or analysis task.
- They use it on desktop with real files of up to 50 MB, and on mobile for small files.
- What they take away: a Markdown or JSON export of the profile and fit report, which they may paste into notes, tickets, or share with whoever provided the data.
- There are no accounts and no history. Each visit is a single session.

## Capabilities and Constraints

- **Formats**: CSV and TSV (Papa Parse, delimiter auto-detected), and JSON as an array of objects. XLSX is a stretch goal and not approved.
- **Size**: 50 MB file limit, with a clear message when exceeded.
- **Profile**: row and column counts, duplicate rows, and missing cells overall and per column. Each column gets an inferred type (integer, decimal, boolean, date, categorical, text, mixed, empty) with a documented 95% threshold, numeric stats (min, max, mean, exact median, sample std n−1), date range, top values, and examples.
- **Missing values**: empty, whitespace-only, and the exact tokens NA, na, N/A, n/a, null, NULL, Null, NaN, nan. Defined in one place.
- **Requirements**: all optional. Any fail gives "Does not fit"; otherwise any warning gives "Fits with warnings". File structure problems become a warning check.
- **Export**: Markdown, where formulas are neutralized and values are shown as code, and JSON, where values are exact. Both are built in the browser.
- **Hard constraints**: no uploads, no persistence (no storage, cookies, or URL parameters holding data), values are rendered as text only, no third-party scripts, and heavy work runs off the main thread with visible progress. Estimates are never shown as exact.
- **Stack**: Next.js 16 App Router, TypeScript strict, Tailwind CSS v4, hosted on Vercel. Design tokens live in `src/app/globals.css` `@theme`.
- **Undecided**: the visual direction, which will be chosen from proposed options before styling; sample datasets, which must be generated or public domain with the source noted; and the deploy URL.

## Brand Commitments

- **Name**: Datalytika.
- **Voice**: a friendly guide. It is warm and explains what a finding means and what to do next, while staying exact about numbers and never overstating. Statuses are always given as words, never conveyed by color alone.

## Evidence on Hand

- There are no testimonials, users, usage numbers, benchmarks, or press. Do not invent any. Use clearly marked placeholders if content is ever needed.
- Real, demonstrable facts: a test suite (about 500 unit tests and Playwright end-to-end tests), and a measured parse of a 45 MB file in about 6 s in Chromium on the developer's machine. That timing comes from one machine and is not a general guarantee.
- Test fixtures are in `e2e/fixtures/`. Sample datasets don't exist yet; they are planned for `public/samples/`.

## Product Principles

1. **The verdict answers the question.** The user came to learn "can I use this?" Lead with the answer and its reasons, with details one step away.
2. **Their data stays theirs.** Every feature must work without the data leaving the browser or outliving the session.
3. **Explain, don't just measure.** Every number or status should say what it means for the user's goal, in words a non-specialist can follow.
4. **Exact or labeled.** Never present an approximation as exact, and never hide an edge case the engine found.
5. **One sitting, one takeaway.** Load, check, export, done. No setup, accounts, or return visits required.

## Accessibility & Inclusion

The standard is WCAG 2.x AA:

- semantic HTML and full keyboard access, including the file drop zone
- visible focus and 44px touch targets
- pass, warn, and fail always shown with an icon and text
- processing status and results announced in an aria-live region
- real table markup for data tables
- respect for `prefers-reduced-motion`
- no horizontal page scroll at any width
