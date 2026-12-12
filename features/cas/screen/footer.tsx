// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * The foot of the page: Axiom's mark and name, who made it (nobody at Texas
 * Instruments), and the way to the privacy notice (src/privacy.tsx). Quiet by
 * design: two short lines under the calculator, so it never competes with the
 * work on screen. Its colours are the theme's ink (--color-ink), so a light
 * theme such as Paper reads it too. The mark isn't a link: the calculator has
 * no address of its own to return to. Feedback opens the feedback board
 * (feedback/, its own site) in a new tab, so the work on screen stays put;
 * Press-to-Test hides it, as nothing leaves the calculator during a test.
 * Report a bug opens a new bug report there with the details already in it
 * (bugReportUrl).
 */
import { cn } from "@/shared/lib/utils";
import { Bug, MessageSquarePlus, ShieldCheck } from "lucide-react";
import { privacyHref } from "@/src/route";
import { PTT } from "../state/ptt";

export const FEEDBACK_URL = "https://feedback.useaxiom.app";

/**
 * The board with a bug report ready to write: tagged Bug report, with Axiom's version, the kind of
 * page and the browser under the student's own words. They ride in the fragment, which the browser
 * never sends, so nothing leaves until Post; the board's composer reads them (feedback/src/board.tsx).
 */
export function bugReportUrl(app: string): string {
  const body = `What happened: \n\nWhat I expected: \n\n---\n\n- Axiom: v${__APP_VERSION__}\n- Page: ${app}\n- Browser: ${navigator.userAgent}`;
  return `${FEEDBACK_URL}/#${new URLSearchParams({ tag: "bug", body })}`;
}

const LINK =
  "flex items-center gap-1.5 rounded-md underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:opacity-80 aria-disabled:opacity-50 aria-disabled:pointer-events-none motion-reduce:transition-none";

/** `app` is the active page's app, for a bug report. */
export function Footer({ app, className }: { app: string; className?: string }) {
  return (
    <footer className={cn("mt-6 flex w-full flex-col gap-2 px-1 text-[12px] text-ink/60", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span className="flex items-center gap-2">
          <img src="icon.svg" alt="" width={16} height={16} className="size-4 rounded-[4px] opacity-80" />
          <span className="font-medium tracking-[-0.01em] text-ink/85">Axiom</span>
          <span className="max-sm:hidden">Free software, no account, no tracking</span>
        </span>
        <span className="flex items-center gap-4">
          {!PTT && (
            <>
              <a href={bugReportUrl(app)} target="_blank" rel="noopener" className={LINK}>
                <Bug size={13} aria-hidden />
                Report a bug
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={FEEDBACK_URL} target="_blank" rel="noopener" className={LINK}>
                <MessageSquarePlus size={13} aria-hidden />
                Feedback
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          )}
          <a href={privacyHref(location.pathname)} className={LINK}>
            <ShieldCheck size={13} aria-hidden />
            Privacy
          </a>
        </span>
      </div>
      <p className="text-ink/45">An independent project, not made, approved or endorsed by Texas Instruments.</p>
    </footer>
  );
}
