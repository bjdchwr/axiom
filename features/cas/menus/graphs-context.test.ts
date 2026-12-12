// SPDX-License-Identifier: GPL-3.0-or-later
// The Graphs page's ctrl menus, laid out as the handheld's (checked on a real CX II CAS).
import { describe, expect, it } from "vitest";
import { graphsContextMenu, graphsObjectContextMenu } from "./graphs-menu";
import { PALETTE } from "../lists/lists-menu";
import type { Menu, MenuItem } from "./types";

const page = { axes: true, entryLine: false, grid: "none" as const, table: false };
const labels = (m: Menu) => m.map((i) => i.label);
const find = (m: Menu, label: string) => m.find((i) => i.label === label)!;
const greyed = (i: MenuItem) => Boolean(i.unavailable) || !i.action && !i.items;

describe("graphsContextMenu over empty graph paper", () => {
  it("lists the page's items in the handheld's order", () => {
    expect(labels(graphsContextMenu(page, [], PALETTE))).toEqual(["Recent", "Hide/Show", "Select", "Window / Zoom", "Text", "Delete all", "Erase Geometry Trace", "Pin"]);
  });

  it("greys Hide Selection and the grid showing, and offers the entry line", () => {
    const hs = find(graphsContextMenu(page, [], PALETTE), "Hide/Show").items!;
    expect(labels(hs)).toEqual(["Hide Selection", "Hide Grid", "Show Dot Grid", "Show Lined Grid", "Show Entry Line"]);
    expect(hs.map(greyed)).toEqual([true, true, false, false, false]);
    const dots = find(graphsContextMenu({ ...page, grid: "dot", entryLine: true }, [], PALETTE), "Hide/Show").items!;
    expect(dots.map(greyed)).toEqual([true, false, true, false, false]);
    expect(dots[4]!.label).toBe("Hide Entry Line");
  });

  it("greys Select ▸ Grid with no grid, and Erase Geometry Trace with nothing traced", () => {
    const m = graphsContextMenu(page, [], PALETTE);
    expect(find(m, "Select").items!.map(greyed)).toEqual([false, true, true]);
    expect(greyed(find(m, "Erase Geometry Trace"))).toBe(true);
    expect(greyed(find(graphsContextMenu({ ...page, traced: true }, [], PALETTE), "Erase Geometry Trace"))).toBe(false);
  });

  it("holds the menu's Window / Zoom, Window Settings to Zoom – Decimal", () => {
    const wz = find(graphsContextMenu(page, [], PALETTE), "Window / Zoom").items!;
    expect([wz.length, wz[0]!.label, wz.at(-1)!.label]).toEqual([12, "Window Settings...", "Zoom – Decimal"]);
  });

  it("reads Unpin once the page is pinned", () => {
    expect(labels(graphsContextMenu({ ...page, pinAll: true }, [], PALETTE)).at(-1)).toBe("Unpin");
  });
});

describe("graphsContextMenu on a function's graph", () => {
  const m = graphsContextMenu({ ...page, pick: 1 }, [], PALETTE);

  it("lists the graph's items in the handheld's order", () => {
    expect(labels(m)).toEqual(["Recent", "Label", "Attributes", "Hide", "Delete", "Edit Relation", "Trace", "Analyze Graph", "Table", "Pin", "Color", "Conditions..."]);
  });

  it("offers the fifteen line colours, with Fill and Text Color greyed", () => {
    const colour = find(m, "Color").items!;
    expect(labels(colour)).toEqual(["Line Color", "Fill Color", "Text Color"]);
    expect(colour.map(greyed)).toEqual([false, true, true]);
    expect(labels(colour[0]!.items!).slice(0, 15)).toEqual(PALETTE.map(([name]) => name));
  });
});

describe("graphsObjectContextMenu", () => {
  const menu: Menu = [{ label: "Hide" }, { label: "Pin", action: { kind: "app", id: "geoPin" } }];

  it("greys an intersection point's Pin and leaves other objects' alone", () => {
    expect(greyed(graphsObjectContextMenu(menu, "intersection")[1]!)).toBe(true);
    expect(graphsObjectContextMenu(menu, "pointon")).toBe(menu);
  });
});
