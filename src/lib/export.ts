import { countByStatus, REQUIREMENT_LABELS, TYPE_NAMES, uncheckedRequirements } from "./evaluate";
import { formatBytes, formatCount, formatNumber, formatPercent } from "./format";
import type { CheckStatus, ColumnProfile, DatasetProfile, FitReport, Requirements, Verdict } from "./types";

/**
 * Report exports, built entirely in the browser.
 *
 * JSON: the profile and report exactly as computed (values unchanged).
 *
 * Markdown, made safe to view and to paste into a spreadsheet:
 * - Every value that comes from the dataset (file name, column names, cell
 *   values) is written as an inline code span, so Markdown or HTML inside
 *   it (links, images, <script>) is shown as text, never rendered.
 * - Values starting with = + - @ tab or carriage return get a leading '
 *   so spreadsheet apps don't run them as formulas.
 * - Line breaks inside values are shown as \n.
 * - Other text (reasons, messages) has Markdown punctuation escaped.
 * - No tables, so a | in a value can't break the layout.
 */

const GENERATOR = "Datalytika";
const PRIVACY_NOTE = "Generated in the browser. The dataset was not uploaded or stored.";

const VERDICTS: Record<Verdict, string> = {
  fits: "Fits",
  fits_with_warnings: "Fits with warnings",
  does_not_fit: "Does not fit",
};
// The same words the page shows (copy.report.statuses). JSON keeps the raw keys (pass, warn, fail).
const STATUSES: Record<CheckStatus, string> = { pass: "Pass", warn: "Warning", fail: "Fail" };
const DELIMITER_NAMES: Record<string, string> = { ",": "comma", ";": "semicolon", "\t": "tab", "|": "pipe" };

// ---------------------------------------------------------------------------
// JSON
// ---------------------------------------------------------------------------

export function toJson(profile: DatasetProfile, report: FitReport | null, exportedAt: string): string {
  const document = {
    generator: GENERATOR,
    engineVersion: profile.rules.engineVersion,
    exportedAt,
    privacy: PRIVACY_NOTE,
    report: report && { ...report, notChecked: uncheckedRequirements(report.requirements) },
    profile,
  };
  return `${JSON.stringify(document, null, 2)}\n`;
}

// ---------------------------------------------------------------------------
// Markdown
// ---------------------------------------------------------------------------

export function toMarkdown(profile: DatasetProfile, report: FitReport | null, exportedAt: string): string {
  const out: string[] = [];
  const line = (text = "") => out.push(text);

  line(`# ${GENERATOR} report: ${code(profile.source.fileName)}`);
  line();
  line(`Exported ${escapeText(exportedAt)}. ${escapeText(PRIVACY_NOTE)}`);
  line();

  // Fit report
  line("## Fit report");
  line();
  if (report === null) {
    line("No fit report: no requirements were checked.");
    line();
  } else {
    const counts = countByStatus(report.checks);
    line(
      `**Verdict: ${VERDICTS[report.verdict]}** (${counts.pass} passed, ${counts.warn} ${
        counts.warn === 1 ? "warning" : "warnings"
      }, ${counts.fail} failed)`,
    );
    line();
    for (const check of report.checks) {
      line(`- **${STATUSES[check.status]}**: ${escapeText(check.label)}. ${escapeText(check.reason)}`);
    }
    line();
    line("### Requirements");
    line();
    for (const item of requirementLines(report.requirements)) line(`- ${item}`);
    const unchecked = uncheckedRequirements(report.requirements);
    if (unchecked.length > 0) {
      line();
      line(`Not checked (left blank): ${unchecked.map((key) => REQUIREMENT_LABELS[key]).join(", ")}.`);
    }
    line();
  }

  // Summary
  const { source } = profile;
  line("## Dataset summary");
  line();
  line(`- File: ${code(source.fileName)}`);
  const delimiter = source.delimiter === null ? "" : `, ${DELIMITER_NAMES[source.delimiter] ?? code(source.delimiter)}-delimited`;
  line(`- Format: ${source.format.toUpperCase()}${delimiter}`);
  line(`- Size: ${formatBytes(source.sizeBytes)}`);
  line(`- Rows: ${formatCount(profile.rowCount)}`);
  line(`- Columns: ${formatCount(profile.columnCount)}`);
  line(`- Duplicate rows: ${formatCount(profile.duplicateRowCount)}`);
  line(`- Missing cells: ${formatCount(profile.missingCellCount)} (${formatPercent(profile.missingPct)})`);
  line();

  if (profile.issues.length > 0) {
    line("## File structure notes");
    line();
    for (const issue of profile.issues) {
      const rows = issue.sampleRows?.length ? ` Rows: ${issue.sampleRows.join(", ")}.` : "";
      line(`- ${escapeText(issue.message)}${rows}`);
    }
    line();
  }

  line("## Columns");
  line();
  for (const column of profile.columns) {
    for (const text of columnLines(column)) line(text);
    line();
  }

  line("## Rules used");
  line();
  line(`- Missing values: empty or whitespace-only cells, and ${profile.rules.missingTokens.map(code).join(", ")}`);
  line(`- Type threshold: ${formatPercent(profile.rules.typeThreshold * 100)} of non-missing values`);
  line(`- Standard deviation: sample (n - 1)`);
  line(`- Engine version: ${escapeText(profile.rules.engineVersion)}`);

  return `${out.join("\n").replace(/\n+$/, "")}\n`;
}

function requirementLines(r: Requirements): string[] {
  const items: string[] = [];
  if (r.minRows !== undefined) items.push(`${REQUIREMENT_LABELS.minRows}: ${formatCount(r.minRows)}`);
  if (r.requiredColumns?.length) {
    items.push(`${REQUIREMENT_LABELS.requiredColumns}: ${r.requiredColumns.map(code).join(", ")}`);
  }
  if (r.expectedTypes?.length) {
    const types = r.expectedTypes.map(({ column, type }) => `${code(column)} ${TYPE_NAMES[type]}`).join(", ");
    items.push(`${REQUIREMENT_LABELS.expectedTypes}: ${types}`);
  }
  if (r.maxMissingPctOverall !== undefined) {
    items.push(`${REQUIREMENT_LABELS.maxMissingPctOverall}: at most ${formatPercent(r.maxMissingPctOverall)}`);
  }
  if (r.maxMissingPctPerColumn !== undefined) {
    items.push(`${REQUIREMENT_LABELS.maxMissingPctPerColumn}: at most ${formatPercent(r.maxMissingPctPerColumn)}`);
  }
  if (r.target) {
    items.push(
      `${REQUIREMENT_LABELS.target}: ${code(r.target.column)}, ratio at most ${formatNumber(r.target.maxImbalanceRatio)}`,
    );
  }
  if (r.allowDuplicates === false) items.push(`${REQUIREMENT_LABELS.duplicates}: not allowed`);
  return items;
}

function columnLines(column: ColumnProfile): string[] {
  const lines = [`### ${code(column.name)}: ${TYPE_NAMES[column.type]}`, ""];
  if (column.originalName !== column.name) {
    lines.push(
      column.originalName.trim() === ""
        ? "- Header in file: blank"
        : `- Header in file: ${code(column.originalName)}`,
    );
  }
  lines.push(`- Missing: ${formatCount(column.missingCount)} (${formatPercent(column.missingPct)})`);
  lines.push(`- Unique values: ${formatCount(column.uniqueCount)}`);
  if (column.examples.length > 0) lines.push(`- Examples: ${column.examples.map(code).join(", ")}`);

  const stats = column.stats;
  if (stats?.kind === "numeric") {
    lines.push(
      `- Min ${formatNumber(stats.min)}, max ${formatNumber(stats.max)}, mean ${formatNumber(
        stats.mean,
      )}, median ${formatNumber(stats.median)}, std (n - 1) ${stats.std === null ? "n/a" : formatNumber(stats.std)}`,
    );
  } else if (stats?.kind === "date") {
    lines.push(`- Earliest ${stats.min}, latest ${stats.max}`);
  }
  if (column.topValues?.length) {
    lines.push(`- Most common: ${column.topValues.map((v) => `${code(v.value)} (${formatCount(v.count)})`).join(", ")}`);
  }
  if (column.nonConformingExamples.length > 0) {
    lines.push(`- Values not matching type: ${column.nonConformingExamples.map(code).join(", ")}`);
  }
  return lines;
}

// ---------------------------------------------------------------------------
// Escaping
// ---------------------------------------------------------------------------

const FORMULA_START = /^[=+\-@\t\r]/;

/** Prefix values a spreadsheet would run as a formula. */
export function neutralizeFormula(value: string): string {
  return FORMULA_START.test(value) ? `'${value}` : value;
}

/**
 * A dataset value as an inline code span. The fence is longer than any run
 * of backticks inside, and padding keeps edge backticks and spaces intact.
 */
export function code(value: string): string {
  const text = neutralizeFormula(value).replace(/\r\n|\r|\n/g, "\\n");
  const longestRun = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longestRun + 1);
  const pad = /^[` ]|[` ]$/.test(text) ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

/** Escape Markdown and HTML punctuation in plain text, and flatten line breaks. */
export function escapeText(text: string): string {
  return text.replace(/\r\n|\r|\n/g, " ").replace(/[\\`*_{}[\]<>()#|~!&]/g, (ch) => `\\${ch}`);
}

/** Download name like "datalytika-sales-2024.md", safe on every OS. */
export function exportFileName(sourceName: string, extension: "md" | "json"): string {
  const base = sourceName.replace(/\.[^./\\]*$/, "");
  const safe = base
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 60);
  return `datalytika-${safe || "dataset"}.${extension}`;
}
