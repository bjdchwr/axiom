// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * Live pieces a release's notes can hold, beside its markdown:
 *
 *   [Lessons](#addon:lessons)   an inline link to the store's listing, with a
 *                               preview card on hover (AddonLink, below)
 *   :::keys Ctrl+Shift+K        the keys as keycaps
 *   :::release v0.3.0           a chip that turns to that release's notes
 *   :::file src/main.tsx        a file in the repo on main, opened on GitHub
 *   :::board 12                 "Asked for on the board", opening that post on the
 *                               feedback board (under the note it answers)
 *
 * A `:::type` line draws nothing when it names something Axiom hasn't got, as a
 * citation that points at nothing does.
 */
import { ChevronRight, ExternalLink, FileCode2, MessageSquarePlus, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Tooltip } from "@/components/motion/tooltip";
import { ADDONS } from "../addons/registry";
import { Tile } from "../addons/addons-panel";
import { PTT } from "../state/ptt";
import { SOURCE_URL } from "./changelog";
import { FEEDBACK_URL } from "./footer";

/** `#addon:<id>`, which a release's markdown links to (see the file comment). */
const ADDON = /^#addon:(.+)$/;

/**
 * An add-on's name as a link: the theme's underline, the header's hover wash,
 * and a preview on hover — its icon, name, author and what it does — which is
 * itself a button, so either the name or the preview opens the store's listing.
 */
export function AddonLink({ href, onOpen, children }: { href: string; onOpen: (id: string) => void; children: ReactNode }) {
  const id = ADDON.exec(href)?.[1];
  const a = id ? ADDONS.find((x) => x.id === id) : undefined;
  if (!a) return <>{children}</>;
  return (
    <Tooltip
      side="top"
      align="start"
      sideOffset={8}
      className="rounded-2xl border-white/12 bg-[#181818] px-3 py-2.5 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.75)]"
      content={
        <button
          type="button"
          onClick={() => onOpen(a.id)}
          data-cuelume-navigate
          className="block w-60 cursor-pointer text-left active:opacity-80 disabled:opacity-50 disabled:pointer-events-none"
        >
          <span className="flex items-center gap-2.5">
            <Tile a={a} className="size-8 rounded-[0.6rem]" iconSize={17} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-foreground">{a.name}</span>
              <span className="block truncate text-[12px] text-neutral-500">by {a.author}</span>
            </span>
            <ChevronRight size={14} aria-hidden className="shrink-0 text-neutral-500" />
          </span>
          <span className="mt-2 block text-[12px] leading-relaxed whitespace-normal text-neutral-400">{a.tagline}</span>
        </button>
      }
    >
      <a
        href={href}
        onClick={(e) => {
          e.preventDefault();
          onOpen(a.id);
        }}
        data-cuelume-navigate
        className="-mx-1 rounded-md px-1 py-0.5 underline-offset-2 transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:opacity-80 aria-disabled:opacity-50 aria-disabled:pointer-events-none"
      >
        {children}
      </a>
    </Tooltip>
  );
}

export function Embed({
  type,
  arg,
  onShow,
}: {
  type: string;
  arg: string;
  /** Turn to this release's notes; without it the line is plain, as in the update notice. */
  onShow?: (version: string) => void;
}) {
  if (type === "keys") {
    const caps = arg.split(/[+\s]+/).filter(Boolean);
    if (!caps.length) return null;
    return (
      <p className="my-3 flex flex-wrap items-center gap-1">
        {caps.map((cap, i) => (
          <kbd
            key={i}
            className="rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-sans text-[12px] font-medium text-neutral-200 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]"
          >
            {cap}
          </kbd>
        ))}
      </p>
    );
  }

  if (type === "release") {
    if (!arg) return null;
    const pill = "my-2 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-neutral-300";
    const label = (
      <>
        <Sparkles size={12} aria-hidden /> What changed in {arg}
      </>
    );
    // Nowhere to go in the update notice, which shows one release.
    if (!onShow) return <span className={pill}>{label}</span>;
    return (
      <button
        type="button"
        onClick={() => onShow(arg)}
        data-cuelume-navigate
        className={`${pill} cursor-pointer transition-colors hover:bg-white/[0.09] hover:text-foreground active:opacity-80 disabled:opacity-50 disabled:pointer-events-none`}
      >
        {label}
      </button>
    );
  }

  if (type === "file") {
    if (!arg) return null;
    return (
      <a
        href={SOURCE_URL + arg}
        target="_blank"
        rel="noreferrer"
        data-cuelume-navigate
        className="my-2 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[12px] text-neutral-400 transition-colors hover:bg-white/[0.08] hover:text-neutral-200 active:opacity-80 aria-disabled:opacity-50 aria-disabled:pointer-events-none motion-reduce:transition-none"
      >
        <FileCode2 size={13} aria-hidden className="shrink-0" />
        <span className="truncate">{arg}</span>
        <ExternalLink size={11} aria-hidden className="shrink-0" />
      </a>
    );
  }

  if (type === "board") {
    const id = /^#?(\d+)$/.exec(arg)?.[1];
    if (!id) return null;
    // self-start: a card lays its embeds out in a column, which would stretch it.
    const pill = "my-2 inline-flex self-start items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-neutral-300";
    const label = (
      <>
        <MessageSquarePlus size={12} aria-hidden /> Asked for on the board
      </>
    );
    // Press-to-Test hides the board (screen/footer.tsx), so the note only says so.
    if (PTT) return <span className={pill}>{label}</span>;
    return (
      <a
        href={`${FEEDBACK_URL}/posts/${id}`}
        target="_blank"
        rel="noopener"
        data-cuelume-navigate
        className={`${pill} transition-colors hover:bg-white/[0.09] hover:text-foreground active:opacity-80 aria-disabled:opacity-50 aria-disabled:pointer-events-none motion-reduce:transition-none`}
      >
        {label}
        <ExternalLink size={11} aria-hidden />
        <span className="sr-only"> (post {id}, opens in a new tab)</span>
      </a>
    );
  }

  return null;
}
