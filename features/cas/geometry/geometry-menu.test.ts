// SPDX-License-Identifier: GPL-3.0-or-later
import { describe, expect, it } from "vitest";
import { looksOff, type Menu, type MenuItem } from "../menus/types";
import { newPage, type GeometryPage, type GraphsPage } from "../state/document";
import { VIEW, withAnalyticWindow } from "./geometry-app";
import { geometryContextMenu, geometryMenu } from "./geometry-menu";

const page = (more: Partial<GeometryPage> = {}): GeometryPage => ({ kind: "geometry", id: 1, objects: [], ...more });

/** The item at a path of labels ("Trace", "Geometry Trace"). */
function at(menu: Menu, ...path: string[]): MenuItem {
  let items = menu;
  let found: MenuItem | undefined;
  for (const label of path) {
    found = items.find((i) => i.label.replace(/^✓ /, "") === label);
    if (!found) throw new Error(`no ${label} in ${items.map((i) => i.label).join(", ")}`);
    items = found.items ?? [];
  }
  return found!;
}
const greyed = (it: MenuItem) => looksOff(it);

describe("Geometry's menu, as the handheld greys it", () => {
  it("keeps Trace's items where they are: Path Plot's graphs greyed (not built), Path Setup greyed, Geometry Trace on", () => {
    const m = geometryMenu(page());
    expect(at(m, "Trace").items!.map((i) => i.label)).toEqual(["Path Plot", "Geometry Trace", "Erase Geometry Trace"]);
    expect(at(m, "Trace", "Path Plot").items!.map((i) => i.label)).toEqual(["Function", "Parametric", "Polar", "Path Setup..."]);
    expect(greyed(at(m, "Trace", "Path Plot", "Path Setup..."))).toBe(true);
    expect(greyed(at(m, "Trace", "Geometry Trace"))).toBe(false);
    expect(greyed(at(m, "Trace", "Erase Geometry Trace"))).toBe(true);
  });

  it("makes Geometry Trace a tool with nothing selected, and ticks it while it's on", () => {
    expect(at(geometryMenu(page()), "Trace", "Geometry Trace").action).toEqual({ kind: "app", id: "geoMode:trace" });
    expect(at(geometryMenu(page({ mode: { kind: "trace" } })), "Trace", "Geometry Trace").label).toBe("✓ Geometry Trace");
  });

  it("offers Erase Geometry Trace once something is traced", () => {
    expect(greyed(at(geometryMenu(page({ traced: ["A"] })), "Trace", "Erase Geometry Trace"))).toBe(false);
  });

  it("shows or hides the analytic window, the scale and the guides by what's showing", () => {
    const shown = geometryMenu(page({ analytic: true, hideScale: true, hideGuides: true }));
    expect(at(geometryMenu(page()), "View").items!.map((i) => i.label)).toEqual(["Graphing", "Plane Geometry", "3D Graphing", "Show Analytic Window", "Hide Scale", "Hide Object Selection Guides"]);
    expect(at(shown, "View").items!.map((i) => i.label)).toEqual(["Graphing", "Plane Geometry", "3D Graphing", "Hide Analytic Window", "Show Scale", "Show Object Selection Guides"]);
  });
});

describe("Geometry's ctrl menu on blank paper", () => {
  it("is the handheld's eight items, Erase Geometry Trace greyed until something's traced", () => {
    const m = geometryContextMenu(page());
    expect(m.map((i) => i.label)).toEqual(["Recent", "Hide/Show", "Select", "Window / Zoom", "Text", "Delete all", "Erase Geometry Trace", "Pin"]);
    expect(greyed(at(m, "Erase Geometry Trace"))).toBe(true);
  });
});

describe("View ▸ Show Analytic Window", () => {
  it("makes the page Graphs in Plane Geometry, entry line open, with Window Settings' range and the construction kept", () => {
    const geo = page({ objects: [{ id: "A", kind: "point", x: 1, y: 2 }], window: { xmin: -10, xmax: 30, ymin: -5, ymax: 5, xscl: 1, yscl: 1 }, gsettings: { grid: "line" }, texts: [{ x: 0, y: 0, text: "hi" }] });
    const g = withAnalyticWindow(geo, newPage("graphs") as GraphsPage);
    expect(g).toMatchObject({ kind: "graphs", id: 1, view: "plane", hideAnalytic: false, editing: 1, grid: "line", window: { xmin: -10, xmax: 30 }, texts: [{ text: "hi" }] });
    expect(g.geo?.objects).toEqual(geo.objects);
  });
});

describe("a new page's plane", () => {
  it("is 32 cm across, 10 of the handheld's pixels to the centimetre", () => {
    expect(VIEW).toEqual({ x: 0, y: 0, w: 32 });
  });
});
