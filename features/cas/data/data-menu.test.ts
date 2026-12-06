// SPDX-License-Identifier: GPL-3.0-or-later
import { describe, expect, it } from "vitest";
import { looksOff, type Menu } from "../menus/types";
import { newPage, type DataStatsPage } from "../state/document";
import { dataMenu } from "./data-menu";
import { NO_INFO, type DataInfo } from "./plot";

const at = (m: Menu, ...labels: string[]) => labels.reduce<Menu[number] | undefined>((it, l) => (it ? it.items : m)?.find((x) => x.label.replace(/^✓ /, "") === l), undefined);
const off = (m: Menu, ...labels: string[]) => looksOff(at(m, ...labels)!);
const page = (p: Partial<DataStatsPage>) => ({ ...(newPage("datastats") as DataStatsPage), ...p });
const one: DataInfo = { ...NO_INFO, main: "x" };
const two: DataInfo = { ...NO_INFO, main: "x", two: true };

// Each case as the handheld's software showed it, with lists aa and bb in the problem.
describe("Data & Statistics menu greying", () => {
  it("with no variable on the plot, greys Plot Type, Analyze and Window/Zoom, and keeps Add X and Add Y Variable", () => {
    const m = dataMenu(page({}), NO_INFO);
    expect(off(m, "Plot Type")).toBe(true);
    expect(off(m, "Analyze")).toBe(true);
    expect(off(m, "Window/Zoom")).toBe(true);
    expect(off(m, "Plot Properties", "Connect Data Points")).toBe(true);
    expect(off(m, "Plot Properties", "Add X Variable")).toBe(false);
    expect(off(m, "Plot Properties", "Add Y Variable")).toBe(false);
  });
  it("offers each plot's own properties only on that plot", () => {
    const box = dataMenu(page({ x: "aa", plot: "box" }), one);
    expect(off(box, "Plot Properties", "Extend Box Plot Whiskers")).toBe(false);
    expect(off(box, "Plot Properties", "Histogram Properties")).toBe(true);
    expect(off(box, "Plot Properties", "Connect Data Points")).toBe(true);
    const hist = dataMenu(page({ x: "aa", plot: "histogram" }), one);
    expect(off(hist, "Plot Properties", "Histogram Properties")).toBe(false);
    expect(off(hist, "Plot Properties", "Show All Labels")).toBe(true);
  });
  it("greys the one-list plots with two lists, so a box plot never carries a regression", () => {
    const m = dataMenu(page({ x: "aa", y: "bb", plot: "scatter" }), two);
    expect(off(m, "Plot Type", "Box Plot")).toBe(true);
    expect(off(m, "Plot Type", "XY Line Plot")).toBe(false);
    expect(off(m, "Analyze", "Regression")).toBe(false);
    expect(off(m, "Plot Properties", "Add X Variable")).toBe(true);
    expect(off(dataMenu(page({ x: "aa", plot: "box" }), one), "Analyze", "Regression")).toBe(true);
  });
  it("greys Hide Text with no text on the page", () => {
    expect(off(dataMenu(page({ x: "aa" }), one), "Actions", "Hide Text")).toBe(true);
    expect(off(dataMenu(page({ x: "aa", texts: [{ text: "hi", x: 0, y: 0 }] }), one), "Actions", "Hide Text")).toBe(false);
  });
});
