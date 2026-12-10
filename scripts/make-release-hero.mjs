// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * A release's hero for What's new: a grid of tiles round a big wordmark, each tile one
 * thing the release brings, drawn from real pieces of the app. Writes
 * assets/changelog/v<version>/hero.png (2400 × 1500), in the folder that holds the release's
 * other pictures; the release's first line in CHANGELOG.md names it. Each release rewrites the captures and the layout below for its own features
 * (0.4.0's, the calculator's, are in git history).
 *
 * 0.4.1 is the feedback board. Run `npm run dev` and `npm run feedback:dev` on an empty
 * local board, with feedback/.dev.vars holding Turnstile's test keys and
 * AGENT_TOKEN=hero-agent-token-0123456789 (feedback/README.md), then
 * `node scripts/make-release-hero.mjs 0.4.1 "December 2026"`. The script fills the board
 * with sample requests through its own API (as students, and as Axiom through the agent
 * API), backdates them so the times read naturally, and captures the board, a
 * discussion, the suggestion form, the roadmap and the calculator's footer at 2×. The
 * layout is HTML on the calculator's dev server, which lends it the page's own fonts.
 */
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";

const VERSION = process.argv[2] ?? "0.4.0";
const MONTH = process.argv[3] ?? new Date().toLocaleDateString("en-AU", { month: "long", year: "numeric" });
const URL = process.env.AXIOM_DEV_URL ?? "http://localhost:5173";
const FEEDBACK = process.env.FEEDBACK_URL ?? "http://localhost:5175";
const AGENT_TOKEN = process.env.FEEDBACK_AGENT_TOKEN ?? "hero-agent-token-0123456789";
const TMP = "/tmp/axiom-hero";
const DIR = `assets/changelog/v${VERSION}`;
const OUT = `${DIR}/hero.png`;
mkdirSync(TMP, { recursive: true });
mkdirSync(DIR, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: "dark" });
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

const boot = async (query = "") => {
  await page.goto(`${URL}/${query}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !document.getElementById("boot"), null, { timeout: 60_000 });
  await page.getByText("Engine ready").first().waitFor({ timeout: 60_000 });
};
const tool = async (name, args = {}) => {
  const r = await page.evaluate(([n, a]) => window.__tools[n].execute(a), [name, args]);
  if (r.isError) throw new Error(`${name}: ${r.content[0].text}`);
  return r.content[0].text;
};
const settle = async (ms = 900) => {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(ms);
};
const shot = async (locator, name) => {
  await settle();
  await locator.screenshot({ path: `${TMP}/${name}.png` });
  console.log(`captured ${name}`);
};
const screen = () => page.locator(".aspect-4\\/3.bg-casScreen").first();
// An installed add-on, opened from its icon in the header.
const addonsMenu = async (item) => {
  await page.getByRole("button", { name: item, exact: true }).first().click();
};

// ── The sample board ─────────────────────────────────────────────────────────
// Every write goes through the board's real API. Each sample student is a browser id of its
// own and, locally only, an address of its own (the dev server takes CF-Connecting-IP as
// sent; Cloudflare overwrites it), so the write limit sees a class, not one script.
let students = 0;
const student = () => {
  const n = ++students;
  return { "X-Feedback-Id": `hero-student-${String(n).padStart(8, "0")}`, "CF-Connecting-IP": `10.9.${n >> 8}.${n & 255}` };
};
const call = async (path, init) => {
  const r = await fetch(FEEDBACK + path, init);
  const body = await r.json();
  if (!r.ok) throw new Error(`${path}: ${body.error ?? r.status}`);
  return body;
};
const form = (fields) => Object.entries(fields).reduce((f, [k, v]) => (f.set(k, v), f), new FormData());
// Turnstile's test secret passes this dummy token, and only that secret does.
const post = async (title, body) => (await call("/api/posts", { method: "POST", headers: student(), body: form({ title, body, "cf-turnstile-response": "XXXX.DUMMY.TOKEN.XXXX" }) })).id;
const comment = (id, body) => call(`/api/posts/${id}/comments`, { method: "POST", headers: student(), body: form({ body }) });
const vote = async (id, n) => {
  for (let i = 0; i < n; i++) await call(`/api/posts/${id}/vote`, { method: "POST", headers: student() });
};
const axiom = (method, path, body) =>
  call(`/api/agent${path}`, { method, headers: { Authorization: `Bearer ${AGENT_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });

async function seedBoard() {
  if ((await call("/api/posts")).posts.length) throw new Error(`${FEEDBACK} already has posts: start it on an empty board (delete feedback/.wrangler).`);
  const DAY = 86_400_000;
  /** [title, description, votes, status, days ago] */
  const requests = [
    ["Show the steps when solve() works something out", "When I check homework I want to see how it got there, not just the answer. Even a working-out toggle for solve and factor would help.", 31, "review", 3],
    ["Plot relations like x²+y²=9 straight in Graphs", "Circles and ellipses come up all the time in Specialist. Rearranging into two functions every time is slow, and the handheld can't do it either.", 24, "planned", 6],
    ["Export Graphs pages to .tns", "My teacher opens everything in TI's software, so my graphs need to come across too.", 17, "started", 9],
    ["A matrix template with a grid I can resize", "Typing [[1,2][3,4]] on a phone is fiddly. A grid like the handheld's, where I can add rows and columns, would be much quicker.", 12, "open", 2],
    ["Printable sheet of keyboard shortcuts", "Something to stick next to the laptop until the keys are muscle memory.", 14, "completed", 20],
    ["Darker keypad for studying at night", "The keypad still feels bright next to the dark themes late at night.", 9, "open", 5],
    ["Shade inequalities in Graphs", "y > x² - 2 with the region filled in, like the handheld does.", 11, "planned", 4],
    ["Sync my documents between laptop and phone", "I start work at school and want to finish it on my phone.", 6, "rejected", 12],
    ["Bigger text option for the history", "Long answers get small on my laptop screen.", 8, "completed", 25],
  ];
  const ids = [];
  for (const [title, body, votes, status, days] of requests) {
    const id = await post(title, body);
    await vote(id, votes);
    if (status !== "open") await axiom("PATCH", `/posts/${id}`, { status });
    ids.push([id, days]);
  }
  const [solve, relations, , , , , , sync] = ids.map(([id]) => id);
  await comment(relations, "Yes please, I lose so much time splitting circles into two square roots.");
  const { commentId } = await axiom("POST", `/posts/${relations}/comments`, { body: "Love this one. It's planned for the next update: Graphs will take relations as you type them.", replyTo: 1 });
  await comment(relations, "Would it shade inequalities too?");
  await comment(solve, "This would help so much with checking working before tests.");
  await axiom("POST", `/posts/${sync}/comments`, { body: "We're keeping Axiom free of accounts and servers, so your work never leaves your device. Share links and Back Up Everything move documents between devices instead." });
  const copy = (await axiom("POST", "/posts", { title: "Copy a page as an image", body: "One click to put a page on the clipboard.", status: "planned" })).id;
  const python = (await axiom("POST", "/posts", { title: "Faster Python start-up", status: "started" })).id;
  const board = (await axiom("POST", "/posts", { title: "A place to suggest features", body: "This board.", status: "completed" })).id;
  await axiom("PATCH", `/posts/${relations}`, { position: 1 });
  // Spread the dates out, so the board reads like weeks of use rather than one minute.
  const sql = [
    ...ids.map(([id, days]) => `UPDATE posts SET created = ${Date.now() - days * DAY}, status_at = ${Date.now() - Math.min(days, 4) * DAY} WHERE id = ${id};`),
    `UPDATE posts SET created = ${Date.now() - 2 * DAY}, status_at = ${Date.now() - 2 * DAY} WHERE id IN (${copy}, ${python});`,
    `UPDATE posts SET created = ${Date.now() - 3 * DAY}, status_at = ${Date.now() - 3 * 3_600_000} WHERE id = ${board};`,
    // The thread on relations: the student, Axiom's reply a day later, then a follow-up.
    `UPDATE comments SET created = ${Date.now() - 4 * DAY} WHERE id < ${commentId};`,
    `UPDATE comments SET created = ${Date.now() - 3 * DAY} WHERE id = ${commentId};`,
    `UPDATE comments SET created = ${Date.now() - 2 * DAY} WHERE id > ${commentId};`,
  ].join(" ");
  execFileSync("npx", ["wrangler", "d1", "execute", "DB", "--local", "-c", "feedback/wrangler.jsonc", "--command", sql], { stdio: "ignore" });
  console.log(`seeded ${ids.length + 3} requests from ${students} sample students`);
}

// HERO_LAYOUT_ONLY=1 lays out the pieces already captured, to work on the layout alone.
if (!process.env.HERO_LAYOUT_ONLY) {
await seedBoard();

// The board, a discussion, the suggestion form and the roadmap, in a narrow window, so
// their text reads at the tiles' size.
const board = await context.newPage();
await board.setViewportSize({ width: 600, height: 1300 });
const pageShot = async (locator, name) => {
  await board.mouse.move(0, 0);
  await board.waitForTimeout(700);
  await locator.screenshot({ path: `${TMP}/${name}.png` });
  console.log(`captured ${name}`);
};
await board.goto(FEEDBACK, { waitUntil: "networkidle" });
await pageShot(board.locator("main"), "board");

// The suggestion form's last row: the name it will post under, and Post once Turnstile has passed and gone.
await board.setViewportSize({ width: 420, height: 1300 });
await board.getByPlaceholder("Suggest a feature").fill("Graph polar curves with sliders");
await board.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent === "Post" && !b.disabled), null, { timeout: 30_000 });
await pageShot(board.locator('form[aria-label="Suggest a feature"] p:has-text("appear as")').locator(".."), "compose");
await board.setViewportSize({ width: 600, height: 1300 });

await board.goto(`${FEEDBACK}/posts/2`, { waitUntil: "networkidle" });
await pageShot(board.locator('section[aria-labelledby="discussion"] > ol'), "discussion");

await board.setViewportSize({ width: 540, height: 1600 });
await board.goto(`${FEEDBACK}/roadmap`, { waitUntil: "networkidle" });
// The roadmap itself, not main, which stretches to the window.
await pageShot(board.locator("main > div").first(), "roadmap");

// The foot of the calculator in a narrower window (the bar, then the footer), with Feedback
// focused as a keyboard would leave it.
await page.setViewportSize({ width: 720, height: 1000 });
await boot();
const link = page.getByRole("link", { name: /^Feedback/ });
await link.scrollIntoViewIfNeeded();
await page.keyboard.press("Tab");
await link.focus();
await settle();
const foot = await page.locator("footer").first().boundingBox();
await page.screenshot({ path: `${TMP}/footer.png`, clip: { x: foot.x - 12, y: foot.y - 64, width: foot.width + 24, height: foot.height + 76 } });
console.log("captured footer");
}

// ── The layout ────────────────────────────────────────────────────────────────
const img = (name) => `data:image/png;base64,${readFileSync(`${TMP}/${name}.png`).toString("base64")}`;
const icon = `data:image/svg+xml;base64,${readFileSync("public/icon.svg").toString("base64")}`;
const [major, minor, patch] = VERSION.split(".");
// A patch release keeps its last number in the wordmark: "Axiom 0.4.1", not "Axiom 0.4".
const mark = patch && patch !== "0" ? VERSION : `${major}.${minor}`;

const html = `<!doctype html><html><head><style>
  @import url("/node_modules/@fontsource-variable/outfit/index.css");
  * { box-sizing: border-box; margin: 0 }
  html, body { width: 1600px; height: 1000px; background: transparent; overflow: hidden }
  body { font-family: "Outfit Variable", system-ui, sans-serif; color: #f2f2f2; -webkit-font-smoothing: antialiased }
  /* Three columns: 456 · 304 + 304 · 456 wide, 16 apart. */
  .grid { position: absolute; inset: 16px }
  .t { position: absolute; overflow: hidden; border-radius: 30px; background: #18181a; border: 1px solid #ffffff10;
    display: flex; flex-direction: column; align-items: center }
  .cap { font-size: 29px; font-weight: 500; letter-spacing: -0.01em; text-align: center; line-height: 1.15; padding: 0 20px }
  .top .cap { margin-top: 24px } .bottom { justify-content: flex-end } .bottom .cap { margin-bottom: 24px }
  .blue { background: linear-gradient(160deg, #1d4fb8 0%, #2c64c8 45%, #3f8fd6 100%); border-color: #ffffff22 }
  .crop { overflow: hidden; border-radius: 16px; box-shadow: 0 18px 50px #00000080, 0 0 0 1px #ffffff14; background: #121212 }
  .crop img { display: block; width: 100% }
</style></head><body><div class="grid">

  <!-- Left: the board, then a discussion. -->
  <div class="t top" style="left:0; top:0; width:456px; height:560px">
    <div class="cap">Suggest what comes next</div>
    <div class="crop" style="position:absolute; width: 396px; left: 30px; top: 82px; height: 520px"><img src="${img("board")}"></div>
  </div>
  <div class="t top" style="left:0; top:576px; width:456px; height:392px">
    <div class="cap">Hear back from Axiom</div>
    <div class="crop" style="position:absolute; width: 396px; left: 30px; top: 82px; padding: 14px 14px 0"><img src="${img("discussion")}"></div>
  </div>

  <!-- Centre: the wordmark, the version and the name, the footer. -->
  <div class="t" style="left:472px; top:0; width:624px; height:430px; justify-content:center; background:
      radial-gradient(120% 90% at 85% 10%, #6fb6ef55, transparent 55%),
      linear-gradient(150deg, #0f2f7a 0%, #1f55bd 48%, #2f7fd0 100%); border-color:#ffffff26">
    <svg width="100%" height="100%" viewBox="0 0 744 430" preserveAspectRatio="none" style="position:absolute; inset:0">
      <defs>
        <pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#ffffff" stroke-opacity="0.07"/></pattern>
        <linearGradient id="streak" x1="0" x2="1"><stop offset="0" stop-color="#bfe3ff" stop-opacity="0"/><stop offset="0.5" stop-color="#e6f4ff" stop-opacity="0.9"/><stop offset="1" stop-color="#bfe3ff" stop-opacity="0"/></linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="7"/></filter>
      </defs>
      <rect width="744" height="430" fill="url(#g)"/>
      <path d="M-20 400 C 180 400, 260 60, 420 140 S 640 0, 780 40" fill="none" stroke="url(#streak)" stroke-width="22" filter="url(#glow)" opacity="0.55"/>
      <path d="M-20 400 C 180 400, 260 60, 420 140 S 640 0, 780 40" fill="none" stroke="url(#streak)" stroke-width="2.5"/>
    </svg>
    <div style="position:relative; white-space: nowrap; font-size: ${mark.length > 3 ? 104 : 124}px; font-weight: 700; letter-spacing: -0.045em; line-height: 1;
      background: linear-gradient(180deg, #f4fbff 0%, #b9defc 100%); -webkit-background-clip: text; color: transparent;
      filter: drop-shadow(0 6px 24px #0a2a6a88)">Axiom ${mark}</div>
    <div style="position:relative; margin-top: 18px; font-size: 28px; font-weight: 500; color: #d9ecff; letter-spacing: -0.01em">The feedback board</div>
  </div>

  <div class="t" style="left:472px; top:446px; width:304px; height:250px; justify-content:center; gap: 14px">
    <img src="${icon}" style="width: 76px; height: 76px; border-radius: 18px; box-shadow: 0 12px 30px #00000080">
    <div style="text-align:center">
      <div style="font-size: 34px; font-weight: 600; color: #5aaee6; letter-spacing: -0.02em">Axiom ${VERSION}</div>
      <div style="font-size: 22px; color: #a3a3a3; margin-top: 2px">${MONTH}</div>
    </div>
  </div>
  <div class="t top" style="left:792px; top:446px; width:304px; height:250px">
    <div class="cap">No account needed</div>
    <div class="crop" style="position:absolute; width: 264px; left: 20px; top: 104px; padding: 12px"><img src="${img("compose")}"></div>
  </div>

  <div class="t top" style="left:472px; top:712px; width:624px; height:256px">
    <div class="cap">One click from the calculator</div>
    <div class="crop" style="position:absolute; width: 560px; left: 32px; top: 82px"><img src="${img("footer")}"></div>
  </div>

  <!-- Right: the roadmap. Its caption sits at the foot: What's new puts its close button over this tile's top corner. -->
  <div class="t blue bottom" style="left:1112px; top:0; width:456px; height:968px">
    <div class="crop" style="position:absolute; width: 396px; left: 30px; top: 34px; max-height: 838px"><img src="${img("roadmap")}"></div>
    <div class="cap" style="position:relative">See what's planned</div>
  </div>
</div></body></html>`;

const out = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 });
await out.goto(`${URL}/privacy`, { waitUntil: "domcontentloaded" });
await out.setContent(html, { waitUntil: "load" });
await out.evaluate(() => document.fonts.ready);
await out.waitForTimeout(500);
await out.screenshot({ path: OUT, omitBackground: true });
console.log(`wrote ${OUT}`);
await browser.close();
