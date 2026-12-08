// SPDX-License-Identifier: GPL-3.0-or-later
import { test, describe } from "@e2e-dev/web";
import { expect } from "e2e";
import { openGraphs } from "./helpers";

// The foot of the page (screen/footer.tsx): the way to the feedback board, a site of its own.
describe("footer", () => {
  test("links to the feedback board in a new tab", async ({ app, screen }) => {
    await app.open("/");
    const feedback = screen.getByRole("link", "Feedback (opens in a new tab)");

    await expect(feedback).toHaveAttribute("href", "https://feedback.useaxiom.app");
    await expect(feedback).toHaveAttribute("target", "_blank");
  });

  test("Report a bug opens a bug report on the board with the page's app filled in", async ({ app, screen }) => {
    await openGraphs(app, screen);
    const report = screen.getByRole("link", "Report a bug (opens in a new tab)");

    // The details ride in the fragment (URLSearchParams: a space is +, a colon %3A).
    await expect(report).toHaveAttribute("href", /^https:\/\/feedback\.useaxiom\.app\/#tag=bug&body=.*-\+Page%3A\+Graphs%0A/);
    await expect(report).toHaveAttribute("target", "_blank");
  });
});
