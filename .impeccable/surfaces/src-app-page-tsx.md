---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/components/DatasetChecker.tsx","src/components/FitReportView.tsx","src/components/ProfileView.tsx","src/components/RequirementsForm.tsx","src/components/FileDropZone.tsx","src/components/SamplePicker.tsx","src/components/ExportButtons.tsx"]
---

## Scope

The single tool page:
- a hero with "how it works"
- load, requirements, fit report, export and profile

**Mode:** Operate for the tool. The hero is the page's one persuasive moment.

**Build:** code-led, since there's no image generation here.

**What changed:** this replaces the Field book direction (2026-12-01). On 2026-12-02 the user found the Field book build too plain next to their portfolio and asked for a modern, dark-first sibling with its own identity.

## Audience and job

The two audiences are in PRODUCT.md. They load one file, say what they need, and leave knowing whether it fits and what to fix. The voice is a friendly guide that stays exact about numbers.

## Constraints

Everything in CLAUDE.md still applies:
- tokens only in `src/app/globals.css` `@theme`
- fonts self-hosted through `next/font`; no third-party requests
- WCAG AA, 44px targets, and status shown as icon plus word
- no page-level horizontal scroll
- reduced motion respected
- no motion library; CSS and small vanilla code only

**Dark is the default theme.** Light follows `prefers-color-scheme: light`.

The portfolio (pajadan-portfolio.vercel.app) sets the craft bar, not the look. Don't reuse its teal, Saira Condensed, IBM Plex, notched corners, or pulse-grid background.

## Memorable moment

Your spec in magenta against neutral facts, plus hatching wherever the file is off target. The verdict meter, the check table and the missing-value bars all read at a glance, even without colour.

## Unresolved

Nothing open. Resolved on 2026-12-02:
- The hero headline, lead, buttons, example caption and step wording were approved by the user verbatim (src/content/copy.ts).
- The stamp words ("Accepted" / "Accepted with notes" / "Rejected") stay.
- Finish review: the user declined the open steps row and the larger hero proof card.

## Direction contract

THESIS: A polished modern tool whose verdict you can read at a glance. Your requirements glow in magenta, everything the file contains stays neutral, and hatching marks every place the data misses the target. This surface refuses both the flat "basic HTML" look and the generic grey SaaS dashboard.

OWN-WORLD:
- **Palette:** a near-black neutral canvas (#0b0b0d), with inner-lit surfaces in rounded panels (16px cards, 10px controls). A soft magenta radial glow sits behind the hero.
- **Type:** tall Barlow Condensed uppercase for headings, the verdict, numbers and stat tiles. Manrope for body text. JetBrains Mono only for dataset values.
- **Magenta** (#ff4fc8 dark / #b0127f light) is used only for your spec and the one main action.
- **Status:** green, amber and red, each paired with an icon and a word. Warnings are single-hatched, fails cross-hatched, and missing values are hatched bars.
- **Light theme:** near-white canvas, white panels, deeper magenta.

STORY: The visitor sees a bold promise and a real verdict in the hero, plus three steps. They load a file or try a sample, type what they need (it appears in magenta), and read a verdict whose meter shows pass, warn and fail at a glance. They scan the check table and the column bars for what's off, download the report, and leave.

FIRST VIEWPORT:
- A slim header: the wordmark (condensed caps, "LYTIKA" in magenta) and a "Runs in your browser · nothing uploaded" pill with a live green dot.
- **Hero:**
  - left: a 3rem magenta rule, then the condensed uppercase headline up to about 5.8rem with one magenta word, then the lead sentence, then "Load a dataset" (primary, magenta with glow) and "Try a sample"
  - right: a rounded verdict proof card with the hatched pass, warn and fail meter
- **Below the hero:** a three-step row, then the tool.
- **Tool on desktop:** a 5/7 split, with load and requirements on the left and the fit report and export on the right; the profile spans the full width beneath.
- **Tool on phones:** one column in task order, with checks stacked as labelled blocks.
- **Primary action:** "Load a dataset" in the hero. Once a dataset is loaded, it's Check fit.

FORM: A user-directed fusion of two challengers from the bolder re-roll:
- digital-design-canon-monochrome-product-marketing, for the polish, rounded panels, radial glow and rise motion
- operate-b-exposure-record-zone-sheets, for the condensed caps and hatching

The accent is magenta. seed:a231d814cdf54b69

Raises:
- Monochrome product page: claim and proof. The hero shows a real verdict instead of describing one.
- Exposure record: hatching means "off target", so the verdict reads without colour.
- Timetable slide rack (declined): rank is carried by weight and case, not just size.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
