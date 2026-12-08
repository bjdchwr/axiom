// SPDX-License-Identifier: GPL-3.0-or-later
import { describe, expect, it } from "vitest";
import type { Key } from "../keys";
import { newPage, type GraphsPage } from "../state/document";
import { graphKey, openPSurface, PLOT_PARAMS, traceMove } from "./graph-keys";
import { STANDARD } from "./model";

const graphs = () => newPage("graphs") as GraphsPage;

describe("Graphs keys", () => {
  it("a new page opens f1's entry line on the standard window", () => {
    expect(graphs().editing).toBe(1);
    expect(graphs().window).toEqual(STANDARD);
  });
  it("enter defines what was typed as f1 and closes the entry line", () => {
    const keys: Key[] = [{ k: "char", c: "x" }, { k: "char", c: "^" }, { k: "char", c: "2" }, { k: "enter" }];
    let r: ReturnType<typeof graphKey> = { page: graphs(), effect: null };
    for (const k of keys) r = graphKey(r.page, k);
    expect(r.effect).toEqual({ define: { n: 1, text: "x^(2)" } });
    expect(r.page.editing).toBeNull();
  });
  it("ctrl+T toggles the table", () => {
    const g = graphs();
    expect(graphKey(g, { k: "table" }).page.table).toBe(!g.table);
  });
});

describe("3D parametric entry", () => {
  const typed = (keys: Key[]) => {
    let r: ReturnType<typeof graphKey> = { page: openPSurface({ ...graphs(), view: "3d" }), effect: null };
    for (const k of keys) r = graphKey(r.page, k);
    return r;
  };
  it("tab moves from xp to yp to zp, and enter plots all three over the default t and u ranges", () => {
    const r = typed([{ k: "char", c: "t" }, { k: "tab" }, { k: "char", c: "u" }, { k: "tab" }, { k: "char", c: "1" }, { k: "enter" }]);
    expect(r.effect).toEqual({ psurface: { n: 1, texts: ["t", "u", "1"], range: PLOT_PARAMS } });
    expect(r.page.editing).toBeNull();
  });
  it("the … button after zp takes no typing, and enter on it asks for 3D Plot Parameters", () => {
    const r = typed([{ k: "tab" }, { k: "tab" }, { k: "tab" }, { k: "char", c: "t" }, { k: "enter" }]);
    expect(r.effect).toEqual({ plotParams: true });
    expect(r.page.parDraft?.rows).toEqual([[], [], [], []]);
  });
});

describe("Graph Trace stops", () => {
  const stops = [{ x: 2, label: "zero" as const }];
  it("stops at a zero it would step over, then goes back to its own steps", () => {
    const at = traceMove({ x: 1.8, stops }, 1, 0.3);
    expect(at.x).toBe(2);
    expect(traceMove({ ...at, stops }, 1, 0.3).x).toBeCloseTo(2.1);
    expect(traceMove({ ...at, stops }, -1, 0.3).x).toBeCloseTo(1.8);
  });
  it("lands on a stop that sits on a step without stopping twice", () => {
    const at = traceMove({ x: -0.3, stops: [{ x: 0, label: "y-intercept" }] }, 1, 0.3);
    expect(at).toEqual({ x: 0, off: undefined });
  });
});
