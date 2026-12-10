// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * The README's pictures, from the app itself: `npm run dev`, then
 * `node scripts/readme-shots.mjs`. Writes assets/readme/calculator.png (the whole
 * window), apps.png (six pages' screens), themes.png (four themes) and addons.png
 * (the store).
 *
 * The document is built through the assistant's own tools (addons/ai/tools.ts), caught with
 * a stand-in for WebMCP's document.modelContext, so every page is typed and evaluated
 * by the real engine, as a student would; no model and no key are involved.
 */
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const OUT = "assets/readme";
const TMP = "/tmp/axiom-readme-shots";
const URL = process.env.AXIOM_DEV_URL ?? "http://localhost:5173";
const W = 1200;
const H = 760;
mkdirSync(TMP, { recursive: true });

const browser = await chromium.launch();
// No service worker: one that updates reloads the page mid-shot.
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, serviceWorkers: "block", colorScheme: "dark" });
await context.addInitScript(() => {
  window.__tools = {};
  document.modelContext = {
    registerTool(t) {
      window.__tools[t.name] = t;
    },
    unregisterTool(n) {
      delete window.__tools[n];
    },
  };
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));

const boot = async () => {
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !document.getElementById("boot"), null, { timeout: 60_000 });
  await page.getByText("Engine ready").first().waitFor({ timeout: 60_000 });
};
/** The saved document, opened the way a student would: Home ▸ 3 Recent ▸ enter. */
const reopen = async () => {
  await page.keyboard.press("3");
  await page.waitForTimeout(500);
  await page.keyboard.press("Enter");
  await page.getByText("Worked examples").first().waitFor();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1200);
};
const tool = async (name, args = {}) => {
  const r = await page.evaluate(([n, a]) => window.__tools[n].execute(a), [name, args]);
  if (r.isError) throw new Error(`${name}: ${r.content[0].text}`);
  return r.content[0].text;
};
const screen = () => page.locator(".aspect-4\\/3.bg-casScreen").first();
const shotScreen = async (name) => {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(700);
  await screen().screenshot({ path: `${TMP}/${name}.png` });
};

await page.goto(URL, { waitUntil: "domcontentloaded" });
// The assistant's add-on registers the tools; the Studio theme is the page as it ships.
await page.evaluate(() => {
  localStorage.clear();
  localStorage.setItem("axiom.addons", JSON.stringify(["ai"]));
});
await boot();
await page.waitForFunction(() => window.__tools?.calculate, null, { timeout: 30_000 });

// 1.1 Calculator: four exact answers.
await tool("new_document", { first_page: "calculator", name: "Worked examples" });
await tool("calculate", { entries: ["solve(x^2-5x+6=0,x)", "d(x^3*sin(x),x)", "limit(sin(x)/x,x,0)", "factor(x^3-6x^2+11x-6)"] });

// 1.2 Graphs.
await tool("add_page", { app: "graphs" });
await tool("plot_function", { expression: "x^2-5x+6" });
await tool("plot_function", { expression: "2*sin(x)+1" });
await tool("set_window", { xmin: -2, xmax: 7, ymin: -3, ymax: 7 }).catch(() => undefined);
await shotScreen("graphs");

// 1.3 Geometry: a triangle, its circumcircle and live measurements.
await tool("add_page", { app: "geometry" });
await tool("construct_geometry", {
  objects: [
    { type: "point", name: "A", x: -4, y: -2 },
    { type: "point", name: "B", x: 4, y: -2.5 },
    { type: "point", name: "C", x: 1, y: 3 },
    { type: "triangle", points: ["A", "B", "C"], name: "t" },
    { type: "perpendicular_bisector", points: ["A", "B"], name: "p1" },
    { type: "perpendicular_bisector", points: ["B", "C"], name: "p2" },
    { type: "intersection", of: ["p1", "p2"], name: "O" },
    { type: "circle", points: ["O"], through: "A" },
    { type: "angle", points: ["B", "A", "C"] },
    { type: "area", of: ["t"] },
  ],
});
await shotScreen("geometry");

// 1.4 Lists & Spreadsheet and 1.5 Data & Statistics: one data set.
await tool("add_page", { app: "lists" });
await tool("set_list", { column: "A", name: "hours", values: ["1", "2", "3", "4", "5", "6", "7", "8", "10"] });
await tool("set_list", { column: "B", name: "score", values: ["52", "55", "61", "60", "68", "71", "70", "78", "84"] });
await shotScreen("lists");
await tool("add_page", { app: "datastats" });
await tool("configure_data_stats", { x: "hours", y: "score", plot: "scatter", regression: "LinRegMx", diagnostics: true });
await shotScreen("datastats");

// 1.6 Notes: maths boxes worked out in the problem.
await tool("add_page", { app: "notes" });
await tool("write_notes", {
  paragraphs: [
    "A ball's height is h(t) = 20t − 5t² metres.",
    "Define it: [[h(t):=20t-5t^2]]",
    "It lands when [[solve(h(t)=0,t)]] seconds.",
    "Highest point at [[fMax(h(t),t)]], height [[h(2)]] m.",
  ],
});
await shotScreen("notes");

// 1.7 Python, run into its Shell.
await tool("add_page", { app: "python" });
await tool("python", {
  source: "from math import comb\n\nfor n in range(7):\n    print(' '.join(str(comb(n, k)) for k in range(n + 1)).center(30))\n",
  run: true,
});
await shotScreen("python");

// The rest is the app as it ships: the assistant uninstalled, the document reopened on its Calculator page.
await tool("select_page", { index: 0 });
await tool("save_document", { name: "Worked examples" });
await page.evaluate(() => localStorage.setItem("axiom.addons", "[]"));
for (const theme of ["studio", "paper", "graphite", "dock", "split"]) {
  await page.evaluate((t) => localStorage.setItem("axiom.theme", JSON.stringify(t)), theme);
  await boot();
  await reopen();
  await page.screenshot({ path: `${TMP}/${theme === "studio" ? "window" : `theme-${theme}`}.png` });
}

// The add-on store, over the Studio page.
await page.evaluate(() => localStorage.setItem("axiom.theme", JSON.stringify("studio")));
await boot();
await page.locator('button[aria-label="Browse add-ons"]').first().click();
const store = page.getByRole("dialog").first();
await store.waitFor();
await page.waitForTimeout(1500);
await store.screenshot({ path: `${TMP}/store.png` });

/** Lay pictures out as HTML and screenshot the result: the same way make-banners.mjs draws. */
const src = (name) => `data:image/png;base64,${readFileSync(`${TMP}/${name}.png`).toString("base64")}`;
const compose = async (file, width, html) => {
  const p = await context.newPage();
  await p.setViewportSize({ width, height: 400 });
  await p.setContent(`<!doctype html><html><head><style>
    * { box-sizing: border-box; margin: 0 }
    body { background: transparent; font: 500 15px/1.3 -apple-system, "Segoe UI", system-ui, sans-serif; color: #a3a3a3 }
    .frame { background: #121212; border: 1px solid #ffffff12; border-radius: 22px; padding: 28px }
    .grid { display: grid; gap: 22px 18px }
    figure img { display: block; width: 100%; border-radius: 6px; border: 1px solid #ffffff14 }
    figcaption { margin-top: 9px; padding-left: 2px }
  </style></head><body><div class="frame">${html}</div></body></html>`);
  await p.waitForLoadState("load");
  await p.locator(".frame").screenshot({ path: `${OUT}/${file}`, omitBackground: true });
  await p.close();
  console.log(`wrote ${OUT}/${file}`);
};
const fig = (name, caption) => `<figure><img src="${src(name)}" alt=""><figcaption>${caption}</figcaption></figure>`;

mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/calculator.png`, readFileSync(`${TMP}/window.png`));
console.log(`wrote ${OUT}/calculator.png`);
await compose(
  "apps.png",
  1200,
  `<div class="grid" style="grid-template-columns: repeat(3, 1fr)">
    ${fig("graphs", "Graphs")}${fig("geometry", "Geometry")}${fig("lists", "Lists &amp; Spreadsheet")}
    ${fig("datastats", "Data &amp; Statistics")}${fig("notes", "Notes")}${fig("python", "Python")}
  </div>`,
);
await compose(
  "themes.png",
  1200,
  `<div class="grid" style="grid-template-columns: repeat(2, 1fr)">
    ${fig("theme-paper", "Paper")}${fig("theme-graphite", "Graphite")}${fig("theme-dock", "Dock")}${fig("theme-split", "Split")}
  </div>`,
);
writeFileSync(`${OUT}/addons.png`, readFileSync(`${TMP}/store.png`));
console.log(`wrote ${OUT}/addons.png`);

if (errors.length) console.error("page errors:", errors.slice(0, 5));
await browser.close();
