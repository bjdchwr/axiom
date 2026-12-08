// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * What's new: the changelog (CHANGELOG.md) in a modal, opened from the version
 * beside Axiom's name or by itself once after an update.
 *
 * The rail down the left is every release, newest first, so an earlier one is
 * one click away; a phone gets the same list as a row of chips instead. The
 * notice that opens by itself after an update (`single`) shows that release
 * alone: nothing to browse to, since only the one it updated to is news. The
 * release's first picture is its hero above the title, then its markdown, a
 * section at a time (Added, Changed, Fixed, …), each with its own icon and
 * brought in on its own beat as the release changes.
 *
 * The copy comes from the release branch when the modal opens (so a release's notes are right
 * without a new build) and from the copy this build shipped with until then,
 * which is also what opens offline. "Uncommitted" never reaches the screen.
 */
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Calculator, ChevronDown, ChevronLeft, ChevronRight, Code2, ExternalLink, Info, ListPlus, Minus, Palette, Plus, Puzzle, Share2, ShieldCheck, Sparkles, Usb, Wand2, Wrench, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as React from "react";
import { AnimatedBadge } from "@/components/motion/animated-badge";
import { Button } from "@/components/motion/button/base";
import { CenterMorphModal, CenterMorphModalContent } from "@/components/motion/center-morph-modal";
import { ImageViewer, ImageViewerContent, ImageViewerThumbnail } from "@/components/motion/morphing-lightbox";
import { Checkbox } from "@/components/motion/checkbox";
import { SharedLayoutBg } from "@/components/motion/shared-layout-bg";
import { Tooltip } from "@/components/motion/tooltip";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { cue } from "../sound";
import { PTT } from "../state/ptt";
import { APP_VERSION, CHANGELOG_URL, blocks, bundledDraft, bundledReleases, cardsOf, parseChangelog, releaseOf, type Block, type Card, type Release } from "./changelog";
import { AddonLink, Embed } from "./changelog-embeds";
import { ADDONS } from "../addons/registry";
import { Tile } from "../addons/addons-panel";

// The reply renderer (Streamdown, KaTeX, shiki) is heavy: it arrives when the
// modal first opens, and until then a release shows as plain text.
const loadMarkdown = () => import("@/components/markdown");
const LazyMarkdown = React.lazy(() => loadMarkdown().then((m) => ({ default: m.Markdown })));
function Markdown(props: React.ComponentProps<typeof LazyMarkdown>) {
  return (
    <React.Suspense fallback={<p className={cn("whitespace-pre-wrap", props.className)}>{props.children}</p>}>
      <LazyMarkdown {...props} />
    </React.Suspense>
  );
}

/**
 * A section's icon and tint, from its heading: the technical kinds (Added, Changed, Fixed, …) in
 * their own colours, and a release's own headings ("Your handheld, on a cable") in Axiom's blue.
 */
const FEATURE = "bg-sky-500/10 text-sky-300";
const KINDS: [RegExp, LucideIcon, string][] = [
  [/^added/i, Plus, "bg-emerald-500/10 text-emerald-400"],
  [/closer|calculator/i, Calculator, FEATURE],
  [/handheld|cable/i, Usb, FEATURE],
  [/share|save/i, Share2, FEATURE],
  [/add-?on/i, Puzzle, FEATURE],
  [/make it yours|theme/i, Palette, FEATURE],
  [/^(changed|improved)/i, Wand2, "bg-sky-500/10 text-sky-400"],
  [/^fixed/i, Wrench, "bg-amber-500/10 text-amber-400"],
  [/^(removed|deprecated)/i, Minus, "bg-rose-500/10 text-rose-400"],
  [/^security/i, ShieldCheck, "bg-violet-500/10 text-violet-400"],
  [/^(under the hood|internals)/i, Code2, "bg-white/[0.06] text-neutral-300"],
  [/^(also|more)/i, ListPlus, "bg-white/[0.06] text-neutral-300"],
  [/^(good to know|notes)/i, Info, "bg-white/[0.06] text-neutral-300"],
];
const kindOf = (title: string) => KINDS.find(([re]) => re.test(title)) ?? [null, Sparkles, FEATURE];

/** "2026-12-01" as the day it shipped; N/A is a release that hasn't. */
function when(date: string): string {
  if (!date || /^n\/?a$/i.test(date)) return "Unreleased";
  return date;
}

const NOTES =
  "text-[13px] leading-relaxed text-neutral-300 [&_p]:my-0 [&_p+p]:mt-2.5 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_li]:marker:text-neutral-600 [&_strong]:font-semibold [&_strong]:text-neutral-100 [&_code]:rounded [&_code]:bg-white/[0.07] [&_code]:px-1 [&_code]:py-px [&_code]:text-[0.92em] [&_a]:text-sky-300 [&_a]:underline [&_a]:decoration-sky-300/40 [&_a]:underline-offset-2 hover:[&_a]:decoration-sky-300 [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-white/15 [&_blockquote]:pl-3 [&_blockquote]:text-neutral-400 [&_h4]:mt-4 [&_h4]:text-[12px] [&_h4]:font-semibold [&_h4]:text-neutral-200 [&_img]:rounded-xl [&_img]:border [&_img]:border-white/10 [&_hr]:my-4 [&_hr]:border-white/10";
/** A release's welcome: the first thing read, so a step larger than the notes and kept to a readable measure. */
const LEDE = "text-[15px] leading-relaxed text-neutral-300 [&_p]:my-0 [&_p+p]:mt-3 [&_strong]:font-semibold [&_strong]:text-neutral-100 [&_a]:text-sky-300 [&_a]:underline [&_a]:decoration-sky-300/40 [&_a]:underline-offset-2";
/** A release's markdown sits on a narrow column: a table fills it evenly and its cells wrap (Streamdown's own cells never do). */
const WIDE = `${NOTES} [&_table]:w-full [&_table]:table-fixed [&_table]:text-[12px] sm:[&_table]:text-[12px] [&_table_th]:whitespace-normal [&_table_td]:whitespace-normal [&_table_th]:px-2 [&_table_td]:px-2 [&_table_th]:[overflow-wrap:anywhere] [&_table_td]:[overflow-wrap:anywhere]`;

/**
 * A release's body in order: its markdown, its `- [x]` task lines (beUI's
 * checkbox, read-only because the notes are a record, not a to-do list) and
 * its `:::type` embeds.
 */
function Body({ md, className, onShow, onAddon }: { md: string; className: string; onShow?: (version: string) => void; onAddon?: (id: string) => void }) {
  // `[Lessons](#addon:lessons)` is the add-on link; every other link stays as it is.
  const addonLinks = onAddon
    ? (href: string, children: React.ReactNode) => (href.startsWith("#addon:") ? <AddonLink href={href} onOpen={onAddon}>{children}</AddonLink> : undefined)
    : undefined;
  const bs = blocks(md);
  return bs.map((b, i) => {
    if (b.kind === "task") return <Checkbox key={i} checked={b.done} onCheckedChange={() => undefined} disabled label={b.text} className="my-1.5" />;
    if (b.kind === "embed")
      // An embed under a list line belongs to it, so it sits where the item's text does.
      return (
        <div key={i} className={afterList(bs[i - 1]) ? "pl-9.5" : undefined}>
          <Embed type={b.type} arg={b.arg} onShow={onShow} />
        </div>
      );
    return (
      <Markdown key={i} className={cn(className, bs[i - 1]?.kind === "task" && "mt-4")} {...(addonLinks ? { renderLink: addonLinks } : {})}>
        {b.text}
      </Markdown>
    );
  });
}

/** Whether a block ends on a list line: an embed after it belongs to that item. */
function afterList(block: Block | undefined): boolean {
  if (!block || block.kind !== "md") return false;
  const last = block.text.trimEnd().split("\n").pop() ?? "";
  return /^\s*(?:[-*+]|\d+[.)])\s/.test(last);
}

export function ChangelogPanel({
  open,
  onOpenChange,
  /** The release to open on: the running version's, or the newest. */
  at = APP_VERSION,
  /** An add-on embed's card opens its listing in Add-ons. */
  onOpenAddon,
  /** The notice after an update: that release alone, with nothing to flick through. */
  single = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  at?: string;
  onOpenAddon?: (id: string) => void;
  single?: boolean;
}) {
  const [releases, setReleases] = useState(bundledReleases);
  const [picked, setPicked] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const sections = useRef<(HTMLElement | null)[]>([]);
  const reduce = useReducedMotionConfig();

  // The release branch's copy, when the modal is asked for: a release writes its notes as it
  // ships, so they're right without waiting for a new build. Press-to-Test
  // reads nothing from the network; this build's copy is enough there.
  useEffect(() => {
    if (!open || PTT) return;
    let live = true;
    fetch(CHANGELOG_URL, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((md) => {
        const next = parseChangelog(md);
        if (live && next.length) setReleases(next);
      })
      .catch(() => undefined); // Offline, or the release branch has no changelog yet: this build's copy stands.
    return () => {
      live = false;
    };
  }, [open]);

  // Each open starts again on the version this build is on.
  useEffect(() => {
    if (open) setPicked(null);
  }, [open]);

  // A cue stacks on the one that opened the modal: the unfold's open, then the
  // release landing, so the pair reads as one gesture with an arrival.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => cue("ready", { emphasis: "subtle", volume: 0.5 }), 420);
    return () => clearTimeout(t);
  }, [open]);

  // A dev build opens on the next release's notes, so CHANGELOG.md reads as it's
  // written; a release build never has them at all.
  const all = import.meta.env.DEV && bundledDraft ? [bundledDraft, ...releases] : releases;
  const start = import.meta.env.DEV && bundledDraft ? bundledDraft.version : at;

  const release = picked ? releaseOf(all, picked) : releaseOf(all, start);
  const index = release ? all.indexOf(release) : 0;

  useEffect(() => {
    if (release) scroller.current?.scrollTo({ top: 0 });
    // Only a change of release scrolls: the release branch's copy may replace the build's
    // while the same release is being read.
  }, [release?.version]);

  const show = (next: Release | undefined) => {
    if (!next || next.version === release?.version) return;
    setPicked(next.version);
  };
  const step = (by: 1 | -1) => show(all[index + by]);
  const jump = (version: string) => show(all.find((r) => r.version === version));

  return (
    <CenterMorphModal
      open={open}
      onOpenChange={(o) => {
        if (!o) cue("close");
        onOpenChange(o);
      }}
    >
      <CenterMorphModalContent
        ariaLabel="What's new in Axiom"
        showCloseButton
        // A title bar (the notice's, or a phone's row of chips) is thin, so the close button is too, seated in
        // it rather than over its edge; on a desktop the rail has none, and the button keeps its corner.
        closeClassName={single ? "top-1 right-3 h-7 w-7" : "top-2 right-3 h-7 w-7 md:top-4 md:right-4 md:h-8 md:w-8"}
        className="dark max-w-5xl font-sans text-foreground"
      >
        <div className="flex h-[min(52rem,calc(100dvh-3rem))] flex-col md:flex-row">
          {/* Every release, newest first: the flick through earlier ones. */}
          <nav aria-label="Releases" className={cn("w-48 shrink-0 flex-col border-r border-border bg-white/[0.015] p-3", single ? "hidden" : "hidden md:flex")}>
            <p className="flex items-center gap-2 px-2 pt-1 pb-3 text-base font-semibold">
              <Sparkles size={16} aria-hidden /> What's new
            </p>
            <SharedLayoutBg inset={0} className="grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto" pillClassName="rounded-lg bg-white/[0.04]">
              {all.map((r) => (
                <button
                  key={r.version}
                  type="button"
                  data-cuelume-select
                  aria-current={r.version === release?.version ? "true" : undefined}
                  onClick={() => show(r)}
                  className={cn(
                    "group/release block w-full rounded-lg px-2.5 py-1.5 text-left transition-colors",
                    r.version === release?.version && "bg-white/[0.08]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/60 active:opacity-80 disabled:opacity-50 disabled:pointer-events-none")}
                >
                  <span className={cn("block text-sm font-medium", r.version === release?.version ? "text-foreground" : "text-neutral-300 group-hover/release:text-foreground")}>
                    {r.version}
                  </span>
                  <span className="block text-[12px] text-neutral-500">
                    {r.draft ? "Draft · dev only" : when(r.date)}
                    {r.version === APP_VERSION && " · you're on this"}
                  </span>
                </button>
              ))}
            </SharedLayoutBg>
            <a
              href="https://github.com/notnooob/axiom/blob/release/CHANGELOG.md"
              target="_blank"
              rel="noreferrer"
              data-cuelume-navigate
              className="mt-3 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-neutral-500 transition-colors hover:bg-white/[0.04] hover:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/60 active:opacity-80 aria-disabled:opacity-50 aria-disabled:pointer-events-none motion-reduce:transition-none"
            >
              Every release on GitHub <ExternalLink size={12} aria-hidden />
            </a>
          </nav>

          <div className="flex min-w-0 flex-1 flex-col">
            {/* A phone has no room for the rail: the same list as a row of chips. The update notice keeps the title and no list. */}
            <div className={cn("flex items-center gap-2 border-b border-border p-2 pr-14", !single && "md:hidden")}>
              <p className="flex shrink-0 items-center gap-1.5 pl-1 text-sm font-semibold">
                <Sparkles size={15} aria-hidden /> What's new
              </p>
              {!single && (
                <div className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {all.map((r) => (
                    <button
                      key={r.version}
                      type="button"
                      data-cuelume-select
                      aria-current={r.version === release?.version ? "true" : undefined}
                      onClick={() => show(r)}
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors",
                        r.version === release?.version ? "bg-white/[0.1] text-foreground" : "text-neutral-400 hover:bg-white/[0.05]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/60 active:opacity-80 disabled:opacity-50 disabled:pointer-events-none")}
                    >
                      {r.version}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <AnimatePresence mode="wait" initial={false}>
                {release && (
                  <motion.article
                    key={release.version}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: reduce ? 0.12 : 0.24, ease: EASE_OUT }}
                  >
                    {release.hero && (
                      // Under a desktop's bare corner the hero starts below the close button, so it's never covered.
                      <div className={cn("px-6 pt-6", !single && "md:pt-14")}>
                        <Hero key={release.version} id={`hero-${release.version}`} src={release.hero.src} alt={release.hero.alt} caption={`What's new in ${release.version}`} />
                      </div>
                    )}

                    <header className="px-6 pt-6">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <h2 className="text-3xl font-bold tracking-[-0.03em]">{release.version}</h2>
                        <span className="text-xs tabular-nums text-neutral-500">{when(release.date)}</span>
                        {release.draft && (
                          <AnimatedBadge status="warning" size="sm">
                            Draft
                          </AnimatedBadge>
                        )}
                        {release.version === APP_VERSION && (
                          <AnimatedBadge status="success" size="sm">
                            You're on this
                          </AnimatedBadge>
                        )}
                        {release.url && (
                          <a
                            href={release.url}
                            target="_blank"
                            rel="noreferrer"
                            data-cuelume-navigate
                            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-neutral-400 transition-colors hover:text-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/60 active:opacity-80 aria-disabled:opacity-50 aria-disabled:pointer-events-none motion-reduce:transition-none"
                          >
                            Every change <ExternalLink size={12} aria-hidden />
                          </a>
                        )}
                      </div>
                      <div className="mt-3">
                        <Body md={release.lede} className={LEDE} {...(single ? {} : { onShow: jump })} {...(onOpenAddon ? { onAddon: onOpenAddon } : {})} />
                      </div>
                      {/* A long release's sections as a row to jump along, so its shape reads before the first scroll. */}
                      {release.sections.length > 2 && (
                        <nav aria-label="Sections" className="mt-4 flex flex-wrap gap-2">
                          {release.sections.map((section, i) => {
                            const [, Icon] = kindOf(section.title);
                            return (
                              <button
                                key={section.title}
                                type="button"
                                data-cuelume-navigate
                                onClick={() => sections.current[i]?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" })}
                                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-[12px] font-medium text-neutral-300 transition-colors hover:bg-white/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/60 active:opacity-80 disabled:opacity-50 disabled:pointer-events-none motion-reduce:transition-none"
                              >
                                <Icon size={12} aria-hidden />
                                {section.title}
                              </button>
                            );
                          })}
                        </nav>
                      )}
                    </header>

                    <div className="px-6 pt-2 pb-10">
                      {release.sections.map((section, i) => (
                        <Section
                          key={section.title}
                          ref={(el) => {
                            sections.current[i] = el;
                          }}
                          title={section.title}
                          body={section.body}
                          beat={i}
                          reduce={Boolean(reduce)}
                          {...(single ? {} : { onShow: jump })}
                          {...(onOpenAddon ? { onAddon: onOpenAddon } : {})}
                        />
                      ))}
                    </div>
                  </motion.article>
                )}
              </AnimatePresence>
            </div>

            {/* Flick to the release either side of this one. */}
            {!single && all.length > 0 && (
              <div className="flex items-center justify-between gap-2 border-t border-border p-2">
                <Tooltip content={all[index + 1] ? `${all[index + 1]!.version} — ${when(all[index + 1]!.date)}` : "No earlier release"}>
                  <Button variant="ghost" size="sm" disabled={!all[index + 1]} onClick={() => step(1)} data-cuelume-navigate className="rounded-full pl-2">
                    <ChevronLeft size={16} aria-hidden /> Older
                  </Button>
                </Tooltip>
                <span className="text-[12px] tabular-nums text-neutral-500">
                  {index + 1} of {all.length}
                </span>
                <Tooltip content={all[index - 1] ? `${all[index - 1]!.version} — ${when(all[index - 1]!.date)}` : "This is the newest"}>
                  <Button variant="ghost" size="sm" disabled={!all[index - 1]} onClick={() => step(-1)} data-cuelume-navigate className="rounded-full pr-2">
                    Newer <ChevronRight size={16} aria-hidden />
                  </Button>
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      </CenterMorphModalContent>
    </CenterMorphModal>
  );
}

/**
 * A release's hero: the whole picture at its own shape (it's a grid of tiles, and cropping or
 * shading it would hide some), and a click opens it full size with zoom, as the add-on store's
 * screenshots do. The viewer needs the picture's size, so until it has loaded it's a plain image.
 */
function Hero({ id, src, alt, caption }: { id: string; src: string; alt: string; caption: string }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setSize({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = src;
    return () => {
      img.onload = null;
    };
  }, [src]);
  if (!size) return <img src={src} alt={alt} className="block h-auto w-full rounded-xl" />;
  return (
    <ImageViewer images={[{ id, src, alt, caption, width: size.w, height: size.h }]} label="Release picture" onValueChange={(open) => cue(open ? "open" : "close")}>
      <ImageViewerThumbnail imageId={id} className="block w-full cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/60" imageClassName="block h-auto w-full" />
      <ImageViewerContent />
    </ImageViewer>
  );
}

type SectionProps = { title: string; body: string; beat: number; reduce: boolean; onShow?: (version: string) => void; onAddon?: (id: string) => void };

/**
 * One section of a release, drawn for what it holds: a list of features as cards (each lead a
 * title), Fixed as a compact list, Under the hood folded away for whoever wants it, and anything
 * else as written. The section and its cards come in on their own beat as a release opens.
 */
const Section = React.forwardRef<HTMLElement, SectionProps>(function Section({ title, body, beat, reduce, onShow, onAddon }, ref) {
  const [, Icon, tint] = kindOf(title);
  const links = { ...(onShow ? { onShow } : {}), ...(onAddon ? { onAddon } : {}) };
  const enter = {
    initial: reduce ? false : ({ opacity: 0, y: 8 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.24, ease: EASE_OUT, delay: reduce ? 0 : Math.min(beat, 6) * 0.045 },
  };

  if (/^(under the hood|internals)/i.test(title))
    return (
      <motion.section ref={ref} {...enter} className="mt-10 scroll-mt-4">
        <details className="group rounded-lg border border-border">
          <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg px-4 py-3 text-[13px] font-semibold text-neutral-300 transition-colors hover:text-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/60 motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-md", tint)}>
              <Icon size={13} aria-hidden />
            </span>
            {title}
            <span className="text-neutral-500">for the curious</span>
            <ChevronDown size={15} aria-hidden className="ml-auto text-neutral-500 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <div className="border-t border-border px-4 py-3">
            <Body md={body} className={WIDE} {...links} />
          </div>
        </details>
      </motion.section>
    );

  const fixed = /^fixed/i.test(title);
  const notes = /^(good to know|notes)/i.test(title);
  const set = fixed || notes ? null : cardsOf(body);
  const cards = set && set.cards.filter((c) => c.title).length * 2 >= set.cards.length ? set : null;

  return (
    <motion.section ref={ref} {...enter} className="mt-10 scroll-mt-4">
      <h3 className="mb-4 flex items-center gap-2.5 text-lg font-semibold tracking-[-0.015em] text-neutral-100">
        <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", tint)}>
          <Icon size={15} aria-hidden />
        </span>
        {title}
        {cards && <span className="rounded-full bg-white/[0.06] px-2 py-px text-[12px] font-medium tabular-nums text-neutral-300">{cards.cards.length}</span>}
      </h3>
      {cards ? (
        <>
          {cards.intro && (
            <div className="mb-4">
              <Body md={cards.intro} className={cn(NOTES, "text-[14px]")} {...links} />
            </div>
          )}
          <ul className="grid gap-3 sm:grid-cols-2">
            {cards.cards.map((card, i) => (
              // An odd set leads with its first card across the row, so none is left alone at the end.
              <FeatureCard key={i} card={card} order={i} beat={beat} reduce={reduce} wide={i === 0 && cards.cards.length % 2 === 1} {...links} />
            ))}
          </ul>
        </>
      ) : (
        <Body md={body} className={cn(WIDE, fixed && "[&_li]:marker:text-amber-400/70")} {...links} />
      )}
    </motion.section>
  );
});

/** A feature as a card: its title, what it does, and the keycaps or link that go with it. */
function FeatureCard({ card, order, beat, reduce, wide, onShow, onAddon }: { card: Card; order: number; beat: number; reduce: boolean; wide: boolean; onShow?: (version: string) => void; onAddon?: (id: string) => void }) {
  const links = { ...(onShow ? { onShow } : {}), ...(onAddon ? { onAddon } : {}) };
  // An add-on's card wears its store tile, so the section reads as the store does.
  const addonId = /\(#addon:([\w-]+)\)/.exec(card.title ?? "")?.[1];
  const addon = addonId ? ADDONS.find((a) => a.id === addonId) : undefined;
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT, delay: reduce ? 0 : Math.min(beat, 6) * 0.045 + Math.min(order, 8) * 0.03 }}
      className={cn("flex gap-3 rounded-lg border border-border bg-white/[0.025] p-4", wide && "sm:col-span-2")}
    >
      {addon && <Tile a={addon} className="size-9 shrink-0 rounded-[0.65rem]" iconSize={18} />}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {card.title && <Body md={card.title} className={cn(NOTES, "text-[14px] font-semibold leading-snug text-neutral-100", wide && "text-[15px]")} {...links} />}
        <Body md={card.body} className={cn(NOTES, "text-neutral-400")} {...links} />
        {card.embeds.map((e, i) => (
          <Embed key={i} type={e.type} arg={e.arg} {...(onShow ? { onShow } : {})} />
        ))}
      </div>
    </motion.li>
  );
}
