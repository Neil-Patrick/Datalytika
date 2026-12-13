import type { CSSProperties } from "react";

/** One cell of the 3×3 sheet, in the 64-unit viewBox. */
const CELL = 15;
const AT = [5, 24.5, 44];

type Line = [x1: number, y1: number, x2: number, y2: number];

/**
 * 45° hatch lines across one cell, clipped to the square inside its outline
 * (inset 1, the outline's centre line, so the 2-unit stroke covers the ends).
 * `dir` 1 runs bottom-left to top-right, -1 the other way; both together
 * cross-hatch. Slivers in the rounded corners are dropped.
 */
function hatch(x: number, y: number, dir: 1 | -1, step = 4.5): Line[] {
  const s = CELL - 2;
  const lines: Line[] = [];
  for (let c = step / 2; c < 2 * s; c += step) {
    const u1 = Math.max(0, c - s);
    const u2 = Math.min(s, c);
    if (u2 - u1 < 3.5) continue;
    lines.push(
      dir === 1
        ? [x + 1 + u1, y + 1 + c - u1, x + 1 + u2, y + 1 + c - u2]
        : [x + 1 + s - u1, y + 1 + c - u1, x + 1 + s - u2, y + 1 + c - u2],
    );
  }
  return lines;
}

const [, , col3] = AT;
const WARN_LINES = hatch(col3, AT[1], 1);
const FAIL_LINES = [...hatch(col3, AT[2], 1, 4.5), ...hatch(col3, AT[2], -1, 4.5)];

function Lines({ lines, width }: { lines: Line[]; width: number }) {
  return lines.map(([x1, y1, x2, y2]) => (
    <line key={`${x1}-${y1}-${x2}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={width} />
  ));
}

/** A cell's outline, inset by half the stroke so it sits inside the square. */
function Outline({ x, y }: { x: number; y: number }) {
  // pathLength 1 lets the loading screen trace it with a dash of length 1.
  return <rect x={x + 1} y={y + 1} width={CELL - 2} height={CELL - 2} rx={2.5} strokeWidth={2} pathLength={1} />;
}

/**
 * The Datalytika mark, "checked sheet": a 3×3 data grid whose last column
 * is the verdict, in the fit report's own language: solid magenta for fit,
 * hatched for warning, cross-hatched for not fit. The grid is the current
 * text colour (ink), the verdicts the accent. Decorative: the wordmark beside
 * it carries the name. Parts are marked (data-logo-cell with its order in --logo-i, data-logo-verdict)
 * so the loading screen can draw them in turn. Drawn in Figma (page "Logo").
 */
export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false">
      <g stroke="currentColor">
        {AT.flatMap((y, row) =>
          AT.slice(0, 2).map((x, col) => (
            <g key={`${row}-${col}`} data-logo-cell style={{ "--logo-i": row * 2 + col } as CSSProperties}>
              <Outline x={x} y={y} />
            </g>
          )),
        )}
      </g>
      <g className="text-accent">
        <rect data-logo-verdict="pass" x={col3} y={AT[0]} width={CELL} height={CELL} rx={3} fill="currentColor" />
        <g data-logo-verdict="warn" stroke="currentColor">
          <Lines lines={WARN_LINES} width={2} />
          <Outline x={col3} y={AT[1]} />
        </g>
        <g data-logo-verdict="fail" stroke="currentColor">
          <Lines lines={FAIL_LINES} width={1.6} />
          <Outline x={col3} y={AT[2]} />
        </g>
      </g>
    </svg>
  );
}
