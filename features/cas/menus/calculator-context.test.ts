// SPDX-License-Identifier: GPL-3.0-or-later
import { describe, expect, it } from "vitest";
import { calculatorContextMenu, mathActions, selectVariable } from "./calculator-menu";
import { looksOff, type Menu } from "./types";

const labels = (m: Menu) => m.map((i) => `${i.label}${looksOff(i) ? " [g]" : ""}`);
const base = { entry: true, selection: false, warning: false, variables: [] as string[] };

describe("the Calculator's ctrl menu, as checked on a real CX II CAS", () => {
  it("greys Clear History on an empty page, and Paste until something's been copied", () => {
    expect(labels(calculatorContextMenu({ ...base, history: false, clip: false }))).toEqual([
      "Clear History [g]",
      "Cut [g]",
      "Copy [g]",
      "Paste [g]",
      "Delete [g]",
      "Select Variable",
      "Symbols...",
      "Math Templates...",
    ]);
    const m = calculatorContextMenu({ ...base, history: true, clip: true, selection: true });
    expect(labels(m).slice(0, 5)).toEqual(["Clear History", "Cut", "Copy", "Paste", "Delete"]);
  });

  it("opens Select Variable onto a greyed <none> with no variables, drawn enabled", () => {
    const sv = selectVariable([]);
    expect(looksOff(sv)).toBe(false);
    expect(sv.items?.map((i) => [i.label, looksOff(i)])).toEqual([["<none>", true]]);
    expect(selectVariable(["a", "b"]).items?.map((i) => i.label)).toEqual(["a", "b"]);
  });

  it("leads with Math Actions on a selected answer, not on its input", () => {
    const answer = calculatorContextMenu({ ...base, entry: false, answer: mathActions("5") });
    expect(answer.map((i) => i.label)).toEqual(["Math Actions", "Show Warning Info...", "Clear History", "Copy", "Delete"]);
    const input = calculatorContextMenu({ ...base, entry: false, answer: null });
    expect(input.map((i) => i.label)).toEqual(["Show Warning Info...", "Clear History", "Copy", "Delete"]);
  });
});

describe("Math Actions for an answer", () => {
  it("offers what the handheld offers for each kind of answer", () => {
    expect(mathActions("5")?.map((i) => i.label)).toEqual(["Try to Factor ..."]);
    expect(mathActions("1.5")).toBeNull();
    expect(mathActions("{1,2}")).toBeNull();
    expect(mathActions("x+y")?.map((i) => i.label)).toEqual(["Find Zeros ..."]);
    expect(mathActions("a*x^2-1")?.map((i) => i.label)).toEqual(["Find Zeros ..."]);
    expect(mathActions("x^2-1")?.map((i) => i.label)).toEqual(["Try to Factor ...", "Complete the Square ...", "Find Roots of Polynomial ...", "Find Zeros ..."]);
  });

  it("types completeSquare( with the answer and its variable", () => {
    const cs = mathActions("x^2-1")?.[1];
    expect(cs?.action).toEqual({ kind: "insert", text: "completeSquare(x^2-1,x)" });
  });
});
