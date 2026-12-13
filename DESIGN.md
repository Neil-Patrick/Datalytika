---
name: Datalytika
description: A one-time dataset checker drawn as an exposure record on contact paper, with neutral facts, the user's spec in filter magenta, verdicts in plain words, and charts in one calm blue.
colors:
  contact-paper: "#fafafa"
  paper-panel: "#ffffff"
  paper-inset: "#fafafa"
  paper-raised: "#f4f4f5"
  print-black: "#0b0b0d"
  paper-smoke: "#55525a"
  paper-hairline: "#e5e4e8"
  paper-edge: "#8c8a90"
  filter-magenta: "#b0127f"
  spec-magenta: "#a3106f"
  on-magenta: "#ffffff"
  pass-green: "#15803d"
  warn-amber: "#8a5300"
  fail-red: "#be123c"
  chart-blue: "#257de0"
  chart-orange: "#f47230"
  chart-violet: "#6a4ce2"
  chart-aqua: "#00b894"
  chart-other: "#c4c2c8"
  seq-1: "#cce3fd"
  seq-2: "#84b9f3"
  seq-3: "#338ced"
  seq-4: "#1b64be"
  seq-5: "#0e3d7e"
typography:
  hero:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.75rem, 1.4rem + 6vw, 5.8rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "0.01em"
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.75rem, 1.3rem + 1.6vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.01em"
  ruling:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.12em"
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  lead:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "0.12em"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
rounded:
  chip: "6px"
  control: "10px"
  card: "16px"
  pill: "9999px"
spacing:
  unit: "4px"
  panel-padding: "16px"
  panel-padding-wide: "24px"
  page-gutter: "16px"
  page-gutter-wide: "24px"
  section-gap: "clamp(4rem, 20svh, 10rem)"
  header-height: "4rem"
components:
  button-primary:
    backgroundColor: "{colors.filter-magenta}"
    textColor: "{colors.on-magenta}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.spec-magenta}"
    textColor: "{colors.on-magenta}"
  button-secondary:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.print-black}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  field:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.spec-magenta}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
    height: "44px"
  panel:
    backgroundColor: "{colors.paper-panel}"
    rounded: "{rounded.card}"
    padding: "24px"
  verdict:
    backgroundColor: "{colors.paper-raised}"
    rounded: "{rounded.card}"
    padding: "20px"
  chart-card:
    backgroundColor: "{colors.paper-inset}"
    rounded: "{rounded.card}"
    padding: "20px"
  value-chip:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.print-black}"
    typography: "{typography.data}"
    rounded: "{rounded.chip}"
    padding: "2px 6px"
  privacy-facts:
    textColor: "{colors.paper-smoke}"
    typography: "{typography.body}"
  back-to-top:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.print-black}"
    rounded: "{rounded.control}"
    size: "48px"
---

# Design System: Datalytika

## Overview

**Creative North Star: "The Exposure Record"**

Datalytika reads like a darkroom printer's record card, laid out on contact paper. The file's facts are the print: neutral, exact, set on white panels over a near-white canvas. The user's own requirements are the one filtration colour on the card, filter magenta, so anything the user asked for is visibly different from anything the file contains. Every result is written out in a word (Pass, Warning, Fail; Fits, Fits with warnings, Does not fit), so the verdict reads at a glance, in colour or without it. Missing values in the profile are a hatched bar.

The voice is polished and exact. Modern product polish, quiet neutrals, and one bold accent carry the page; numbers stay precise and nothing is decorative. Tall condensed capitals give headings, the verdict and the headline numbers their weight. The page opens with one persuasive moment (the promise and two ways in, centred) and then becomes a working tool. The site is light only: the dark theme was removed on 2026-12-03, and `color-scheme` is fixed to light.

This system replaced the "Field book" direction (yellow cover band, grid paper, system fonts), which read as plain. It is a sibling to the author's portfolio with its own identity: it does not use the portfolio's teal, its Saira Condensed or IBM Plex type, its notched corners, or its pulse-grid background.

**Key Characteristics:**
- Light only: Contact Paper canvas, white rounded panels with a soft lift.
- Filter magenta only for the user's spec and the one main action on screen.
- Barlow Condensed caps for headings, the verdict and numbers; Manrope for reading; JetBrains Mono only for values from the file.
- Status is never colour alone: always a word. No status icons, no stamps.
- Single-series charts are chart blue; more hues appear only to tell parts of a whole apart.
- Motion is soft and settles: a short loading screen that draws the logo, a breathing glow, panels rising in, sections revealed on scroll, meters filling, small hover lifts, eased page jumps; all still under reduced motion.

## Colors

A near-white neutral record with one filtration colour, three status inks, and a separate, validated set for charts.

### Primary
- **Filter Magenta** (`filter-magenta`): the fill of the one main action at a time ("Load a dataset", then "Set requirements" / "Edit requirements", then "Check fit" inside the popup), the wordmark's "LYTIKA", the logo's verdict column, the short rule above the hero headline, and the progress bar. It carries a soft glow of its own colour.
- **Spec Magenta** (`spec-magenta`): everything the user asked for, written in text: field values (including the chart builder's choices), the "You need" column, column names the user typed, the one magenta word in the headline. Also the focus ring and the primary button's hover fill.

### Neutral
- **Contact Paper** (`contact-paper`): the page canvas.
- **Panel / Panel Inset / Panel Raised** (`paper-panel`, `paper-inset`, `paper-raised`): the three surface steps. Panels hold each part of the tool; inset areas sit inside them (table headers, chart cards); raised surfaces are fields, chips, secondary buttons and the verdict tint.
- **Print Black** (`print-black`): body text and everything the file contains.
- **Smoke Gray** (`paper-smoke`): hints, labels, captions, chart notes and axis text.
- **Hairline** (`paper-hairline`): panel borders, table rules, gridlines, empty tracks behind bars.
- **Edge Gray** (`paper-edge`): control outlines (fields, secondary buttons, the dashed drop zone, badges, stat-tile rules). It meets 3:1 against every surface.

### Status
- **Pass Green, Warn Amber, Fail Red** (`pass-green`, `warn-amber`, `fail-red`): the three verdict states, used for the status words (and the verdict itself), and as solid meter fills. Fail red also draws the missing-value hatching and builder errors. Status colours are never used in charts.

### Charts
Checked with the dataviz palette validator against the white surface (adjacent pairs, including the donut's wrap-around: worst colour-blind ΔE 12.6, worst normal-vision ΔE 23.0).
- **Chart Blue** (`chart-blue`, 4.1:1 on white, 4.0:1 on the Panel Inset chart cards): every single-series mark: bars, histogram columns, lines and their wash, scatter dots. It replaced graphite on 2026-12-03 so charts read as colour, not grey.
- **Parts, in fixed order** (`chart-blue`, `chart-orange`, `chart-violet`, `chart-aqua`): the parts of a whole in the part-to-whole bar and the donut. At most four named parts; the rest fold into **Other** (`chart-other`, light gray, always last).
- **Sequential blues** (`seq-1` to `seq-5`): pivot-table cells, light to dark by count.
- Text inside a coloured fill uses Print Black on blue, orange, aqua, Other and seq 1–3, and white on violet and seq 4–5.

### Named Rules
**The One Filter Rule.** Magenta means "you asked for this" or "this is the next step". It never decorates, never marks status, never colours a fact from the file, and never appears in a chart.

**The Word Rule.** A status is always spelled out; colour only adds to the word. The meter is a solid, continuous bar beside the counts in text. Missing values in the profile keep a single 135° hatch in fail red.

**The One Blue Series Rule.** A chart with one series is Chart Blue, the first hue of the parts order, so it never competes with magenta or the status inks. Chart hues are assigned in fixed order to parts of a whole, never cycled, never generated past four, and never used for text: labels, values and legends stay in the text inks beside a coloured swatch.

**The Contrast Floor.** Every text pair meets 4.5:1 and every control outline 3:1. Check new pairs by calculation before using them; new chart colours go through the palette validator.

## Typography

**Display Font:** Barlow Condensed 600/700 (with Arial Narrow, sans-serif)
**Body Font:** Manrope (with system-ui)
**Data Font:** JetBrains Mono (with ui-monospace)

**Character:** Tall, tight condensed capitals do the shouting, so the body can stay calm and readable; the mono face appears only where text came out of the user's file. All three are self-hosted through next/font, so the browser never contacts a font service.

### Hierarchy
- **Hero** (700, `clamp(2.75rem, 1.4rem + 6vw, 5.8rem)`, line-height 0.95, uppercase, centred): the one page headline, with a single magenta word.
- **Display** (700, `clamp(1.75rem, 1.3rem + 1.6vw, 2.5rem)`, line-height 1, uppercase): the verdict word, the stat-tile numbers (with proportional figures), and the "How it works" and FAQ headings.
- **Headline** (700, 1.5rem rising to 1.875rem, uppercase): panel headings and step titles.
- **Ruling** (600, 1.125rem, 0.12em tracking, uppercase, over a hairline): form group headings and the Visualize sub-sections.
- **Lead** (400, 1.125–1.25rem): the hero sentence, in Smoke Gray, about 42rem wide.
- **Body** (400, 1rem, line-height 1.5, tabular figures): everything else, including chart titles (semibold).
- **Label** (700, 0.75rem, 0.12em tracking, uppercase): table heads, stat-tile labels.
- **Data** (400, 0.75rem mono): dataset values on chips, column names in the profile.

### Named Rules
**The Mono Means File Rule.** JetBrains Mono is reserved for values that came from the dataset. Never use it for UI numbering, labels or decoration.

**The Caps Carry Rank Rule.** Rank comes from the condensed caps and weight, not from piling up sizes: one hero, one display size, one headline size.

## Layout

A single centred column, at most 72rem wide (`max-w-6xl`), with 16px gutters on phones and 24px from 40rem up. The page runs: header, hero, how it works, the tool, the FAQ, then the footer.

- **Header:** the logo and wordmark only.
- **Hero:** fills the first screen below the header, content centred: the magenta rule, the headline, the lead, the two buttons, and the three privacy facts under them.
- **How it works:** a vertical timeline, at most 42rem wide: numbered circles joined by a hairline, each step's card beside its number. Each card has a wordless line illustration (drawn in Figma, `public/illustrations/`, decorative with empty alt) above the text on phones and on the right, 11rem wide, from 40rem. Illustrations use only the system's colours: ink lines, Edge Gray and Hairline, magenta only for what the user asks for, and the status inks, as words and solid bars, for the verdicts.
- **Tool:** one column in task order, nothing sticky: the load panel (the drop zone, then the samples folded behind one toggle, "No file handy? Try a sample", which reads "Try a sample instead" once a file is loaded; the hero's Try a sample opens it); the Set requirements section (heading, a line on what it does, a notice that every field is optional, and the button that opens the popup); the fit report and export, which only appear after a fit check; the dataset summary; then Visualize.
- **Visualize:** chart cards in one column, two from 64rem; cards in a row share its height.
- **Popup:** full screen on phones; from 40rem a centred panel up to 42rem wide with a scrolling body.
- **FAQ:** a centred list at most 48rem wide.
- **Tables** never make the page scroll sideways: wide tables (the column profile, chart tables) scroll inside their own labelled region, with a sticky header and first column.
- **Rhythm:** page sections (hero, how it works, the tool, the FAQ) are about a fifth of a screen apart (`section-gap`, never under 4rem or over 10rem); inside the tool, panels sit 20px apart with 16–24px padding; chart cards 16px apart; fields and groups are spaced 4–28px.

## Elevation & Depth

Depth comes from tonal steps and a soft lift, not heavy shadows. The main action glows in its own colour. A wide radial magenta glow sits behind the header and hero on its own layer and breathes slowly.

### Shadow Vocabulary
- **Panel** (`0 1px 2px rgb(11 11 13 / 0.05), 0 12px 30px -16px rgb(11 11 13 / 0.15)`): every tool panel, the popup, the FAQ list, and chart tooltips.
- **Glow** (`0 8px 24px rgb(176 18 127 / 0.22)`): the primary button, and the drop zone while a file is dragged over it.
- **Hover lift:** chart cards gain the panel shadow when hovered; How it works cards and buttons lift 1–2px.

### Named Rules
**The No Nesting Rule.** A panel never contains another bordered card. Inside a panel, group with a tint (the verdict, chart cards), hairlines (stat tiles, check rows) or spacing. A table keeps its own outline.

## Shapes

Gently rounded throughout, in three steps: 6px chips and badges, 10px controls (buttons, fields, the drop zone, tables, tooltips), 16px panels, the verdict tint and chart cards. Pills (full radius) only for skipped-requirement chips, meter tracks, the scroll indicator and table scrollbar thumbs. Bars start square at their baseline and round only at the data end (4px). Borders are 1px hairlines; the drop zone is a 2px dashed outline that turns solid magenta while dragging.

## Components

Lifted and precise: rounded panels, hairline edges, one glowing action.

### Buttons
- **Shape:** gently rounded (10px), at least 44px tall.
- **Primary:** Filter Magenta fill, white text, the magenta glow; hover darkens to Spec Magenta. Only one is on screen at a time.
- **Secondary:** Panel Raised fill with an Edge Gray outline; hover turns the outline magenta. Chart actions (Show as table, Remove, Add chart, Show more) are secondary.
- **States:** hover lifts 1px, press sinks 1px, disabled is 60% opacity with a not-allowed cursor. Focus is a 2px Spec Magenta ring, 2px out.

### Inputs / Fields
- **Style:** Panel Raised fill, Edge Gray outline, 10px radius, 44px tall; what the user types or picks is in Spec Magenta, semibold.
- **Hover:** the outline darkens to Smoke Gray.
- **Dropdowns:** every dropdown is one custom select-only combobox (ARIA pattern, `ListSelect`): the field style with a chevron on the right, then a white list with the panel shadow, 44px rows, the chosen option in Spec Magenta with a check, the highlighted row tinted with the focus ring. Options can carry an icon (chart types) or be unavailable, dimmed with their reason and skipped by the arrow keys. The list opens in the top layer under the field, or above it when there is more room, so the requirements popup never clips it; Escape closes only the list. An empty choice ("Choose a type") is a muted prompt, not magenta.
- **Error:** a 2px Fail Red outline, plus a Fail Red message under the field that starts with the word "Error:", so it never relies on colour. The chart builder's one error ("Pick two different columns.") sits beside "Add chart" in Fail Red, with the second column marked invalid.

### Panels
- **Corner Style:** 16px.
- **Background:** Panel, with a Hairline border and the panel shadow.
- **Heading:** condensed caps headline.
- **Padding:** 16px, 24px from 40rem.

### Requirements Popup
A native `<dialog>` opened with `showModal()`: the browser traps focus, Esc closes it and the page behind is inert and does not scroll. White, with a Hairline border and the panel shadow from 40rem; a 40% Print Black backdrop. It rises in like a panel. "Close" sits top right; "Check fit" is the popup's primary button, and a valid check closes it and moves focus to the report heading.

### Chips
- **Value chip:** Panel Raised, 6px radius, JetBrains Mono: a value from the file.
- **Type badge:** outlined in Edge Gray, 6px radius, small semibold text.
- **Skipped-requirement chip:** dashed Edge Gray pill, Smoke Gray text.

### Verdict and Meter (signature)
The verdict is a borderless Panel Raised tint inside the report: the verdict in display caps in its status colour, the counts in words, a thin meter, and the next step. No icon, no stamp. The meter is one continuous rounded bar split into solid parts (pass, warn, fail), each as wide as its share of the checks, with no gaps. Each check row's result is just the word (Pass, Warning, Fail) in its status colour. Meters and bars are decorative twins of numbers printed beside them and are hidden from screen readers.

### Profile Visuals
Stat tiles are open (a hairline above, no box) with the label in small caps and the number in display caps. Missing values show as a hatched Fail Red bar on a Hairline track under the count; the most common values show neutral share bars under each value.

### Charts
Custom SVG and HTML, no chart library. Each chart is a `<figure>` on a borderless Panel Inset card: the title as its caption (semibold body), a "Show as table" toggle, the chart, then notes in Smoke Gray on what it leaves out (missing values, values of the wrong type, "Other", sampling).
- **Forms:** histogram, horizontal bars (labels wrap; negative values grow left of a zero line), part-to-whole bar, donut (total in the centre, every share in the legend), line over time, scatter, and a shaded pivot table.
- **Marks:** bars 20px thick, 2px gaps between columns, blocks and slices; lines 2px; dots 4px radius with a white ring; the line's last point marked. Gridlines are Hairline, axis text Smoke Gray, at most about five ticks. A soft blue wash sits under count and total lines only.
- **Labels:** every bar prints its value; part blocks print their share inside when it fits. Axis labels thin out instead of colliding. Chart numbers show at most 2 decimals; the table view keeps 4.
- **Interaction:** a tooltip (value first, label after) on hover, and an arrow-key cursor on the focused chart that announces each value through a polite live region. Hit areas are at least 24px, larger than the marks.
- **Accessibility:** the chart is `role="img"` named by its title; the table view holds every number; part identity is in the legend and the table, never colour alone.

### Logo
"Checked sheet" (`src/components/Logo.tsx`, drawn in Figma, page "Logo"): a 3×3 data grid on a 64-unit square, cells 15 units with 2-unit rounded outlines (radius 2.5), 4.5 units apart. The first two columns are empty Print Black outlines; the last column is the verdict, in Filter Magenta: a solid cell (fit), a hatched cell (warning) and a cross-hatched cell (not fit). The grid takes the current text colour, so it follows the wordmark. It always sits beside or above the wordmark (gap 10px at 32px, the header and footer size; 96–128px on the loading screen) and is decorative there (`aria-hidden`), since the wordmark carries the name. Don't use it below 24px; the favicon (`src/app/icon.svg`) is its small form: a 2×2 sheet with one solid and one hatched cell, its outlines white in a dark browser tab.

### Loading Screen
On every full load the page opens behind a plain Paper screen showing the logo with the wordmark under it (`src/components/intro/`). An inline script in `<head>` decides before the first paint (`src/lib/intro.ts`), so the page never flashes first. About 1.85s, all CSS: the six grid cells trace in one after another (70ms apart), the verdict column pops in (fit, warning, not fit, 150ms apart), the wordmark rises, then the screen fades (350ms) and the first sections rise in as it clears. A click, tap or key press skips it with a 200ms fade (not a held-down key, so a refresh shortcut still held as the page loads, or a lone modifier); the page can't scroll while it shows; a safety net ends it 2.6s after navigation. It never plays with reduced motion or without JavaScript, shows no invented progress or numbers, is hidden from assistive technology, and writes nothing to storage.

### Loading Bar
Every file load shows the magenta progress bar under the status line filling to 100% before the results appear (`src/lib/loadingBar.ts`, `src/hooks/useLoadingBar.ts`). It never runs ahead of the real progress (the worker's phases mapped onto one bar), takes at least 1s to fill so an instant file still shows it, then holds full for 150ms; it adds at most about 1.15s to a load and nothing beyond the hold to one already slower than that. The status line names the phase under the bar. No percentage is shown in text, since the phase weights are rough. With reduced motion the bar shows only the real progress and the results appear at once.

### Navigation and Shell
A slim header with only the logo and the wordmark in condensed caps, DATA then a magenta "LYTIKA". Under the hero buttons, three privacy facts ("In your browser", "No uploads", "Nothing saved") sit in one row, each with a small line icon, split by hairlines from 40rem and wrapping on phones; no pill, no glowing dot. The footer carries the logo and wordmark, the full privacy sentence with a lock icon, the copyright line, and a Contact list (email, LinkedIn, portfolio) with icons; each label has a 1px Edge Gray underline that grows into a 2px Spec Magenta one from the left on hover or keyboard focus. There is no other navigation; the hero's two buttons lead into the tool.

### Back to Top
A 48px secondary-style button, fixed bottom right, with the panel shadow and an up arrow; its accessible name is "Back to top". It rises in once the visitor is past halfway down the page and is hidden (and out of the tab order) above that. It glides to the top, then moves focus to the headline. The footer leaves room under its links so the button never covers one.

### Scroll Indicator
The page has no scrollbar of its own. While it scrolls, a 6px rounded Edge Gray thumb shows on the right edge, 3px in: its length is the visible share of the page and it follows the position; it fades out 1s after scrolling stops (200ms fade, none with reduced motion). It is decorative: no pointer events, hidden from assistive technology, not draggable. Scrolling tables keep a slim scrollbar (a 6px rounded Edge Gray thumb on a clear track, Smoke Gray on hover) so it stays visible that they scroll sideways; Firefox gets `scrollbar-width: thin` in the same colours. Never set `scrollbar-width` or `scrollbar-color` where the webkit styles should apply: Chromium then ignores them.

### FAQ
A white list of native `<details>` rows separated by hairlines, each with a chevron that turns when open (kept level with a wrapped question's first line); rows are at least 64px tall with 20px padding, questions are semibold at 1.125rem and on hover turn magenta-ink on a light tint while the chevron nudges right, answers are Smoke Gray prose with relaxed line height. Keyboard and screen readers get the browser's own disclosure behaviour.

### Motion
One easing curve (`cubic-bezier(0.2, 0.8, 0.2, 1)`). The loading screen draws the logo and fades to the page in about 1.85s (see Loading Screen). Panels and the popup rise in (600ms, opacity and 12px); sections rise in once as they scroll into view (opacity and 24px over 600ms, each item 80ms after its neighbour: the How it works heading and steps, the load panel, the FAQ heading, card and rows, which start only 8px low, and the footer; whatever is on screen at load shows at once, and nothing is hidden without JavaScript); the meter fills from the left (900ms); the hero glow breathes (8s); buttons, toggles and chart highlights ease over 150–200ms. Hover effects are decorative, never needed to use anything: chart and How it works cards lift 2px (the step number fills Print Black, not magenta), sample buttons slide in an arrow, table rows and FAQ rows tint, footer underlines grow, the privacy-fact icons lift. The page's own jumps (Back to top, the hero buttons, the jump to a new report, a new chart) glide with ease-in-out over 600–1400ms by distance; wheel, touch and keyboard scrolling are never altered, and any of them cancels a jump. Every animation ends on the resting look, and reduced motion removes the loading screen, durations, delays, the scroll reveal and every hover movement, and makes page jumps instant.

## Do's and Don'ts

### Do:
- **Do** write everything the user asked for in Spec Magenta and everything the file contains in neutral ink.
- **Do** spell out every status in a word; a bar or meter always sits beside its number in text.
- **Do** keep one Filter Magenta button on screen at a time.
- **Do** draw single-series charts in Chart Blue, and give every chart a table view and notes on what it leaves out.
- **Do** check new colour pairs by calculation: 4.5:1 for text, 3:1 for control outlines; run new chart colours through the validator.
- **Do** end every animation on the resting look and let reduced motion show it at once.

### Don't:
- **Don't** use magenta for status, decoration, charts, or anything from the file.
- **Don't** add status icons, stamps or hatched swatches to results; the word is the mark.
- **Don't** use status colours in charts, or chart hues for text.
- **Don't** use JetBrains Mono outside dataset values.
- **Don't** put a bordered card inside a panel.
- **Don't** bring back a dark theme, the sticky report, the hero example card, or the pill privacy badge without discussing it.
- **Don't** scroll-jack the wheel or touch, or make hover the only way to reach anything.
- **Don't** reuse the portfolio's teal, Saira Condensed, IBM Plex, notched corners or pulse-grid background.
- **Don't** bring back the Field book's yellow band, grid paper or system-font-only type.
- **Don't** add eyebrow or kicker labels above headings, gradient text, or one-sided border stripes on rounded boxes.
