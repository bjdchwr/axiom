// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 VCE Hub. Part of the /cas calculator: https://github.com/vcehub/cas
import { app, na, off, rule, sub, type Menu } from "./types";
import { PTT } from "../state/ptt";

/** Ctrl+I's list of apps; the ones not built yet are greyed, as the handheld lists them. */
export const ADD_PAGE: Menu = (
  [
    [app("Add Calculator", "addCalculator"), "calculator"],
    [app("Add Graphs", "addGraphs"), "graphs"],
    [app("Add Geometry", "addGeometry"), "geometry"],
    [app("Add Lists & Spreadsheet", "addLists"), "lists"],
    [app("Add Data & Statistics", "addData"), "data"],
    [app("Add Notes", "addNotes"), "notes"],
    [off("Add Vernier DataQuest™"), "vernier"],
    [off("Add Widget"), "widget"],
    [sub("Add Program Editor", [app("New...", "prgmNew"), app("Open...", "prgmOpen"), app("Import...", "prgmImport"), app("View...", "prgmView")]), "program"],
    // Greyed while Press-to-Test switches Python off.
    [PTT?.noPython ? off("Add Python") : sub("Add Python", [app("New...", "addPython"), app("Shell", "addShell")]), "python"],
  ] as const
).map(([item, icon]) => ({ ...item, icon }));

/** What greys items in the doc menu: the handheld greys Redo with nothing to redo, the page's own layout, and Swap and Ungroup on a page with one app. */
export type DocMenuState = { redo: boolean; layout: number };

/** Settings & Status, in the doc menu and My Documents. */
const SETTINGS_STATUS: Menu = [
  off("Change Language..."),
  app("Document Settings...", "docSettings"),
  app("Handheld Setup...", "handheldSetup"),
  app("Status...", "status"),
  off("Login..."),
  app("Restore Factory Defaults...", "factoryReset"),
];

/**
 * The doc key's menu, titled Documents, as the handheld lists it. Axiom's
 * own items come after the handheld's in each list, so its keys stay put.
 */
export function docMenu(s: DocMenuState = { redo: true, layout: 1 }): Menu {
  const grouped = s.layout > 1;
  return [
    sub("File", [
      { ...app("New Document", "fileNew"), hint: "Ctrl+N" },
      { ...app("Open Document", "fileOpen"), hint: "Ctrl+O" },
      { ...app("Close", "fileClose"), hint: "Ctrl+W" },
      rule({ ...app("Save", "fileSave"), hint: "Ctrl+S" }),
      app("Save As...", "fileSaveAs"),
      // Send is to a handheld on the cable: My Documents' Send does that here.
      rule(off("Send")),
      app("View copyright information", "copyright"),
      rule(app("Download .tns (experimental)", "fileDownload")),
    ]),
    sub("Edit", [
      { ...app("Undo", "editUndo"), hint: "Ctrl+Z" },
      { ...(s.redo ? app("Redo", "editRedo") : na("Redo", "there's nothing to redo")), hint: "Ctrl+Y" },
      rule({ ...app("Cut", "editCut"), hint: "Ctrl+X" }),
      { ...app("Copy", "editCopy"), hint: "Ctrl+C" },
      { ...app("Paste", "editPaste"), hint: "Ctrl+V" },
      app("Delete", "editDelete"),
      rule(off("Color")),
      // Not on the handheld: maths for homework write-ups and word processors, after its own items.
      rule(app("Copy as LaTeX", "editCopyLatex")),
      app("Copy as MathML", "editCopyMathml"),
    ]),
    sub("View", [
      { ...app("Back", "viewBack"), hint: "Ctrl+◀" },
      { ...app("Forward", "viewForward"), hint: "Ctrl+▶" },
      { ...app("Page Sorter", "pageSorter"), hint: "Ctrl+▲" },
    ]),
    sub("Insert", [
      app("Problem", "insertProblem"),
      { ...app("Page", "insertPageMenu"), hint: "Ctrl+I" },
      rule(app("Calculator", "addCalculator")),
      app("Graphs", "addGraphs"),
      app("Geometry", "addGeometry"),
      app("Lists & Spreadsheet", "addLists"),
      app("Data & Statistics", "addData"),
      app("Notes", "addNotes"),
      off("Vernier DataQuest™"),
      off("Widget"),
      rule(sub("Program Editor", [app("New...", "prgmNew"), app("Open...", "prgmOpen"), app("Import...", "prgmImport"), app("View...", "prgmView")])),
      // Greyed while Press-to-Test switches Python off.
      PTT?.noPython ? off("Add Python") : sub("Add Python", [app("New...", "addPython"), off("Open..."), app("Shell", "addShell")]),
      // A picture behind a Data & Statistics plot (data/image.ts).
      rule(app("Image...", "insertImage")),
    ]),
    sub("Page Layout", [
      app("Custom Split", "layoutCustom"),
      sub(
        "Select Layout",
        Array.from({ length: 8 }, (_, i) => ({ ...(i + 1 === s.layout ? na(`Layout ${i + 1}`, "the page is laid out this way") : app(`Layout ${i + 1}`, `layout${i + 1}`)), glyph: `layout${i + 1}` })),
      ),
      { ...app("Select App", "layoutSelectApp"), hint: "Ctrl+K" },
      grouped ? app("Swap Applications", "layoutSwap") : na("Swap Applications", "the page has one app"),
      app("Delete Application", "layoutDelete"),
      app("Delete Page", "pageDelete"),
      rule({ ...app("Group", "layoutGroup"), hint: "Ctrl+4" }),
      { ...(grouped ? app("Ungroup", "layoutUngroup") : na("Ungroup", "the page has one app")), hint: "Ctrl+6" },
    ]),
    rule(app("Refresh Libraries", "refreshLibs")),
    sub("Settings & Status", SETTINGS_STATUS),
    off("Login..."),
    sub("Press-to-Test", [
      // A quiz's own test offers no way out: the quiz ends it (state/ptt.ts).
      PTT && !PTT.quiz ? app("Exit Press-to-Test", "pressToTest") : off("Exit Press-to-Test"),
      off("Transfer Press-to-Test"),
      app("Help", "pttHelp"),
      // The handheld starts a test from a key combination as it turns on; here it's after its own items.
      ...(PTT ? [] : [rule(app("Start Press-to-Test...", "pressToTest"))]),
    ]),
    // The handheld renames and deletes problems in the Page Sorter; Axiom keeps them here too, after its items.
    rule(sub("Problem", [app("Rename...", "problemRename"), app("Delete", "problemDelete")])),
  ];
}

/** The doc menu for lists of every command (the palette); nothing greyed by state. */
export const DOC_MENU: Menu = docMenu();

/** Home → 5 Settings: as the handheld lists it. */
export const SETTINGS_MENU: Menu = [
  off("Change Language..."),
  app("Document Settings...", "docSettings"),
  app("Handheld Setup...", "handheldSetup"),
  app("Status...", "status"),
  off("Login..."),
  off("Network..."),
  off("TI-Innovator Hub..."),
  app("Restore Factory Defaults...", "factoryReset"),
  // The handheld starts Press-to-Test from a key combination as it turns on; here it's after its Settings items.
  // A quiz's own test offers no way out: the quiz ends it (state/ptt.ts).
  ...(PTT?.quiz ? [] : [app(PTT ? "Exit Press-to-Test..." : "Press-to-Test...", "pressToTest")]),
];

/** What My Documents' menus depend on: the row selected, whether a folder is open, and whether a file is on the clipboard. */
export type BrowseMenuState = { row: "root" | "folder" | "file" | "unsaved"; open?: boolean; clip?: boolean };

/**
 * The menu key in My Documents, as the handheld lists it: Open becomes
 * Expand or Collapse on a folder, and Rename, Save As and Send grey where
 * they can't apply. Axiom's own items follow the handheld's.
 */
export function browseMenu(s: BrowseMenuState = { row: "file" }): Menu {
  return [
    app("New Folder", "browseNewFolder"),
    s.row === "root" || s.row === "unsaved" ? na("Rename", "save the document first") : app("Rename", "browseRename"),
    s.row === "file" || s.row === "unsaved" ? app("Save As...", "fileSaveAs") : na("Save As...", "select a file"),
    s.row === "file" || s.row === "unsaved" ? app("Open", "browseOpen") : app(s.open ? "Collapse" : "Expand", "browseOpen"),
    { ...app("Close", "fileClose"), hint: "Ctrl+W" },
    // Send goes to a handheld on the USB cable (link/).
    s.row === "file" ? app("Send", "browseSendHandheld") : na("Send", "select a file"),
    rule(app("Expand All", "browseExpandAll")),
    app("Collapse All", "browseCollapseAll"),
    rule(sub("Settings & Status", SETTINGS_STATUS)),
    rule(off("Send OS")),
    app("Refresh Libraries", "refreshLibs"),
    rule(app("Delete All", "browseDeleteAll")),
    // Axiom's own, after the handheld's so its keys stay put.
    rule(app("Upload...", "browseUpload")),
    app("Download", "browseDownload"),
    app("Export All (zip)", "browseExportAll"),
    sub("Sort", [app("By Name", "browseSortName"), app("By Size", "browseSortSize")]),
    // Everything, nothing lost (.axiom inside), to restore by dropping the zip back on Axiom.
    app("Back Up Everything (zip)", "browseBackup"),
  ];
}

/** ctrl menu in My Documents, as the handheld lists it (no icons). */
export function browseContextMenu(s: BrowseMenuState): Menu {
  const file = s.row === "file";
  return [
    s.row === "root" ? na("Open", "select a file or folder") : app("Open", "browseOpen"),
    file ? app("Send", "browseSendHandheld") : na("Send", "select a file"),
    rule(file ? app("Cut", "browseCut") : na("Cut", "select a file")),
    file ? app("Copy", "browseCopy") : na("Copy", "select a file"),
    s.clip && s.row !== "unsaved" ? app("Paste", "browsePaste") : na("Paste", "copy a file first"),
    s.row === "root" ? na("Delete", "select a file or folder") : app("Delete", "browseDelete"),
    rule(s.row === "root" || s.row === "unsaved" ? na("Rename", "save the document first") : app("Rename", "browseRename")),
    app("New Document", "fileNew"),
    app("New Folder", "browseNewFolder"),
  ];
}
