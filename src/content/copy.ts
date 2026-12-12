import type { AnalysisPhase } from "@/lib/analyze";
import { formatCount } from "@/lib/format";
import { CATEGORICAL_MAX_DISTINCT, MAX_FILE_BYTES, TYPE_THRESHOLD } from "@/lib/limits";
import { MISSING_TOKENS } from "@/lib/missing";
import type { CheckStatus, ColumnType, SourceFormat, ValueKind, Verdict } from "@/lib/types";

/** UI strings. Keep user-facing text here, not in components. */

const maxMb = Math.round(MAX_FILE_BYTES / (1024 * 1024));

export const copy = {
  /** What search results, browser tabs and link previews show (src/app/layout.tsx). */
  meta: {
    name: "Datassentials",
    title: "Datassentials: Check CSV and JSON datasets in your browser",
    description:
      "Check a CSV, TSV or JSON file in your browser: profile its columns, types and missing values, and get a clear fit verdict. Nothing is uploaded or saved.",
    author: "Neil Patrick Pajadan",
  },
  page: {
    /** The wordmark splits around the magenta "ss". */
    wordmark: { before: "Data", mark: "ss", after: "entials" },
    /** The privacy facts under the hero buttons. */
    facts: { browser: "In your browser", uploads: "No uploads", saved: "Nothing saved" },
    privacy: "Your file stays on this device. Nothing is uploaded or saved.",
    copyright: "© 2026 Neil Patrick Pajadan",
    /** The floating button's accessible name. */
    backToTop: "Back to top",
    contact: {
      heading: "Contact",
      links: [
        { kind: "email", label: "neilpatrick.dev@gmail.com", href: "mailto:neilpatrick.dev@gmail.com" },
        { kind: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/neil-patrick-pajadan/" },
        { kind: "portfolio", label: "Portfolio", href: "https://pajadan.is-a.dev/" },
      ],
    },
  },
  /**
   * FAQ. Every answer describes current behaviour; the numbers and the
   * missing-value list come from the engine's own constants.
   */
  faq: {
    heading: "Frequently asked questions",
    items: [
      {
        question: "Is my file uploaded anywhere?",
        answer:
          "No. Your browser reads and analyzes the file on this page. Its contents are never sent to a server, and the site runs no analytics or third-party scripts.",
      },
      {
        question: "Is anything saved?",
        answer:
          "No. Nothing goes into cookies, local storage or the address bar. Press Clear or close the tab and the data is gone.",
      },
      {
        question: "Which files can I check?",
        answer: `CSV, TSV and JSON, up to ${maxMb} MB. JSON should be a list of objects, one per row. Excel files aren't supported yet.`,
      },
      {
        question: "What counts as a missing value?",
        answer: `An empty cell, a cell with only spaces, or exactly one of: ${MISSING_TOKENS.join(", ")}. Values like 0, -, None or ? count as real values.`,
      },
      {
        question: "How are column types decided?",
        answer: `A column gets a type (integer, decimal, boolean or date) when at least ${Math.round(TYPE_THRESHOLD * 100)}% of its non-missing values match it. Text with at most ${CATEGORICAL_MAX_DISTINCT} distinct values, and no more than half of them distinct, is categorical; other text is text. Anything else is mixed.`,
      },
      {
        question: "What do the three verdicts mean?",
        answer:
          "Each requirement you set becomes a check that passes, warns or fails. Any failure means Does not fit. No failures but a warning, such as a column that only matches when you ignore upper and lower case, means Fits with warnings. All passing means Fits.",
      },
      {
        question: "Can I keep the results?",
        answer:
          "Yes. After a fit check, download them as Markdown or JSON. Both include the dataset profile and the fit report.",
      },
    ],
  },
  hero: {
    /** The headline splits around the one magenta word. */
    headline: { before: "Know if your data ", mark: "fits", after: " before you build on it." },
    lead: `Load a CSV, TSV or JSON file, say what you need, and get a clear verdict with a reason for every check. Your file never leaves this device.`,
    load: "Load a dataset",
    sample: "Try a sample",
    stepsHeading: "How it works",
    steps: [
      { title: "Load a file", body: `Drop it in or try a sample. CSV, TSV or JSON up to ${maxMb} MB.` },
      { title: "Say what you need", body: "Rows, columns, types, missing values, class balance, duplicates." },
      { title: "Get a verdict", body: "Fits, fits with warnings, or does not fit, with every reason." },
    ],
  },
  dropZone: {
    label: "Load a dataset",
    hint: `Drop a CSV, TSV, or JSON file here, or choose one. Up to ${maxMb} MB; JSON should be a list of objects.`,
    dragActive: "Let go to check this file",
    button: "Choose file",
  },
  status: {
    phase: {
      reading: "Reading the file…",
      parsing: "Parsing rows…",
      profiling: "Profiling columns…",
      duplicates: "Checking for duplicate rows…",
    } satisfies Record<AnalysisPhase, string>,
    progressLabel: "Analysis progress",
    done: (fileName: string, rows: number, columns: number) =>
      `Analyzed ${fileName}: ${formatCount(rows)} ${rows === 1 ? "row" : "rows"}, ${formatCount(columns)} ${
        columns === 1 ? "column" : "columns"
      }.`,
    cleared: "All cleared. Nothing from that file is kept.",
  },
  errors: {
    unsupportedFormat: "We can't read this type of file. Try a .csv, .tsv, or .json file.",
    tooLarge: (sizeBytes: number) =>
      `This file is ${(sizeBytes / (1024 * 1024)).toFixed(1)} MB, over the ${maxMb} MB limit. Try a smaller file or a sample of the rows.`,
    workerCrashed:
      "The analysis stopped unexpectedly. The file may be too large for this device's memory. Try a smaller file.",
    workerUnavailable: "This browser could not start the analysis. Try a recent version of Chrome, Firefox, Safari, or Edge.",
    multipleFiles: "One file at a time: we checked the first one.",
  },
  profile: {
    summaryHeading: "Dataset summary",
    file: "File",
    format: "Format",
    size: "Size",
    delimiter: "Delimiter",
    rows: "Rows",
    columns: "Columns",
    duplicateRows: "Duplicate rows",
    missingCells: "Missing cells",
    issuesHeading: "File structure notes",
    issueRows: (rows: number[]) => `Rows: ${rows.join(", ")}`,
    columnsHeading: "Columns",
    tableCaption: "Profile of each column",
    tableScrollLabel: "Column profile table, scrolls horizontally",
    scrollHint: "Scroll sideways to see all columns.",
    headers: {
      column: "Column",
      type: "Type",
      missing: "Missing",
      unique: "Unique",
      examples: "Examples",
      details: "Details",
      nonMatching: "Values not matching type",
    },
    originalHeader: (name: string) => `Header in file: "${name}"`,
    blankHeader: "Header in file is blank",
    stats: {
      min: "Min",
      max: "Max",
      mean: "Mean",
      median: "Median",
      std: "Std (n−1)",
      earliest: "Earliest",
      latest: "Latest",
      top: "Most common",
      kinds: "Value kinds",
    },
    notAvailable: "n/a",
    none: "None",
    typeLabels: {
      integer: "Integer",
      float: "Decimal",
      boolean: "Boolean",
      date: "Date",
      categorical: "Categorical",
      text: "Text",
      mixed: "Mixed",
      empty: "Empty (all missing)",
    } satisfies Record<ColumnType, string>,
    kindLabels: {
      boolean: "boolean",
      integer: "integer",
      float: "decimal",
      date: "date",
      string: "text",
    } satisfies Record<ValueKind, string>,
    delimiterLabels: { ",": "Comma", ";": "Semicolon", "\t": "Tab", "|": "Pipe" } as Record<string, string>,
    formatLabels: { csv: "CSV", tsv: "TSV", json: "JSON" } satisfies Record<SourceFormat, string>,
  },
  requirements: {
    heading: "What do you need from this dataset?",
    /** The requirements section on the page, which opens the popup. */
    section: {
      heading: "Set requirements",
      body: "Say what you need from this dataset, such as rows, columns, types or missing values, and get a fit report with a reason for every check.",
      notice:
        "Every field is optional. Leave blank anything you don't need, or skip this step and go straight to the summary and charts.",
    },
    /** The button that opens the requirements popup, before and after a report. */
    open: "Set requirements",
    edit: "Edit requirements",
    close: "Close",
    intro: "Fill in only what matters to you. Blank fields are skipped.",
    optional: "(optional)",
    rows: {
      minRows: "Minimum number of rows",
    },
    columns: {
      legend: "Columns",
      required: "Required columns",
      requiredHint: "One column name per line.",
      expectedTypes: "Expected column types",
      expectedTypesHint: "Choose a column and the type its values should have.",
      column: (n: number) => `Column for expected type ${n}`,
      type: (n: number) => `Expected type ${n}`,
      chooseType: "Choose a type",
      add: "Add expected type",
      remove: (n: number) => `Remove expected type ${n}`,
      removeVisible: "Remove",
    },
    missing: {
      legend: "Missing values",
      overall: "Maximum missing across all cells (%)",
      perColumn: "Maximum missing in any single column (%)",
    },
    target: {
      legend: "Class balance",
      column: "Target column",
      ratio: "Maximum class imbalance ratio",
      ratioHint: "Rows in the most common class divided by rows in the least common class. 1 means perfectly balanced.",
    },
    duplicates: {
      legend: "Duplicate rows",
      any: "Allowed (not checked)",
      none: "Not allowed",
    },
    submit: "Check fit",
    noRequirements: "Add at least one requirement and we'll check the file against it.",
    errorPrefix: "Error:",
    errors: {
      not_a_number: "Enter a number, using a decimal point (for example 12.5).",
      not_whole_number: "Enter a whole number.",
      below_min: (min: number) => `Enter ${formatCount(min)} or more.`,
      above_max: (max: number) => `Enter ${formatCount(max)} or less.`,
      column_needed: "Enter a column name.",
      type_needed: "Choose a type.",
      ratio_needed: "Enter the maximum ratio.",
      duplicate_column: "This column already has an expected type.",
    },
  },
  report: {
    heading: "Fit report",
    verdicts: {
      fits: "Fits",
      fits_with_warnings: "Fits with warnings",
      does_not_fit: "Does not fit",
    } satisfies Record<Verdict, string>,
    statuses: { pass: "Pass", warn: "Warning", fail: "Fail" } satisfies Record<CheckStatus, string>,
    /** "3 passed", "1 warning", "2 failed". */
    count: (status: CheckStatus, n: number) =>
      status === "pass"
        ? `${formatCount(n)} passed`
        : status === "warn"
          ? `${formatCount(n)} ${n === 1 ? "warning" : "warnings"}`
          : `${formatCount(n)} failed`,
    summary: (counts: Record<CheckStatus, number>): string =>
      (["pass", "warn", "fail"] as const).map((s) => copy.report.count(s, counts[s])).join(", "),
    announcement: (verdict: string, summary: string) => `Fit report: ${verdict}. ${summary}.`,
    /** What to do next, under the verdict. Built from the counts, so it is always exact. */
    nextStep: (verdict: Verdict, counts: Record<CheckStatus, number>) => {
      if (verdict === "does_not_fit")
        return `Fix the ${counts.fail === 1 ? "failed check" : `${formatCount(counts.fail)} failed checks`} below before using this dataset.`;
      if (verdict === "fits_with_warnings")
        return `It can work. Read the ${counts.warn === 1 ? "warning" : `${formatCount(counts.warn)} warnings`} below first.`;
      return "Everything you asked for checks out.";
    },
    checksHeading: "Checks",
    notCheckedHeading: "You left these blank, so they weren't checked",
    columns: { check: "Check", need: "You need", found: "Found", result: "Result" },
    stale:
      "You've changed the requirements since this report. Press Check fit to update it; until then, the report and downloads show the earlier result.",
    /** "You need" cell for checks the user did not ask for (file structure). */
    alwaysChecked: "Always checked",
    /** Decorative stamp beside the verdict; the verdict text carries the meaning. */
  },
  export: {
    heading: "Export",
    withReport: "Downloads include the dataset profile and the fit report.",
    markdown: "Download Markdown",
    json: "Download JSON",
  },
  samples: {
    heading: "No file handy? Try a sample",
    collapsed: "Try a sample instead",
    source: "Samples are made-up data, generated for this demo. Nothing in them is real.",
    failed: "The sample couldn't be loaded. Check your connection and try again.",
  },
  clear: "Clear",
  /** Chart frames, notes and tooltips. Column names are inserted as data, never as markup. */
  charts: {
    showTable: "Show as table",
    showChart: "Show as chart",
    keyboardHint: "Use the arrow keys to read each value.",
    tableLabel: (title: string) => `${title}, as a table`,
    rows: (n: number) => `${formatCount(n)} ${n === 1 ? "row" : "rows"}`,
    rowsWord: (n: number) => (n === 1 ? "row" : "rows"),
    based: (n: number) => `Based on ${formatCount(n)} ${n === 1 ? "row" : "rows"}.`,
    missing: (n: number) => `${formatCount(n)} with a missing value left out.`,
    skipped: (n: number) => `${formatCount(n)} ${n === 1 ? "value" : "values"} of the wrong type left out.`,
    sample: (shown: number, total: number) =>
      `Showing a random sample of ${formatCount(shown)} of ${formatCount(total)} rows.`,
    other: (categories: number, rows: number) =>
      `Other combines ${formatCount(categories)} less common ${categories === 1 ? "value" : "values"} (${formatCount(rows)} ${rows === 1 ? "row" : "rows"}).`,
    omittedGroups: (n: number) => `${formatCount(n)} smaller ${n === 1 ? "group" : "groups"} not shown.`,
    omittedRows: (n: number) =>
      `${formatCount(n)} ${n === 1 ? "row" : "rows"} in less common categories not shown.`,
    empty: "There are no values to chart.",
    noValue: "No values",
    otherLabel: "Other",
    titles: {
      histogram: (column: string) => `Distribution of ${column}`,
      bar: (column: string) => `Most common values of ${column}`,
      parts: (column: string) => `Share of rows by ${column}`,
      groups: (aggregate: "count" | "sum" | "mean", group: string, value: string | null) =>
        aggregate === "count"
          ? `Rows by ${group}`
          : `${aggregate === "sum" ? "Total" : "Average"} ${value} by ${group}`,
      timeSeries: (aggregate: "count" | "sum" | "mean", date: string, unit: string, value: string | null) =>
        aggregate === "count"
          ? `Rows per ${unit} of ${date}`
          : `${aggregate === "sum" ? "Total" : "Average"} ${value} per ${unit} of ${date}`,
      crosstab: (rows: string, columns: string) => `Rows by ${rows} and ${columns}`,
      scatter: (x: string, y: string) => `${y} against ${x}`,
    },
    aggregates: { count: "Rows", sum: "Total", mean: "Average" },
    units: { day: "day", month: "month", year: "year" },
    head: {
      value: "Value",
      rows: "Rows",
      share: "Share",
      from: "From",
      to: "To (excl.)",
      included: "incl.",
      period: "Period",
    },
  },
  /** The Visualize section and its "Make a chart" builder. */
  visualize: {
    heading: "Visualize",
    intro: "Charts of your data, drawn in this tab. Start with the suggestions, or make your own below.",
    suggestedHeading: "Suggested charts",
    noSuggestions: "No column suits a quick chart. Make one below.",
    showMore: (left: number) => `Show more charts (${formatCount(left)} left)`,
    loading: "Drawing chart…",
    builderHeading: "Make a chart",
    fields: {
      type: "Chart type",
      column: "Column",
      group: "Group by",
      show: "Show",
      value: "Of column",
      date: "Date column",
      unit: "Per",
      x: "Across (x)",
      y: "Up (y)",
      rows: "Rows",
      columns: "Columns",
    },
    types: {
      bar: "Bar chart",
      parts: "Part-to-whole bar",
      pie: "Pie chart",
      histogram: "Histogram",
      line: "Line over time",
      scatter: "Scatter plot",
      pivot: "Pivot table",
    },
    needs: {
      number: "needs a column of numbers",
      category: "needs a column with categories",
      date: "needs a date column",
      twoNumbers: "needs two columns of numbers",
      twoCategories: "needs two columns with categories",
    },
    shows: { count: "Number of rows", sum: "Total", mean: "Average" },
    units: { auto: "Automatic", day: "Day", month: "Month", year: "Year" },
    fitHint: "Only columns that fit this chart are listed.",
    sameColumns: "Pick two different columns.",
    add: "Add chart",
    yoursHeading: "Your charts",
    remove: "Remove",
    removeLabel: (title: string) => `Remove chart: ${title}`,
    added: (title: string) => `Chart added: ${title}.`,
    removed: "Chart removed.",
    crashed:
      "Charts stopped working, most likely because the browser ran out of memory. Load the file again to draw them.",
    failed: (reason: string) => `That chart couldn't be drawn: ${reason}`,
  },
};
