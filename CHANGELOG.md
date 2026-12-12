# Axiom changelog

<!--
  What's new reads this file from the release branch (features/cas/screen/changelog.ts), so a
  release's notes are right as soon as it's tagged. The newest release goes first.

  - A release is one `## ` heading:  ## [v0.4.0](compare link) — 2026-12-01
    The version is linked to the changes since the release before it; the date
    after the dash is the day it shipped.
  - "Uncommitted" is the next release's notes: what changed, where it lives (menu
    path, key, file or app) and what it replaced, technical rather than
    promotional. A dev build's What's new opens on them; a release build never
    shows them, and a release rewrites them for the student.
  - A release's pictures live in a folder of its own, assets/changelog/v<version>/: its hero
    is hero.png, and any other picture its notes show sits beside it. The draft's go in the
    next version's folder (assets/changelog/v0.5.0/), renamed at release if the number
    changes. A relative path is read from the repo on the release branch.
  - The first image in a release, alone on its line before its first `### `, is the hero
    above its title: ![what it shows, tile by tile](assets/changelog/v0.4.0/hero.png)
  - Any other picture alone on its line opens full size on a click: one is a figure with
    its caption under it, several on a line (or on lines in a row) are a gallery, with
    arrows through them when one is open. A title in quotes is the caption:
      ![Paper, with its tabs out](assets/changelog/v0.5.0/paper.webp "Paper")
    Under a list item (indented) or at the end of its text, a picture belongs to that
    item: in a section drawn as cards it sits across the top of the card, which then
    takes the whole row. A picture in the middle of a sentence stays where it is.
  - Everything else is ordinary GitHub markdown: headings, lists, tables, code,
    quotes, task lists.
  - An add-on is an ordinary markdown link to `#addon:<id>` — `[Lessons](#addon:lessons)`
    draws its name with a preview on hover, and either the name or the preview
    opens its listing in Add-ons.
  - Something live is one line of its own (features/cas/screen/changelog-embeds.tsx):
      :::keys Ctrl+Shift+↓      the keys as keycaps
      :::release v0.3.0         turns to that release's notes
      :::file src/main.tsx      a file in the repo's release branch, opened on GitHub
      :::board 12               under a note that answers a post on the feedback board:
                                "Asked for on the board", opening that post
    Outside a list (an embed ends the list it interrupts). A `- [x] …` task line
    is drawn with beUI's checkbox and reads as a record, not a to-do.
-->

## Uncommitted

### Changed

- **What's new is redesigned** (`screen/changelog-panel.tsx`): the releases are a timeline down the left (a dot per release, the one you're on marked, the open one's change and section counts under it); a release opens on its hero, then a masthead (the day it shipped written out, the version, the welcome, how many changes and sections) and an "In this release" contents list with each section's icon and count, in place of the row of section chips. Once that list has scrolled away a slim bar takes its place with the version and the sections, marking the one in view. Sections end their heading in a hairline; Fixed is a checklist in one bordered list (was a bulleted list) and Good to know a callout; Older and Newer name the release they go to.
- **The nine themes are re-laid out,** each placing the page's controls and opening add-ons its own way (`Layout` in `screen/themes.ts`, the pieces in `screen/layouts.tsx`), in place of the shared header of pills (Handheld, Assistant, Add-ons, Profiles, Settings, the engine pill) and the bar under the device (Copy image, Download PNG, Share, Clear all). Installed add-ons are icons, each a click to open or put away with a dot under the open ones, then **+** (Browse add-ons); Copy image and Download PNG are the first section of one **Share** menu; Clear all is in **⋯** (with Handheld and What's new) and asks once more; the engine is a dot that only takes words while loading or failed. **Studio:** icons in the header, Share on a strip under the screen, add-ons as windows. **Graphite:** an activity bar down the left, add-ons opening as a column beside it. **Paper:** add-ons are index tabs on the device's edge and pull out a cream page beside it; the header is words. **Desk:** one labelled toolbar over the device. **Dock:** every control in a dock at the foot, an add-on rising out of its icon. **Deck:** the keypad under the screen, an add-on opening in the keypad's place (Keys brings it back). **Island:** one island at the top, opening into every control. **Rail:** a labelled sidebar (Document, Add-ons, then Handheld, Profiles, Settings, More), folded to icons under 1280px. **Split:** a top bar and a pane of add-on tabs. The calculator is sized to the room a layout leaves (`layoutSizes` in `cas-app.tsx`), so a panel shrinks it whole, with no gap under the screen, and it moves aside on the panel's spring instead of jumping. On a phone, add-ons open as a sheet over the keypad (dragged down to put away), and Split's are tabs under its bar. A saved draft theme (`draft-paper`) opens as its theme.
  ![Paper: a white calculator on cream, its add-ons as index tabs on the device's edge](assets/changelog/v0.5.0/theme-paper.webp "Paper") ![Island: one island at the top that opens into every control](assets/changelog/v0.5.0/theme-island.webp "Island") ![Deck: the keypad under the screen, add-ons opening in its place](assets/changelog/v0.5.0/theme-deck.webp "Deck") ![Graphite: an activity bar down the left](assets/changelog/v0.5.0/theme-graphite.webp "Graphite")
- **The doc menu is the handheld's,** titled Documents: 1 File, 2 Edit, 3 View, 4 Insert, 5 Page Layout, 6 Refresh Libraries, 7 Settings & Status, 8 Login… (greyed), 9 Press-to-Test, each in the handheld's order with its shortcuts shown (`docMenu` in `menus/doc-menus.ts`). File gains Send (greyed) and View copyright information; Edit gains Color (greyed) and greys Redo when there's nothing to redo; View gains Back and Forward (ctrl ◀ ▶); Insert gains Page (ctrl I), Geometry, Vernier DataQuest™ and Widget (greyed), Program Editor and Add Python (New…, Open… greyed, Shell); Page Layout is Custom Split, Select Layout (each layout with its picture, the page's own greyed), Select App (ctrl K), Swap Applications and Ungroup (greyed with one app), Delete Application, Delete Page and Group; Press-to-Test holds Exit, Transfer (greyed) and Help. Axiom's own items follow the handheld's in each list: Download .tns, Copy as LaTeX/MathML, Image… and Start Press-to-Test…, and Problem (Rename…, Delete), which was doc 5, is now doc A. This replaces File, Edit, View, Insert, Problem, Page Layout and Settings, so doc 5 and doc 7 reach different items than before.
- **My Documents' menu is the handheld's:** New Folder, Rename, Save As…, Open (Expand or Collapse on a folder), Close, Send (to a handheld on the cable), Expand All, Collapse All, Settings & Status, Send OS (greyed), Refresh Libraries and Delete All, then Axiom's Upload…, Download, Export All (zip), Sort and Back Up Everything (zip) (`browseMenu`). ctrl menu on a row is the handheld's too: Open, Send, Cut, Copy, Paste, Delete, Rename, New Document, New Folder (`browseContextMenu`); Cut moves a file where Paste puts it. This replaces the old list (New Folder, Rename, Delete, Copy, Paste, Upload…, Download, Export All, Sort, Send to Handheld, Back Up Everything).
- **The Python editor's menu is the handheld's:** Actions, Run, Edit, Built-ins (Functions, Control, Ops, Lists, Type, I/O), Math (with Const and Trig), Random, TI PlotLib, TI Hub, TI Rover, More Modules and TI Draw, each item typing what the handheld types; what Axiom's editor can't do yet is greyed (`PYTHON_MENU` in `cas-app.tsx`). It replaces Run, Built-ins and Modules.
- **Menus move and open as the handheld's do:** the arrows pass over greyed items, a menu or submenu opens on its first item that isn't greyed (Select Layout opens on Layout 2 when the page is Layout 1), and a submenu whose items are all greyed is drawn greyed but still opens (`looksOff` in `menus/types.ts`, `openMenuOn` in `menus/menu.tsx`).
- **Home ▸ Settings has the handheld's TI-Innovator Hub… (greyed) at 7,** so Restore Factory Defaults… is 8 as on the handheld (was 7).
- **The feedback board takes every kind of feedback,** not only feature requests: its first tab is now **Feedback** (was Feature requests), and a new post must be tagged **Bug report**, **Feature request** or **General enquiry** before Post works (`TagPicker` in `feedback/src/ui.tsx`). The tag shows on each post, Filter has a Type section beside Status, and the title's and description's hints follow the tag. Posts made before tags are feature requests.
- **A new post starts with its author's vote,** as on Reddit, so it opens at 1 (`insertPost` in `feedback/worker/writes.ts`).
- **Descriptions and comments are Markdown:** written as formatted text in a Tiptap editor with a toolbar (heading, subheading, bold, italic, strikethrough, lists, code, quote, link, attach a picture) or, after **Show Markdown** (remembered per browser), as source to paste into; the toolbar wraps the selection in either (`feedback/src/editor.tsx`). Posts and comments are drawn with Streamdown, sanitized, with raw HTML shown as text and pictures only from the board's own attachments (`feedback/src/prose.tsx`). Both load only when first needed. This replaces the plain text boxes and plain-text display.
- **Bylines use Axiom's dot** (the command palette's 3px dot, `Dot` in `feedback/src/ui.tsx`) in place of a typed `·`.
- **The feedback board is restyled to DESIGN.md's rules** in Axiom's colours: the list is one surface with hairlines between posts (was a rounded card per post), a status is a quiet pill with only its icon tinted and the tag is plain text beside it (were two coloured pills), buttons, fields and the tag picker (now a segmented control) have 6px corners instead of pills, the page loses the calculator's glow, and the header sits on a hairline with a visible page title on Feedback and Roadmap. A post sits on the page rather than in a card; roadmap columns are headed lists rather than coloured pills. The vote count rolls when it changes (beUI's `DigitSwap`), the editor's toolbar shows beUI tooltips, and the header fits a phone.
- **Roadmap cards drag with dnd kit** (`feedback/src/roadmap.tsx`), with a lifted copy under the pointer; it works with touch and pens, where the browser's own drag and drop didn't, and a click without a drag still opens the post. Alt and the arrow keys still move a focused card.

### Added

- **▶DMS, ▶DD, ▶Rad, ▶Grad and ▶Base2, ▶Base10, ▶Base16 convert, as on the handheld** (they were "Not available here yet"; `engine/eval-convert.ts`). ▶DMS splits a decimal in the handheld's 14-digit arithmetic and drops the parts that come to 0 (`35.2875▶DMS` in Degree mode is `35°17'15."`, `−0.25▶DMS` is `−0°15'`), keeps an exact angle exact with its seconds as a fraction (`π/7▶DMS` in Radian mode is `25°42'(360/7)"`), and writes an irrational one with iPart and fPart, as the handheld does. ▶DD, ▶Rad and ▶Grad give the value in the new unit with its mark (`45▶Rad` is `45ʳ` in Radian mode). ▶Base2 and ▶Base16 write a negative number in 64-bit two's complement (`-5▶Base2`), ▶Base10 a plain whole number, and a number that isn't whole is a Domain error. Lists and matrices convert element by element. Degrees, minutes and seconds can be typed: `12°30'15"` is read as 12+30/60+15/3600 degrees (`math/ast.ts`), so `12°30'` is `25/2` in Degree mode and `5π/72` in Radian mode.
- **Pictures in the notes open full size on a click** (`Pictures` in `screen/changelog-embeds.tsx`, read by `blocks` and `cardsOf` in `screen/changelog.ts`): a picture alone on its line is a figure with its caption, several in a row are a gallery the viewer's arrows go through, and a list item's picture sits across the top of its feature card. Before, only the hero opened larger, and a picture in the notes was a plain image. Only a picture before a release's first section is its hero now (was the first anywhere in it). CHANGELOG.md's opening comment shows the syntax. A release's pictures now share a folder, `assets/changelog/vX.Y.Z/` (the hero is `hero.png`; 0.4.0's and 0.4.1's moved there from `assets/changelog/0.4.0.png` and `0.4.1.png`), and `scripts/make-release-hero.mjs` writes there. A dev build's What's new no longer fetches the release branch's CHANGELOG.md: its own is newer, and the pictures it names are in the working tree.
- **A panel docks on the left too:** drag an add-on's window by its header to the left edge and it snaps there, and the calculator makes room on that side as it does on the right (`FloatingPanel` in `addons/kit/panel.tsx`, `dockLeft` in `cas-app.tsx`). It slides in and out from the side it last docked on, and stays against it as the window is resized.
- **Document Settings has every value the handheld's has, and each works** (doc ▸ Settings & Status ▸ Document Settings, `state/doc-settings.ts`; each checked in TI's software): Display Digits adds **Fix 0–Fix 12** (Fix 2: 2. is 2.00, below 0.01 goes to scientific form, 4.00E−3, and never more than 12 digits); Angle adds **Gradian** (sin(100) is 1, d(sin(x),x) is π·cos(x)/200, polar answers in gradians); Exponential Format adds **Scientific** (12345. is 1.2345E4) and **Engineering** (12.345E3); CAS Mode adds **Exact Arithmetic** (numbers stay exact, an answer with an unknown in it, x+x or solve(…), is refused with the handheld's "CAS computations are restricted" message) and **Off** (the same refusal, and an irrational answer becomes a decimal: √8 is 2.82843, while 1/3 and sin(π/6) stay exact); Vector Format adds **Cylindrical** and **Spherical** (a 3-element vector answer as ▶Cylind or ▶Sphere shows it, a 2-element one as ▶Polar); Base adds **Hex** and **Binary** (whole numbers as 0hFF, 0b1010, in 64-bit two's complement: −5 is 0hFFFFFFFFFFFFFFFB; fractions and decimals are left as they are); Unit System adds **Eng/US**, which shows an answer with units in feet, pounds and the US named units (1_m is 3.28084·_ft, 2_m·3_m is 64.5835·_ft²; see the units note below). The labels and values read as the handheld's ("Real or Complex", "Float 6"), getMode and setMode take every value, the status bar shows GRAD in gradians (a click steps RAD → DEG → GRAD), and profiles compare and list the new settings. Before, Angle had only Radian and Degree and Exponential Format, CAS Mode, Vector Format, Base and Unit System had one value each.
- **A compact keypad on phones and portrait tablets,** where the keypad sits under the screen: the same keys and ctrl functions, laid out so the whole keypad fits under the screen without scrolling (`compact` in `keypad/keypad.tsx`). esc, scratchpad, tab, on, doc and menu share one row; the touchpad becomes ◀ ▲ ▼ ▶ and select keys beside ctrl, ⇧, var and del (ctrl ◀ ▶ still change page); every ctrl label stays above its key; and the keys take their height from the room left under the screen (30 to 52 px). A phone on its side puts the compact keypad beside the screen, which is as tall as the window allows, and the keypad scrolls within that height (the `sideways` variant in `src/index.css`); before, the screen alone filled the window and the keypad was below it. Landscape tablets and computers keep the full keypad beside the screen. Before, a phone showed the full keypad under the screen and the letters were below the fold.
- **Phones start on the QWERTY keypad,** as their own keyboards are, until a layout is picked in Handheld Setup (`loadSetup` in `state/setup.ts`: a touch screen whose shorter side is under 600 px). Tablets and computers still start on ABC.
- **Type with a phone's or tablet's own keyboard:** on a touch screen the letter block's spare cell has a ⌨ key that brings up the device's keyboard (and puts it away), and what's typed goes to the calculator as keys, as a computer's keyboard does; the keyboard stays up while the screen is tapped. Android keyboards that send only text (a word as it's composed, a suggestion swapped in) are read from a hidden text box (`typedKeys` in `keys.ts`). A tablet's hardware keyboard already worked and still does.
- **Units of measure in the Calculator, as the handheld has them** (`engine/units.ts`; every answer checked in TI's software, in both Unit Systems): type a unit after a number, `1_ft`, `9.8_m/_s^2`, and the answer is shown in the Unit System's units as a decimal: in SI 1_ft is 0.3048·_m and 2_ft·3_ft is 0.557418·_m², in Eng/US 1_km is 3280.84·_ft. A dimension with a named unit is shown in it (_N, _J, _W, _Pa, _V, _Ω, _F, _Wb, _T, _henry, _Hz, _coul, _siemens; Eng/US _lbf, _Btu, _hp, _psi, _mho), else beside base units the way the handheld writes it (8.314_J/(_mol·_°K), V/m as _N/_coul). **▶ converts to the units you name** (`1_m▶_ft` is 3.28084·_ft, `60_mph▶_kph` 96.5606·_kph, `100_°C▶_°F` 212.·_°F), and **tmpCnv(** and **ΔtmpCnv(** convert a temperature and a temperature difference. All of the handheld's units and constants are there (lengths, areas, volumes, times, speeds, temperatures, masses, forces, energies, powers, pressures, viscosities and the electrical and magnetic units; _c, _g, _h, _k, _Na …), found in any case as the handheld finds them (_L is _l; _C is the speed of light, coulomb is _coul). Units that don't add up are "Inconsistent units", a unit inside a function "Invalid use of units". **The Catalog's Units tab (3) is built:** Conversion Symbol (▶), then each category, opened with ► or Enter, each unit with a line saying what it is in SI units; Conversion Assistant stays greyed. Units are drawn upright. Before, `1_m` was a syntax error and the Units tab was empty.
- **0hFF and 0b101 are read as numbers** (255 and 5, as 64-bit two's complement): they used to give 0.
- **Menu icons, as the handheld draws them** (drawn fresh for Axiom): on the top level of every page menu, the doc and My Documents menus, Select Layout's layouts, and every item of the tool menus in Graphs, Geometry, Data & Statistics and Notes; none in the Calculator's command lists, as on the handheld. The selected row's blue bar starts after the icon, which stays on white, and a greyed item's icon greys with it (`menus/icons.tsx`: `withIcons` adds them by label to the depth the handheld does for each app, `MenuGlyph` draws one from a hidden sprite).
- **My Documents lists an unsaved document first,** as "Unsaved Document" above My Documents (the title bar reads *Unsaved Document), as the handheld does: Enter or Open shows it again, Save As… saves it, and Delete throws it away and goes back to the Scratchpad; Rename, Send, Cut, Copy and Paste are greyed on it (`UNSAVED_ROW` in `files/browse.tsx`). Before, a document never saved couldn't be reached from My Documents.
- **ctrl doc (+page) on the Home screen starts a new document** and asks which app its first page is, as New does (it did nothing there).
- **Authors can edit and delete their own posts** on the feedback board: **Edit** beside the title opens the title, tag and description (it replaces Axiom's Edit title, which now edits all three too), until Axiom closes the post; **Delete post** beside Copy link, until Axiom puts it on the roadmap or closes it (`changePost` and `removePost` in `feedback/worker/writes.ts`, `PATCH`/`DELETE /api/posts/:id`).
- **A post's history in its discussion,** as GitHub shows an issue's events: each change of status, title, description or tag, by its author, Axiom on the site or the roadmap, or an agent, sits between the comments with who made it and when ("Axiom changed the status from Open to Planned"). A second change of the same thing by the same person within five minutes updates that entry, or removes it if it's undone (`foldEvent`). Stored in the new `events` table (`feedback/migrations/0002_tags_and_history.sql`, which also adds `posts.tag`).
- **Drop files on a post or comment box** to attach them: "Drop your files here" covers the box while they're dragged over it, as Axiom does over its window (`DropZone`).
- **Parametric surfaces in 3D Graphing,** as the handheld has them: ctrl menu in 3D Graphing is now the handheld's (1 Graph Entry/Edit ▸ Function, Parametric; 2 Select From History… and 3 Attributes greyed), where it used to open the page menu, and Graph Entry/Edit ▸ Parametric (from ctrl menu or menu 3) opens xp1(t,u)=, yp1(t,u)=, zp1(t,u)= on three lines. Tab or ▼ after zp reaches the **…** button, which opens **3D Plot Parameters** (tmin, tmax, umin, umax; 0 to 2·π and 0 to π by default). The surface is drawn at true scale beside any z(x,y) ones and in its own colour (`openPSurface` in `graphs/graph-keys.ts`, `graph3dContextMenu` in `menus/graphs-menu.ts`, `graphs/graph3d.tsx`). Graph Entry/Edit ▸ Function in 3D now opens z(x,y) (it opened a 2D f(x) entry that the 3D view didn't show).
- **Graph Trace stops at a graph's points of interest** and names them beside the trace mark, as the handheld does: each **zero**, **minimum** and **maximum** in the window and the **y-intercept** (where two meet, zero beats y-intercept beats an extremum). An arrow press that would step over one lands on it, and the next goes back to the trace's own steps (`traceStops` in `graphs/analyze.ts`, `traceMove` in `graphs/graph-keys.ts`); screen readers hear the name too. Before, the trace stepped past them in fixed steps with no label.

- **Report a bug** at the foot of the page, beside Feedback, and in the notice when the maths engine doesn't load: it opens the feedback board in a new tab with a new post ready, tagged Bug report, its description holding What happened: and What I expected: to fill in, then Axiom's version, the kind of page on screen (3D Graphing told from Graphs) and the browser, each of which can be read or deleted before Post (`bugReportUrl` in `screen/footer.tsx`). The details ride in the address's fragment, which the browser never sends, and the board's composer reads them once and clears them (`draftOf` in `feedback/shared/types.ts`, `Composer` in `feedback/src/board.tsx`). Hidden in Press-to-Test, as Feedback is.

:::board 5

- **What's new links a note to the board post it answers:** a `:::board <number>` line under a note draws **Asked for on the board**, which opens that post on the feedback board in a new tab (only a label in Press-to-Test) (`Embed` in `screen/changelog-embeds.tsx`; the format is in this file's comment).

:::board 6

- **A phone's first visit asks which keypad,** as some prefer the handheld's own to Compact: **Classic** (the TI-Nspire CX II's keypad, touchpad and all; the page scrolls to its letters) or **Compact** (smaller keys that fit under the screen, the touchpad as arrow keys; the default, as before), then **ABC** or **QWERTY** letters. Each choice shows what it gives: the real keypad drawn small, a whole phone for the first question and the letter block for the second (`KeypadChoice` in `screen/keypad-choice.tsx`). It comes up once the engine has loaded, only on a phone with no saved setup and not over a lesson's or shared document's link (it asks on the next visit then); ABC is the second question's default (marked Default, focused, so enter takes it). Closing it on the first question keeps Compact and QWERTY; on the second, the keypad picked with ABC. `?welcome` opens it on any device. The choice is a new setting, **Keypad Style** (Compact or Classic, for wherever the keypad sits under the screen): in Settings as Keypad style on a phone, and in Handheld Setup after Sounds (`keypadStyle` in `state/setup.ts`).
- **Python is off until it's turned on,** so a visit that never uses Python never downloads it: Pyodide (13.5 MB) used to come down with the offline copy on every first visit. Python's icon on Home, Add Python or Python Shell in the page menu, and running a program ask first (**Turn on Python?**, `PythonPrompt` in `python/enable.tsx`); **Turn on Python** downloads it with a progress bar, keeps it for offline use, then does what was asked. **Not now** leaves Python off, and nothing is downloaded. A visitor who already used Python is asked once, as their offline copy is replaced by one without Pyodide.

### Fixed

- **What's new scrolls on a phone** (`screen/changelog-panel.tsx`): the notes column grew past the modal, which cut it off after the first screenful.
- **A popover opens at its button after the button has moved:** it measured its button once, when it first appeared, so after a docked panel moved the header aside, Profiles opened where the button used to be (`usePopoverPortalPosition` in `components/motion/popover-position.ts` measures again on each open).
- **A solve answer with fractions inside a fraction is simplified, as on the handheld:** `solve(x/m+n=x/n+m,x)` is `x=−m·n`; it was `x=(m−n)/(1/m−1/n)`, which is the same value written the long way, so the student had to simplify it by hand. A root whose denominator holds a fraction is now put over one denominator when that's no longer (`flatRoots` in `engine/evaluate.ts`).
- **Exact mode makes stored decimals fractions too, as on the handheld:** with `Define f(x)=a·(x−25)²+4.5` made in Auto, switching Document Settings ▸ Calculation Mode to Exact and running `solve(f(50)=0,a)` gave `a=−0.0072`; it is now `a=−9/1250`, and `f(50)` is `625·a+9/2`. Exact mode used to turn only the decimals typed in the entry into fractions. Now every variable, function or program the entry names that holds a decimal is worked as its exact value for that entry, then put back: `0.5→b` stored in Auto is `1/2` in Exact, a `Func` with `0.5→t` in it answers `1` (was `1.`), and back in Auto `f(50)` is still `625·a+4.5`. A value the entry stores or deletes itself keeps what the entry left. Each of these was checked on a real CX II CAS (`withExactValues` in `engine/evaluate.ts`).
- **Limits, taylor and series work in Degree and Gradian mode:** Giac computes them only in radians, so `limit(sin(x)/x,x,0)` in Degree mode was an error; it is `π/180`, as on the handheld (the entry's angles are converted to radians and back; `inRadians` in `engine/eval-limit.ts`). A two-sided limit where one side is never real is undef, as on the handheld: `limit(ln(x),x,0)` was −∞ (`limitSides`).
- **The square root of a complex number stays exact:** `√(1+3i)` was `1.44262+1.03978·i`; it is `√(2·(√10+1))/2+√(2·(√10−1))/2·i`, the radicands factored as the handheld writes them, and `√(i)` is `√2/2+√2/2·i` (was `(1+i)·√2/2`). `(1+3i)^0.5` is exact too in Auto mode, as the handheld keeps it (`complexRoot` in `engine/translate.ts`). A simplifying step no longer trades an exact answer for decimals.
- **and, or, xor and not work bit by bit on whole numbers:** `3 and 5` is `1` (was `true`), `130 or 44` is `174` and `not 5` is `−6`, in 64-bit two's complement as on the handheld. A variable holding a whole number works the same, and `x and 5` with x unset, a decimal or true/false beside a whole number are refused, as there (`engine/translate.ts`).
- **intDiv rounds toward zero:** `intDiv(−7,2)` is `−3` (was −4), and a decimal argument gives a decimal (`intDiv(7.,2)` is `3.`).
- **More answers in the handheld's form and order:** `log(1000,2)` is `3·log(10,2)` (was `3·log(5,2)+3`) and `log(50)` stays `log(50)` (`numericLog` in `engine/evaluate.ts`); a product over a number is written over one bar (`√3·(x−2)/6`, not `√3/6·(x−2)`; `engine/canonical.ts`); `cPolyRoots` takes a list of coefficients (`cPolyRoots({1,0,1})` was `{}`) and orders roots by real part, then size of imaginary part, as the handheld does (`{−i,i}`); `polyGcd` keeps the common number (`polyGcd(2x²−2,4x−4)` is `2·(x−1)`); a list to a symbolic power goes element by element (`{0,2}^x` is `{undef,2^x}`, was undef); and `eigVl` lists eigenvalues in the handheld's order, from its own balancing, Hessenberg and QR steps (`engine/eigen.ts`). Each of these was checked on a real CX II CAS.
- **Recall Definition brings back what was typed:** after `Define f(x)=x²`, menu 1 2 put `Define f(x_p_)=x²` in the entry line, the engine's own name for the parameter, so storing it again made f ignore its argument and f(9) gave x². It now recalls `Define f(x)=x²`, and f(9) stays 81, as on the handheld (`definedFunctions` in `engine/client.ts`, which also feeds the Graphs sliders a function's parameters by their typed names). Recall Definition also opens as the handheld's pop-up list of names, enter picking one, in place of a dialog with a Name: dropdown (`recallDef` in `cas-app.tsx`); the keys are the same (menu 1 2, enter).
- **A bracket typed before what's already there closes after it, as on the handheld:** with √(9−x) and the cursor before the 9, ( gives √((9−x)), and 2+3·4 with the cursor before the 3 gives 2+(3·4), the cursor inside; typing ) part-way through moves the closing bracket there (2+(3)·4). A command from a menu or the Catalog (sin(, solve( …) wraps what follows the same way. Before, ( put an empty pair at the cursor, so √(()9−x) (`openGroup` in `math/editor.ts`).
- **▶Sphere and ▶Cylind work from the full value, not the one shown:** `[1.,1.,1.]▶Sphere` gave φ = 0.955316 from ρ rounded to 1.73205; it is 0.955317, as on the handheld (`engine/eval-matrix.ts`).
- **A typed list keeps its whole numbers whole beside a decimal:** `{1.5,2}` is {1.5,2}, as on the handheld (was {1.5,2.}; `engine/translate.ts`).
- **π over a number times something is one fraction:** π/2·x reads π·x/2 and a derivative in degrees π·cos(x)/180, as the handheld writes them (`engine/canonical.ts`).
- **Greyed where the handheld greys them, as the page stands** (each checked in the handheld's software): on Data & Statistics, with no variable on the plot, all of Plot Type, Analyze and Window/Zoom and all of Plot Properties but Add X and Add Y Variable (all of it with no lists in the problem); with two numeric lists, the one-list plots (Dot, Box, Histogram, Normal Probability), so a box plot can no longer carry a regression, and Add X Variable; Connect Data Points except on scatter and XY line plots, Histogram Properties except on a histogram, Extend Box Plot Whiskers except on a box plot, Show All Labels except on bar and pie charts (not histograms), Regression except on scatter and XY line plots, Clear All with nothing plotted, and Hide Text with no text on the page; on Graphs, Table with nothing graphed and Erase Geometry Trace with no trace; a Notes page greys Evaluate, Approximate, Evaluate & Replace, Deactivate, Activate and all of Math Box Options when the cursor isn't in a maths box; Lists & Spreadsheet greys Data ▸ Clear Data on an empty column. They were all offered and did nothing.
- **A variable holding a value no longer breaks the solvers:** with `{1,2}→x` (a list in x, from a Lists & Spreadsheet column or a store), `6−2x→f(x)` then `solve(f(x)=−4,x)` gave `false`; it is now `x=5`, as on the handheld. solve, cSolve, nSolve, zeros, cZeros, fMin, fMax, nfMin, nfMax, polyRoots and cPolyRoots keep their variable as their own, and the commands that take a variable (factor, expand, tangentLine, taylor …) work in it and then put its value in, as `d()` already did (with `3→x`, `factor(x^2−4,x)` is 5 and `taylor(sin(x),x,3)` is −3/2). These used to stop with "Expected a variable name" (`storedVariables` in `engine/evaluate.ts`).
- **nSolve breaks a tie towards the positive root:** `nSolve(x^2=4,x)` is 2. and `nSolve(cos(x)=0,x)` is 1.5708, as on the handheld (were −2. and −1.5708; `engine/format.ts`).
- **Subtraction on an empty entry line works on the last answer:** x+1, Enter, then −x reads `ans−x` and gives 1, from the keypad's − or the keyboard's -, as in the handheld's computer software; the history shows the entry with the answer in place of ans (`x+1−x`). Only the negation key (−) starts a negative number (`calculator/calc-keys.ts`, `neg` on the char key in `keys.ts`). Before, a leading minus was always a negative number.
- **domain( is in the Catalog** (it was missing from the A–Z list, though the engine had it; `catalog/commands.ts`).
- **A Graphs function restricted with | is drawn only on that domain:** `x^2−4|x>−1` used to draw the whole parabola; the condition now restricts it as Define does (`fnBody` in `graphs/definitions.ts`, used by every place that defines a page's function).
- **Brackets round one line stay at text height however deeply they nest:** in `solve(f(x)=−4,x)` the outer pair was taller than f(x)'s; brackets round a fraction or other tall content still clear it (`Grouped` in `math/render.tsx`).
- **zeros and cZeros solve a system:** `zeros({x−2y,x−2},x,y)` gives [2 1], one row per solution, as on the handheld (it gave "Argument error"; the variables can be listed one by one or as `{x,y}`, as solve takes them; `engine/translate.ts`, `engine/format.ts`). From a pull request by Aushua.
- **A new problem starts with no variables after a document is opened:** the first Insert ▸ Problem after opening a document (or reloading the page) kept the old problem's variables, so `f(x)` defined in 1.1 still worked in 2.1 (`cas-app.tsx`, the problem-switch effect's `opening` flag). From a pull request by Aushua.

### Under the hood

- Pyodide's files are listed apart from the core in `precache.json`, as the `python` entry (`finishPrecache` in `scripts/precache.mjs`), and the service worker keeps them only while the `python` pref is on (`kept` in `src/offline.ts`, which adds it to every fill, so installing an add-on doesn't drop it). An add-on's fill now reports progress by bytes against its size, not by files, so one big file (Pyodide's 9.6 MB wasm) doesn't hold the bar still. Without a service worker (development) turning Python on loads Pyodide in the Python worker. `scripts/check-offline.mjs` checks Pyodide isn't downloaded at first, then turns Python on before going offline.
- **The first load starts on the app's code sooner:** `index.html` imports the app from an inline script, so the browser only found the 2 MB app chunk and its CSS once that ran; the build now preloads both from the HTML (`preloadApp` in `vite.config.ts`), about one round trip (~150 ms on 4G) less. `public/_headers` marks `/assets/*` (named by their content's hash) `immutable` for a year, where Cloudflare sent `max-age=0, must-revalidate` and each file was rechecked on every visit.
- **What's new reads the changelog from the `release` branch** (was `main`; `screen/changelog.ts`, `screen/changelog-panel.tsx`): `release` is now the production branch useaxiom.app and the feedback board deploy from, and `main` is the working branch (`dev` is gone).
- `engine/number-style.ts` writes decimals in Fix n, Scientific and Engineering form (used by `formatFloat` and `decimalText` for what's shown, never for the digits held) and whole numbers in Hex or Binary; `evaluate()` sets the style for each entry and puts the previous one back. CAS Mode, Vector Format and Base change only the entry's final answer: `evaluate()` takes `nested` for the steps inside an entry, which every helper that evaluates part of an entry now passes. `engine/number-style.test.ts` covers the forms, bases and the dialog's mapping; `tests/settings.e2e.ts` checks Fix 2 and Gradian. `scripts/oracle/oracle.lua` takes `#settings:` lines to run a group of entries in other Document Settings.
- `menus/icons.test.ts` covers where icons go, greyed items and the new doc and My Documents menus; `data/data-menu.test.ts` the Data & Statistics greying, plot by plot; `tests/pages.e2e.ts` checks ctrl doc on Home and the Unsaved Document row, and `tests/settings.e2e.ts` follows Document Settings to doc 7 2.
- `e2e.config.ts` runs on Windows and without a `.env`: it starts Vite with Node (`node_modules/vite/bin/vite.js`) after running `scripts/fetch-giac.mjs` and `scripts/copy-pyodide.mjs` itself, where it spawned `npm run dev` (`spawn npm ENOENT` on Windows), and a missing `LLM_BASE_URL` now fails only `agent.*` steps, with a message naming it, where the whole config refused to load.
- Units never reach Giac as units: `translate.ts` writes each as its SI value times plain symbols (`_ft` is `0.3048*axunit_m`), and `showUnits` in `engine/units.ts` gathers an answer's symbols into one dimension and picks how to show it, run by `evaluate()`'s settings pass (and by `unitConversion` for ▶_units, tmpCnv and ΔtmpCnv); nested steps keep the symbols. `format.ts` leaves a number times units unrounded, so 6.62607E−34·… isn't taken for rounding noise. The tokenizer reads `_name` as one name and `▶_ft^2` as one conversion. `engine/units.test.ts` covers the display rules and the Units tab; the benchmark gains a Units category (19 cases); `tests/settings.e2e.ts` checks Eng/US and `tests/calculator.e2e.ts` ▶ from the Units tab.
- `scripts/probe-engine.ts` runs lines through the Calculator's `evaluate()` on the real Giac build in one session (`#restart` replays the definitions as after a worker restart), for checking an answer without the browser. The benchmark gains nine cases for the fixes above, each checked on the handheld's software.
- The TI oracle checks the Calculator's answers against the real TI-Nspire CX CAS in bulk, where each check meant typing the input into TI's software by hand. `scripts/oracle/cases.txt` holds the inputs (the benchmark's, ones in the style of `check-cas-correctness.mjs`'s generators, stored variables, nSolve and domain; `#before:` lines set an entry up); `scripts/oracle/oracle.lua`, run in TI's Script Editor, takes them from the clipboard, evaluates each with `math.evalStr` and puts `input<TAB>answer` lines back, in the digits the screen shows and with TI's private-use symbols (ℯ, i, ⁻¹, ᵀ, n1, c1) written as Axiom writes them; `scripts/oracle/compare.ts` runs the same entries through `evaluate()` and writes each difference to `eval-out/oracle-report.md`. TI's output stays in `eval-out/` (git-ignored). Giac's Node setup moved from `probe-engine.ts` to `scripts/node-engine.ts`, which both use.
- The agent API's `update_post` takes `body` and `tag`, `create_post` requires `tag`, `list_posts` filters by `tag`, `get_post` returns `history`, and the new `delete_post` tool (`DELETE /api/agent/posts/:id`) deletes a post with its comments, votes, history and files. Agent edits show in the post's history, signed Axiom (`feedback/worker/agent.ts`).
- Deleting a post (from the site, its author or an agent) removes its row and, through `ON DELETE CASCADE`, its comments, votes, history and file rows, after its files in R2. Post numbers stay `AUTOINCREMENT`, so a deleted post's number is never reused.
- `PRIVACY.md`'s "The feedback board" now covers editing (a changed title stays visible in the history; a description keeps no old copy) and deleting your own post, which replaces "there is no delete button for it".
- `components/markdown.tsx` takes `rehypePlugins`, which the board uses to draw strangers' Markdown safely; the assistant's replies are unchanged. `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/markdown`, `@tiptap/extensions`, `@dnd-kit/core`, `@dnd-kit/sortable` and `@dnd-kit/utilities` are new dependencies, used only by the board.

## [v0.4.1](https://github.com/notnooob/axiom/compare/v0.4.0...v0.4.1) — 2026-12-05

![Axiom 0.4.1: the feedback board's requests with their votes, a reply from Axiom in a discussion, a two-word name instead of an account, the Feedback link under the calculator, and the roadmap's Planned, In progress and Completed columns, round the words Axiom 0.4.1, the feedback board](assets/changelog/v0.4.1/hero.png)

Axiom 0.4.1 is a small update with a big ear: there's now a place to tell us what Axiom should do next. Suggest a feature, vote for the ones you want, and follow along as they're planned and built.

### Your say in what comes next

- **The feedback board:** **Feedback**, at the foot of the page beside Privacy, opens feedback.useaxiom.app in a new tab. Sum your idea up in a few words, add a description and screenshots if you like, and the board shows similar requests as you type, so a good idea gets another vote rather than a second post.
- **Vote and discuss:** Vote for the requests you want, and comment on and reply to them. The board shows how many people voted, never who. Filter by status, search, and sort by Trending, Most wanted, Most discussed or Recent.
- **Hear back from Axiom:** Replies from the team are signed Axiom. Every request shows where it stands: Under review, Planned, In progress, Completed, or Rejected with the reason why.
- **The roadmap:** The **Roadmap** tab shows what's Planned, what's In progress and what was recently Completed.
- **No account needed:** There's nothing to sign up for. The board makes up a two-word name for you, such as "Tidy Otter", and your browser keeps it for next time. A quick check from Cloudflare runs while you post a new request, then gets out of the way.

### Good to know

- **Your work still stays on your device.** The calculator sends nothing to the board. The board is a website of its own, and what you post there is public, so leave out your name and school. The privacy notice now explains what the board keeps and how to have a post removed. Press-to-Test hides the Feedback link.

### Under the hood

- The feedback board is `feedback/`: a second Cloudflare Worker (`axiom-feedback`), separate from the calculator's. Posts, comments and votes are in D1 and attachments in R2. Each browser's random id is hashed into its name (`feedback/shared/names.ts`), and the Worker confirms Cloudflare Turnstile's token before saving a new post, refusing posts rather than skipping the check without its keys (`verifyHuman` in `feedback/worker/index.ts`). The maintainer signs in at the unlinked `/admin` as Axiom to comment, edit titles, set statuses, delete, and drag roadmap cards (Alt+arrows from the keyboard).
- The board's agent API, behind the `AGENT_TOKEN` bearer token, reads every post, comment, status and roadmap column, and comments, posts and edits as Axiom. It never deletes. It is an MCP server at `/mcp` (`board_overview`, `list_posts`, `get_post`, `get_roadmap`, `export_board`, `add_comment`, `create_post`, `update_post`; `feedback/worker/agent.ts`) with the same tools as JSON under `/api/agent/`. The site and agents change posts through the same checks (`feedback/worker/writes.ts`). Deployment, from the Cloudflare dashboard or the CLI, is in `feedback/README.md`.
- The footer's Feedback link is in `screen/footer.tsx` (`tests/footer.e2e.ts`). `PRIVACY.md` gains "The feedback board" under "When information leaves your device", and `src/privacy.tsx`'s summary lists the board.
- `npm run feedback:dev`, `feedback:build` and `feedback:deploy` run the board locally (D1 and R2 simulated), build it, and deploy it through `@cloudflare/vite-plugin`. `wrangler`, `@cloudflare/vite-plugin` and `@cloudflare/workers-types` are new dev dependencies. The root `.gitignore` allows `feedback/wrangler.jsonc`, which holds no account IDs, secrets or domain.
- `scripts/make-release-hero.mjs` now draws 0.4.1's hero from a sample board it fills through the board's own API.

## [v0.4.0](https://github.com/notnooob/axiom/compare/v0.3.0...v0.4.0) — 2026-12-05

![Axiom 0.4: Analyze Graph marking a maximum, a zero and a minimum; the command palette; nine themes; the Add-ons store; sharing a document as a link; endless practice; and a TI-Nspire on a cable, round the words Axiom 0.4](assets/changelog/v0.4.0/hero.png)

We're excited to bring you Axiom 0.4, our biggest update yet. Axiom now talks to a real TI-Nspire over a USB cable, its menus match the handheld's in every app, a whole document fits in one link, and an add-on store lets you choose the extras you want. Here's what's new.

### Your handheld, on a cable

- **Open and save on the handheld:** Plug a TI-Nspire CX II into your computer and open **Handheld** in the header (in Chrome or Edge). You'll see its folders and files and how full it is. **Open** brings a document into Axiom, and **Save** writes it back to the handheld.
- **Send files across:** Send the document you have open, or files from your computer, to the handheld. You can also rename, copy and delete files and make folders, all from the keyboard if you like.
- [Handheld Extended](#addon:handheld-extended): It goes further, with the handheld's own screen live, so you can save it, record it or put it on a projector. It also drags files across, keeps documents in step on both sides, and backs up the whole handheld as one zip.

### Even closer to the handheld

- **Menus like the handheld's:** Every app's menus now match the handheld's, and each app has a context menu (ctrl then menu), so the keys you learn here work on the real thing.
- **Program Editor:** write TI-Basic functions and programs on a page beside your work, then check, store and run them. They travel in `.tns` files too.
- **Answers in the handheld's own forms:** `domain()` is new, `solve()` understands more of the handheld's forms, and exact answers are written the way the handheld writes them.
- **Graphs:** drag a line, parabola or sine wave to reshape it, and watch its function rewrite as you go. Hovering a graph names it.
- **Data & Statistics:** It has the handheld's pointer. Hover to read a point, click to select points, and drag a point to change the data behind it. You can also put a picture behind a plot (**doc ▸ Insert ▸ Image…**) and hide the page's text.
- **Lists & Spreadsheet:** select a block of cells with Shift and the arrows, then copy, cut, paste or empty it in one go. Columns can be moved and resized, formulas take ranges such as `a1:b3`, and statistics run straight from the sheet, recalculating as the data changes.
- **Notes:** Format text in fonts, sizes and colours, places sliders in the text, and gives maths boxes the handheld's options.
- **Geometry:** It names the object under the pointer, as the handheld does.
- **Python:** The `ti_image` module is here.
- **Press-to-Test:** Home ▸ Settings ▸ Press-to-Test… locks the calculator for a test. It keeps a separate set of documents and switches off the commands you choose and every add-on. Ending it brings your own documents back.
- **Touchpad and menus:** The touchpad's click works a dialog's checkboxes, lists and buttons. Long menus and dialogs show the handheld's scroll marks.

### Share and save

- **A document in a link:** **Share**, under the screen, puts a whole document in a link. The document travels inside the link itself, so nothing is uploaded anywhere. You can copy the link, send it from your device's share sheet or by email, or show it as a QR code.
- **Axiom files and backups:** Save a document as an **Axiom file**, which keeps everything, or as a `.tns` file. **My Documents ▸ Back Up Everything** saves all your documents in one zip.
- **More of your `.tns` files:** Files with Graphs & Geometry pages now open as Graphs and Geometry pages. If something on a page can't be brought across, Axiom tells you how many objects were left out. Larger documents open and save correctly too.
- **The installed app:** Axiom opens `.tns` and `.py` files from your computer and takes them from the share sheet on a phone. **Save** writes back to the file you opened.
- **LaTeX and MathML:** **doc ▸ Edit ▸ Copy as LaTeX** and **Copy as MathML** copy your maths for documents and websites. LaTeX pasted into the calculator turns back into maths.

### Add-ons

The new **Add-ons** store (the puzzle in the header) holds everything the handheld doesn't do. An add-on downloads only when you install it, then works offline. Each one says in plain words what it's allowed to do, and removing one can tidy away what it kept.

- [Practice](#addon:practice): endless derivative, antiderivative, equation, expanding and fraction questions, marked by the calculator itself, with hints and streaks.
- [Key Coach](#addon:keycoach): names a command and you find it in the real Calculator menu. Cards come back by spaced repetition until you know where everything lives.
- [Formula Sheets](#addon:formulas): six reference sheets, from algebra to finance. Insert any formula straight into the entry line.
- [Lessons](#addon:lessons): record the keys you press, tidy them into steps, and share a link that plays them back key by key.
- [Teacher Kit](#addon:teacher): write a quiz, print it or send it as a link. Students answer in a bar beside the calculator. Their answer codes mark choices and maths answers for you, and leave written answers and working for you to read.
- [Worksheet Export](#addon:worksheet): turn a document into a printable handout, or into Markdown, LaTeX or a Jupyter notebook.
- [Presenter](#addon:presenter): the calculator full screen for a class, with keycaps, a laser pointer and a connected handheld's screen.
- [Snapshot](#addon:snapshot): the screen as a tidy card for a slide or a chat.
- [Read Aloud](#addon:read-aloud): hear the entry line, the history or a Notes page, with the maths read as words.
- [Assistant](#addon:ai): the AI tutor is now an add-on. Its replies cite the calculator entries they came from (click one to see it ringed on the page), it names the documents it makes, and each chat is titled by its topic.
- **Packs:** Commands, key combinations and forms from GitHub repos (Add-ons ▸ Packs, off until you switch it on), run in a sandbox that can only reach what each pack declares.

### Make it yours

- **Themes and maths faces:** Nine themes lay out the keypad, screen and controls in different ways, and four maths faces set the type: Libertinus, STIX Two, Source Serif and Literata. Pick both in Settings (the gear).
- **Profiles:** **Profiles** in the header save your Document Settings with a theme and a maths face, so you can switch between subjects in one click.
- **Command palette:** It opens on any screen and reaches every menu command, page, variable and setting. Give a command your own alias or shortcut, or hide it:

:::keys Ctrl+Shift+K

- **Sounds:** Keys, menus and dialogs now make soft sounds. You can turn them off, or change the volume, in Settings.

### Also new

- **What's new:** This window. The version next to Axiom opens it, and it opens once by itself after an update. Each release shows its features as cards with a row of sections to jump between, and its picture opens full size with zoom.
- **Privacy:** A page at the foot of the window explains what Axiom does with your information. It opens on a map of where everything lives (what stays on your device, and the short list of what can ever leave it), then the full notice in numbered sections with a contents list that follows you as you read.
- **A new loading screen:** On your first visit, Axiom's seven apps light up one by one in their own colours as the maths engine downloads, beside a progress bar. After that it starts straight from your device.

### Fixed

- The keypad's **ctrl** and **shift** click like every other key, only one is on at a time, and they light up when you hold them on your keyboard.
- Dialog dropdowns no longer cut off their text, and long dialogs keep their fields clear of the scrollbar.
- History no longer clips an italic last letter, and a cell's maths shrinks to fit instead of being cut off.
- Graph labels keep clear of each other and the axes. Three page tabs keep clear of the title, and their arrows go to the previous and next page.
- Shift+F10 opens the Calculator's context menu.
- Lists & Spreadsheet keeps column A and the formula row in view after you scroll back.
- A long document title keeps both its ends in view.

### Under the hood

- Every add-on is a chunk of its own under `features/cas/addons/<id>/`, listed apart from the core in `precache.json` (`scripts/precache.mjs`). The service worker keeps only the installed ones.
- The interface moved from amicro to beUI components, and every control now has the same focus, hover, pressed and disabled states. Transitions respect reduced motion.
- Share links are packed and deflated against a frozen dictionary (`files/share-dictionary.ts`), leaving out what a document holds twice.
- The handheld link (`features/cas/link/`) is ported from libnspire and was checked on a real CX II. `?simcalc` puts a simulated calculator on the cable in development.
- Packs run in QuickJS in a worker (`features/cas/addons/packs/`).
- Code blocks load only the syntax highlighting they use.
- `/privacy` (`src/privacy.tsx`) cuts `PRIVACY.md` at its `##` headings into numbered sections, with a sticky contents list on wide screens that marks the section in view (an IntersectionObserver), after an opening drawn in React: where everything is kept, what leaves and when, what is never collected and what you control.
- The first visit's loading screen (`LoadingScreen` in `screen/dialogs.tsx`) lights the Home screen's app tiles (`HOME_APPS` in `files/home.tsx`) by the download's share, over a progress bar in Axiom's blue; the boot splash in `index.html` draws the same mark and name with an indeterminate bar.
- What's new draws a section's list as cards (`cardsOf` in `features/cas/screen/changelog.ts`): an item's bold lead or add-on link is its title, and an add-on's card wears its store tile. Fixed is a compact list, Under the hood a fold, and the modal is wider and taller (`screen/changelog-panel.tsx`).
- An end-to-end suite (`tests/*.e2e.ts`) drives the real app in Chromium.
- The README was rewritten with real screenshots (`scripts/readme-shots.mjs`), and release heroes are made by `scripts/make-release-hero.mjs`. `package.json`'s `homepage` is now `https://useaxiom.app`.

### Good to know

- [x] Press-to-Test still switches every add-on and pack off
- [x] My Documents survives the browser's clean-ups once you allow it (Settings ▸ Documents)
- [x] Axiom is still not an exam device: in an exam, use your handheld

> Packs are code written by other people. Axiom asks before Packs is switched on, a pack can only reach the calculator through the permissions its listing names, and Press-to-Test switches every pack off.

---

## [v0.3.0](https://github.com/notnooob/axiom/compare/v0.1.0...v0.3.0) — 2026-11-22

Axiom 0.3 filled in most of the handheld's menus, and made Axiom something you can install.

### Added

- **Statistics:** the rest of the handheld's tests, intervals and regressions, including sinusoidal and logistic regressions with residuals. Lists & Spreadsheet gained the full Statistics menu.
- **Calculator:** functions, programs and libraries, LU and QR decompositions, and the matrix dialog.
- **Graphs:** polar curves, sequence plots, equation templates, bounded area, analyze conics, the Actions menu, zoom box, user and data zooms, trace all and trace step, 3D graphing, path plots, and the geometry tools on a graph.
- **Data & Statistics:** dot, bar and pie charts, summary lists, sorting, labels, shading under a function, graph trace, variable bins, split categories, sliders and histogram scale.
- **Lists & Spreadsheet:** the Insert and Table menus, the cell line with its arrows, and `name:=` formulas.
- **Geometry:** hide and show, attributes, text, coordinates and equations, and the analytic window.
- **The doc menu:** Edit, the page sorter, problems and page layout.
- **Install as an app:** Use Axiom offline, with a QWERTY keypad layout and Handheld Setup options for the keypad, start-up and animations.
- **Settings:** Document Settings can become the default for new documents. Dialog dropdowns open as lists, as on the handheld.

### Fixed

- A save that fails now says so instead of hanging.
- `.tns` export keeps imported pages and functions.
- After the engine restarts, commands wait until your definitions are back.
- `log` typed with one argument is shown as log base 10.
