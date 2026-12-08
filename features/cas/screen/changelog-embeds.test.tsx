// SPDX-License-Identifier: GPL-3.0-or-later
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Embed } from "./changelog-embeds";

describe(":::board", () => {
  it("links to the post it names", () => {
    const html = renderToStaticMarkup(<Embed type="board" arg="6" />);
    expect(html).toContain('href="https://feedback.useaxiom.app/posts/6"');
    expect(html).toContain("Asked for on the board");
  });

  it("draws nothing for a line that names no post", () => {
    expect(renderToStaticMarkup(<Embed type="board" arg="soon" />)).toBe("");
  });
});
