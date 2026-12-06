// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 VCE Hub. Part of the /cas calculator: https://github.com/vcehub/cas
/**
 * The Graphs page's state and window presets. Functions are defined in the
 * engine as f1(x), f2(x) …, so a Calculator page in the same problem can use
 * them, as on the handheld.
 */
export type GraphWindow = { xmin: number; xmax: number; ymin: number; ymax: number; xscl: number; yscl: number };

/** The handheld's standard window (the screen is wider than it is tall). */
export const STANDARD: GraphWindow = { xmin: -10, xmax: 10, ymin: -20 / 3, ymax: 20 / 3, xscl: 1, yscl: 1 };

/** A place Graph Trace stops at, with the name the handheld gives it. */
export type TraceStop = { x: number; label: "zero" | "minimum" | "maximum" | "y-intercept" };

/** The stop Graph Trace is on, if it's on one. */
export const stopAt = (tool: { x: number; stops?: TraceStop[] }): TraceStop | undefined =>
  tool.stops?.find((s) => Math.abs(s.x - tool.x) <= 1e-9 * Math.max(1, Math.abs(s.x)));

export type AnalyzeKind = "zero" | "min" | "max" | "inflection" | "integral" | "intersection" | "bounded";

export type Tool =
  /**
   * Graph Trace on a function (fn, x), or on a relation or parametric curve:
   * `at` is the distance along the relation's curve, or t. NaN until the page
   * puts it at the curve's starting point.
   */
  /**
   * stops: the traced function's zeros, extrema and y-intercept, which an arrow press stops at
   * (analyze.ts traceStops); off: the step the trace was on when it stopped, which it goes back to.
   */
  | { kind: "trace"; fn: number; x: number; curve?: { kind: "rel" | "par"; n: number; at: number }; all?: boolean; stops?: TraceStop[]; off?: number }
  /**
   * An Analyze Graph tool. With two or more graphs it starts at "graph": the
   * student clicks the graph to search (or picks it with ↑/↓ and Enter), then
   * the lower and upper bounds.
   */
  | { kind: "bounds"; type: AnalyzeKind; fn: number; stage: "graph" | "lower" | "upper"; lower?: number; x: number }
  | { kind: "dydx"; fn: number; x: number };

export type Mark =
  /** rel: the point is on a relation (Analyze Conics), not a function. */
  | { kind: "point"; fn: number; x: number; y: number; title?: string; rel?: number }
  /** other: Bounded Area's second function; without it the area is under fn (∫). */
  | { kind: "area"; fn: number; a: number; b: number; value: number; other?: number }
  /** Analyze Conics: a line a·x + b·y = c (an axis, a directrix, an asymptote), and a value (e, r, latus rectum) of relation rel. */
  | { kind: "line"; rel: number; a: number; b: number; c: number; title: string }
  | { kind: "value"; rel: number; title: string; value: number };

/**
 * A page's marks once function n has a new expression: the points and areas
 * found on the old one are dropped (they'd sit where the new curve isn't);
 * unchanged, the marks stay as they are.
 */
export function marksAfterEdit(p: { functions: { n: number; text: string }[]; marks: Mark[] }, n: number, text: string): Mark[] {
  const old = p.functions.find((f) => f.n === n);
  if (!old || old.text === text) return p.marks;
  return p.marks.filter((m) => !(m.kind === "point" ? m.rel === undefined && m.fn === n : m.kind === "area" && (m.fn === n || m.other === n)));
}

/** Whether two marks are the same feature: the same kind on the same graph, at the same place to rounding. */
export function sameMark(m: Mark, n: Mark): boolean {
  const near = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  if (m.kind === "point" && n.kind === "point") return m.fn === n.fn && m.rel === n.rel && m.title === n.title && near(m.x, n.x) && near(m.y, n.y);
  if (m.kind === "area" && n.kind === "area") return m.fn === n.fn && m.other === n.other && near(m.a, n.a) && near(m.b, n.b);
  return false;
}

/** Plotted values for one function across the window. */
export type Samples = { n: number; xs: number[]; ys: number[] };

/** Zoom presets by menu id. Positions not yet checked on hardware are approximate. */
export function zoomed(id: string, w: GraphWindow, samples: Samples[], aspect: number): GraphWindow {
  const cx = (w.xmin + w.xmax) / 2;
  const cy = (w.ymin + w.ymax) / 2;
  const scale = (f: number): GraphWindow => ({
    ...w,
    xmin: cx - ((w.xmax - w.xmin) * f) / 2,
    xmax: cx + ((w.xmax - w.xmin) * f) / 2,
    ymin: cy - ((w.ymax - w.ymin) * f) / 2,
    ymax: cy + ((w.ymax - w.ymin) * f) / 2,
  });
  switch (id) {
    case "zoomIn":
      return scale(1 / 4);
    case "zoomOut":
      return scale(4);
    case "zoomQuadrant1":
      return { ...STANDARD, xmin: 0, xmax: 20, ymin: 0, ymax: 40 / 3 };
    case "zoomTrig":
      return { xmin: (-17 * Math.PI) / 8, xmax: (17 * Math.PI) / 8, ymin: -4, ymax: 4, xscl: Math.PI / 2, yscl: 1 };
    case "zoomDecimal":
      return { xmin: -15.9, xmax: 15.9, ymin: -10.6, ymax: 10.6, xscl: 1, yscl: 1 };
    case "zoomSquare": {
      const half = ((w.xmax - w.xmin) / 2) / aspect;
      return { ...w, ymin: cy - half, ymax: cy + half };
    }
    case "zoomFit": {
      const ys = samples.flatMap((s) => s.ys.filter(Number.isFinite));
      if (!ys.length) return w;
      let lo = Math.min(...ys);
      let hi = Math.max(...ys);
      if (hi - lo < 1e-9) {
        lo -= 1;
        hi += 1;
      }
      return { ...w, ymin: lo, ymax: hi };
    }
    case "zoomStandard":
      return STANDARD;
    default:
      return w;
  }
}

/** Coordinates on graph labels: three significant figures, like the handheld's graph labels. */
export function fmt3(v: number, digits = 3): string {
  if (!Number.isFinite(v)) return "undef";
  if (Math.abs(v) < 1e-10) return "0";
  const s = Number(v.toPrecision(digits));
  if (Math.abs(s) >= 1e6 || Math.abs(s) < 1e-3) return s.toExponential(2).replace("e", "E").replace("+", "");
  return String(s);
}

/**
 * Where each marked point's coordinate label goes, in screen px: below right of
 * its point as on the handheld, or else below left, above right or above left,
 * whichever is on screen and clear of the other labels, every dot and the axes' numbers. Two
 * points close together (the roots and vertex of a parabola) would otherwise
 * print their numbers over each other.
 */
export function placePointLabels(
  pts: { x: number; y: number; w: number; h: number }[],
  W: number,
  H: number,
  dot: number,
  /** Other writing on the graph to keep clear of (the axes' numbers). */
  avoid: { left: number; top: number; w: number; h: number }[] = [],
): { left: number; top: number }[] {
  type Box = { left: number; top: number; w: number; h: number };
  const overlap = (a: Box, b: Box) =>
    Math.max(0, Math.min(a.left + a.w, b.left + b.w) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.top + a.h, b.top + b.h) - Math.max(a.top, b.top));
  const dots = pts.map((p): Box => ({ left: p.x - dot, top: p.y - dot, w: dot * 2, h: dot * 2 }));
  const g = dot * 0.6;
  const spots = pts.map((p) => ([[g, g], [-p.w - g, g], [g, -p.h - g], [-p.w - g, -p.h - g]] as const).map(([dx, dy]): Box => ({ left: p.x + dx, top: p.y + dy, w: p.w, h: p.h })));
  const pick = spots.map(() => 0);
  // A few rounds in which each label takes its best spot given where the others are now: one greedy pass can't
  // move an earlier label out of a later one's way.
  for (let round = 0; round < 4; round++)
    spots.forEach((options, i) => {
      let bestCost = Infinity;
      options.forEach((box, k) => {
        let cost = (box.w * box.h - overlap(box, { left: 0, top: 0, w: W, h: H })) * 4;
        pick.forEach((o, j) => j !== i && (cost += overlap(box, spots[j]![o]!) + overlap(box, dots[j]!)));
        for (const a of avoid) cost += overlap(box, a);
        if (cost < bestCost - 0.5) [pick[i], bestCost] = [k, cost];
      });
    });
  return spots.map((options, i) => ({ left: options[pick[i]!]!.left, top: options[pick[i]!]!.top }));
}

/** A page's Display Digits (Graphs ▸ Settings): Float3 unless chosen. */
export const pageDigits = (p: { gsettings?: { digits?: string } }) => Number(p.gsettings?.digits?.replace("Float", "")) || 3;

/** Window Settings' "Auto" tick spacing: a power of ten giving 10 to 99 ticks, so 1 for −10…10. */
export function autoScale(lo: number, hi: number): number {
  const range = hi - lo;
  if (!(range > 0)) return 1;
  return 10 ** Math.floor(Math.log10(range / 10));
}

/**
 * Engine names for a Graphs page's curves. Each page has its own, so a page
 * never redraws another's: f1 on a new page doesn't change f1 on page 1.
 * The plain name f1 is also defined, for the Calculator (the latest
 * definition wins, as on the handheld).
 */
export const fnName = (page: number, n: number) => `g${page}f${n}_`;
export const relName = (page: number, n: number) => `g${page}r${n}_`;
export const parNames = (page: number, n: number): [string, string] => [`g${page}x${n}_`, `g${page}y${n}_`];
/** A Diff Eq's slope, f(x, y). */
export const deName = (page: number, n: number) => `g${page}d${n}_`;
