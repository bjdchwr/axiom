// SPDX-License-Identifier: GPL-3.0-or-later
import { describe, expect, it } from "vitest";
import { blocks, cardsOf, bundledDraft, bundledReleases, parseChangelog, releaseOf, uncommittedOf } from "./changelog";

const MD = `
# A changelog

## Uncommitted

- A line that is never shown.

## [v0.4.0](https://example.com/compare/v0.3.0...v0.4.0) — 2026-12-01

![The hero](assets/readme/calculator.png)

A lede with [a link](docs/x.md).

### Added

- One thing.
- Another, with ![a picture](assets/a.png).

### Fixed

\`\`\`ts
const x = 1;
\`\`\`

---

## v0.3.0 — N/A

Just a sentence.

---
`;

describe("the changelog", () => {
  const releases = parseChangelog(MD);

  it("leaves the uncommitted notes out", () => {
    expect(releases.map((r) => r.version)).toEqual(["v0.4.0", "v0.3.0"]);
    expect(JSON.stringify(releases)).not.toContain("never shown");
  });

  it("reads the version, its link and its date", () => {
    expect(releases[0]).toMatchObject({ version: "v0.4.0", date: "2026-12-01", url: "https://example.com/compare/v0.3.0...v0.4.0" });
    expect(releases[1]).toMatchObject({ version: "v0.3.0", date: "N/A" });
    expect(releases[1]!.url).toBeUndefined();
  });

  it("takes the first picture as the hero and reads relative files from the release branch", () => {
    expect(releases[0]!.hero).toEqual({ src: "https://raw.githubusercontent.com/notnooob/axiom/release/assets/readme/calculator.png", alt: "The hero" });
    expect(releases[0]!.lede).toContain("(https://raw.githubusercontent.com/notnooob/axiom/release/docs/x.md)");
    expect(releases[0]!.sections[0]).toEqual({ title: "Added", body: "- One thing.\n- Another, with ![a picture](https://raw.githubusercontent.com/notnooob/axiom/release/assets/a.png)." });
    // A picture further down stays where it is.
    expect(releases[0]!.sections[1]!.body).toContain("const x = 1;");
    expect(releases[1]!.hero).toBeUndefined();
  });

  it("finds a version's release, or the newest", () => {
    expect(releaseOf(releases, "v0.3.0")!.version).toBe("v0.3.0");
    expect(releaseOf(releases, "v9.9.9")!.version).toBe("v0.4.0");
  });

  it("keeps a heading inside a fenced block as code", () => {
    const [only] = parseChangelog(`
## v1.0.0 — 2026-01-01

### Under the hood

\`\`\`md
## Not a release
### Not a section
\`\`\`
`);
    expect(only!.version).toBe("v1.0.0");
    expect(only!.sections).toHaveLength(1);
    expect(only!.sections[0]!.body).toContain("## Not a release");
  });

  it("keeps the uncommitted notes as a dev build's draft", () => {
    const draft = uncommittedOf(MD);
    expect(draft).toMatchObject({ version: "Uncommitted", date: "N/A", draft: true });
    expect(draft!.lede).toContain("A line that is never shown.");
    expect(draft!.url).toBeUndefined();
    expect(uncommittedOf("# A file with no draft")).toBeUndefined();
    expect(uncommittedOf("## Uncommitted\n\n## [v1.0.0](x) — 2026-01-01\n\nNotes.")).toBeUndefined();
  });

  it("reads a body's task lines and embeds, and neither inside a fence", () => {
    expect(blocks("- [x] done\n- [ ] later\n\n:::addon ai\n:::keys Ctrl+Shift+K\n:::release v0.3.0\n:::file src/main.tsx")).toEqual([
      { kind: "task", done: true, text: "done" },
      { kind: "task", done: false, text: "later" },
      { kind: "embed", type: "addon", arg: "ai" },
      { kind: "embed", type: "keys", arg: "Ctrl+Shift+K" },
      { kind: "embed", type: "release", arg: "v0.3.0" },
      { kind: "embed", type: "file", arg: "src/main.tsx" },
    ]);
    const fenced = "```md\n:::addon ai\n- [x] no\n```";
    expect(blocks(fenced)).toEqual([{ kind: "md", text: fenced }]);
  });

  it("draws a list of features as cards, and anything else as written", () => {
    const md = "Pick what you want.\n\n- **Graphs:** drag a curve\n  to reshape it.\n- [Practice](#addon:practice): endless questions.\n\n:::keys Ctrl+K\n\n- Plain line";
    expect(cardsOf(md)).toEqual({
      intro: "Pick what you want.",
      cards: [
        { title: "Graphs", body: "Drag a curve to reshape it.", embeds: [] },
        { title: "[Practice](#addon:practice)", body: "Endless questions.", embeds: [{ type: "keys", arg: "Ctrl+K" }] },
        { body: "Plain line", embeds: [] },
      ],
    });
    expect(cardsOf("- one item")).toBeNull();
    expect(cardsOf("- a\n- b\n\nA paragraph after.")).toBeNull();
    expect(cardsOf("- [x] done\n- b")).toBeNull();
  });

  it("parses the file this build ships with", () => {
    expect(bundledReleases.map((r) => r.version)).toEqual(["v0.4.1", "v0.4.0", "v0.3.0"]);
    expect(bundledReleases[0]).toMatchObject({ date: "2026-12-05", url: "https://github.com/notnooob/axiom/compare/v0.4.0...v0.4.1" });
    expect(bundledReleases[0]!.hero?.src).toContain("assets/changelog/0.4.1.png");
    expect(bundledReleases[0]!.sections.map((s) => s.title)).toContain("Under the hood");
    expect(bundledReleases[1]!.hero?.src).toContain("assets/changelog/0.4.0.png");
    expect(bundledReleases[2]!.sections.length).toBeGreaterThan(1);
    expect(bundledDraft).toMatchObject({ version: "Uncommitted", draft: true });
    expect(bundledDraft!.sections.length).toBeGreaterThan(0);
  });
});
