import { describe, expect, it } from "vitest";
import { evaluate } from "@/lib/evaluate";
import { code, escapeText, exportFileName, neutralizeFormula, toJson, toMarkdown } from "@/lib/export";
import { parseDelimited } from "@/lib/parse/delimited";
import { profileTable } from "@/lib/profile";
import type { DatasetProfile, SourceFormat } from "@/lib/types";

const NOW = "2026-11-30T12:00:00.000Z";

function profileOf(text: string, fileName = "small.csv", format: SourceFormat = "csv"): DatasetProfile {
  const { table, issues, delimiter } = parseDelimited(text, { format: format === "tsv" ? "tsv" : "csv" });
  return profileTable(table, { fileName, format, sizeBytes: text.length, delimiter }, issues);
}

const SMALL = profileOf(
  "id,city,score,joined\n1,Paris,3.5,2024-01-02\n2,,4,2024-02-03\n3,Rome,NA,2024-03-04\n1,Paris,3.5,2024-01-02\n",
);

/** Remove inline code spans, leaving only text a Markdown renderer would interpret. */
function outsideCodeSpans(markdown: string): string {
  return markdown.replace(/(`+)[\s\S]*?\1/g, "");
}

describe("neutralizeFormula", () => {
  it.each([
    ["=SUM(A1:A2)", "'=SUM(A1:A2)"],
    ["+1", "'+1"],
    ["-5", "'-5"],
    ["@cmd", "'@cmd"],
    ["\tx", "'\tx"],
    ["\rx", "'\rx"],
    ["normal", "normal"],
    ["a=b", "a=b"],
    ["", ""],
  ])("%j -> %j", (input, output) => {
    expect(neutralizeFormula(input)).toBe(output);
  });
});

describe("code", () => {
  it.each([
    ["plain", "`plain`"],
    ["a`b", "``a`b``"],
    ["a``b`c", "```a``b`c```"],
    ["`start", "`` `start ``"],
    ["end`", "`` end` ``"],
    [" padded ", "`  padded  `"],
    ["line one\nline two", "`line one\\nline two`"],
    ["crlf\r\nhere", "`crlf\\nhere`"],
    ["=1+1", "`'=1+1`"],
    ["![x](http://evil.example)", "`![x](http://evil.example)`"],
  ])("%j -> %j", (input, output) => {
    expect(code(input)).toBe(output);
  });
});

describe("escapeText", () => {
  it("escapes Markdown and HTML punctuation", () => {
    expect(escapeText("<script>alert(1)</script>")).toBe("\\<script\\>alert\\(1\\)\\</script\\>");
    expect(escapeText("[link](http://x) *bold* _it_ `c` | ~s~ !")).toBe(
      "\\[link\\]\\(http://x\\) \\*bold\\* \\_it\\_ \\`c\\` \\| \\~s\\~ \\!",
    );
    expect(escapeText("a & b # c")).toBe("a \\& b \\# c");
  });

  it("flattens line breaks", () => {
    expect(escapeText("a\nb\r\nc")).toBe("a b c");
  });

  it("leaves ordinary sentences readable", () => {
    expect(escapeText('4 rows is below the minimum of 10.')).toBe("4 rows is below the minimum of 10.");
  });
});

describe("exportFileName", () => {
  it.each<[string, "md" | "json", string]>([
    ["sales.csv", "md", "datalytika-sales.md"],
    ["Sales Report 2024.json", "json", "datalytika-Sales-Report-2024.json"],
    ["../../etc/passwd", "md", "datalytika-etc-passwd.md"],
    ["名前.csv", "md", "datalytika-dataset.md"],
    [".csv", "md", "datalytika-dataset.md"],
    ["a".repeat(100) + ".csv", "md", `datalytika-${"a".repeat(60)}.md`],
  ])("%j (%s) -> %j", (name, ext, expected) => {
    expect(exportFileName(name, ext)).toBe(expected);
  });
});

describe("toJson", () => {
  it("round-trips the profile and report exactly", () => {
    const report = evaluate(SMALL, { minRows: 10, allowDuplicates: false }, NOW);
    const parsed = JSON.parse(toJson(SMALL, report, NOW));
    expect(parsed.profile).toEqual(SMALL);
    expect(parsed.report).toEqual({ ...report, notChecked: expect.any(Array) });
    expect(parsed.report.notChecked).toEqual([
      "requiredColumns",
      "expectedTypes",
      "maxMissingPctOverall",
      "maxMissingPctPerColumn",
      "target",
    ]);
    expect(parsed).toMatchObject({ generator: "Datalytika", exportedAt: NOW, engineVersion: SMALL.rules.engineVersion });
  });

  it("keeps formula-like and markup values exactly", () => {
    const p = profileOf("v\n=SUM(A1)\n<b>x</b>\n-5\n=SUM(A1)");
    const parsed = JSON.parse(toJson(p, null, NOW));
    expect(parsed.profile.columns[0].examples).toEqual(["=SUM(A1)", "<b>x</b>", "-5"]);
  });

  it("writes report null when nothing was checked", () => {
    expect(JSON.parse(toJson(SMALL, null, NOW)).report).toBeNull();
  });

  it("is deterministic and ends with a newline", () => {
    const a = toJson(SMALL, null, NOW);
    expect(a).toBe(toJson(SMALL, null, NOW));
    expect(a.endsWith("}\n")).toBe(true);
  });
});

describe("toMarkdown: content", () => {
  const report = evaluate(SMALL, { minRows: 10, requiredColumns: ["City"], allowDuplicates: false }, NOW);
  const md = toMarkdown(SMALL, report, NOW);

  it("starts with a title naming the file", () => {
    expect(md.startsWith("# Datalytika report: `small.csv`\n")).toBe(true);
  });

  it("states the export time and privacy", () => {
    expect(md).toContain("Exported 2026-11-30T12:00:00.000Z. Generated in the browser.");
  });

  it("shows the verdict and every check", () => {
    expect(md).toContain("**Verdict: Does not fit** (0 passed, 1 warning, 2 failed)");
    expect(md).toContain("- **Fail**: Minimum rows. 4 rows is below the minimum of 10.");
    expect(md).toContain("- **Warning**: Required column: City.");
    expect(md).toContain("- **Fail**: Duplicate rows. 1 row repeats an earlier row, and duplicates are not allowed.");
  });

  it("lists the requirements and what was not checked", () => {
    expect(md).toContain("- Minimum rows: 10");
    expect(md).toContain("- Required columns: `City`");
    expect(md).toContain("- Duplicate rows: not allowed");
    expect(md).toContain(
      "Not checked (left blank): Expected column types, Missing values overall, Missing values per column, Target class balance.",
    );
  });

  it("summarizes the dataset", () => {
    expect(md).toContain("- Format: CSV, comma-delimited");
    expect(md).toContain("- Rows: 4");
    expect(md).toContain("- Duplicate rows: 1");
    expect(md).toContain("- Missing cells: 2 (12.5%)");
  });

  it("describes each column", () => {
    expect(md).toContain("### `id`: Integer");
    expect(md).toContain("- Min 1, max 3, mean 1.75, median 1.5");
    expect(md).toContain("### `city`: Text");
    expect(md).toContain("### `joined`: Date");
    expect(md).toContain("- Earliest 2024-01-02, latest 2024-03-04");
  });

  it("records the rules used", () => {
    expect(md).toContain("`NA`, `na`, `N/A`");
    expect(md).toContain("- Type threshold: 95.0% of non-missing values");
  });

  it("ends with exactly one newline", () => {
    expect(md.endsWith("\n")).toBe(true);
    expect(md.endsWith("\n\n")).toBe(false);
  });

  it("says when there is no fit report", () => {
    expect(toMarkdown(SMALL, null, NOW)).toContain("No fit report: no requirements were checked.");
  });

  it("names the tab delimiter in words", () => {
    expect(toMarkdown(profileOf("a\tb\n1\t2", "t.tsv", "tsv"), null, NOW)).toContain("- Format: TSV, tab-delimited");
  });

  it("lists file structure notes", () => {
    const md2 = toMarkdown(profileOf("a,a\n1"), null, NOW);
    expect(md2).toContain("## File structure notes");
    expect(md2).toContain("Rows: 1.");
  });
});

describe("toMarkdown: hostile values", () => {
  const hostile = [
    "![tracker](http://evil.example/p.png)",
    "[click](javascript:alert(1))",
    "<img src=x onerror=alert(1)>",
    "=HYPERLINK(\"http://evil.example\")",
    "@SUM(1)",
    "| a | b |",
    "``ticks``",
    "# heading",
  ];
  // TSV so the delimiter is fixed: with this many pipes, CSV auto-detection would pick "|".
  const tsv = `<b>col|name</b>\tother\n${hostile.map((v) => `${v}\tx`).join("\n")}`;
  const p = profileOf(tsv, "![x](http://evil.example).tsv", "tsv");
  const report = evaluate(p, { requiredColumns: ["<script>alert(1)</script>"], minRows: 1 }, NOW);
  const md = toMarkdown(p, report, NOW);
  const outside = outsideCodeSpans(md);

  it("parses the fixture as intended", () => {
    expect(p.columns.map((c) => c.name)).toEqual(["<b>col|name</b>", "other"]);
    expect(p.rowCount).toBe(hostile.length);
  });

  it("keeps hostile values only inside code spans or escaped", () => {
    const unescaped = outside.replace(/\\./g, "");
    for (const fragment of ["<img", "<b>", "![", "](", "javascript:", "HYPERLINK", "<script"]) {
      expect(unescaped).not.toContain(fragment);
    }
  });

  it("never leaves an unescaped < > or | outside code spans", () => {
    expect(outside).not.toMatch(/(^|[^\\])[<>|]/m);
  });

  it("neutralizes formulas inside code spans", () => {
    expect(md).toContain("`'=HYPERLINK(\"http://evil.example\")`");
    expect(md).toContain("`'@SUM(1)`");
  });

  it("keeps each value on its line (no injected headings)", () => {
    const headings = md.split("\n").filter((l) => l.startsWith("#"));
    for (const h of headings) expect(h).toMatch(/^#{1,3} (Datalytika report|Fit report|Requirements|Dataset summary|File structure notes|Columns|Rules used|`)/);
  });
});
