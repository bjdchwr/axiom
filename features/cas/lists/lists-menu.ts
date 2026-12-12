// SPDX-License-Identifier: GPL-3.0-or-later
import { CONFIDENCE_INTERVALS, DISTRIBUTIONS, STAT_CALCULATIONS, STAT_TESTS } from "../menus/calculator-menu";
import { app, greyAll, ins, na, off, rule, sub, type Menu, type MenuAction, type MenuItem, type WizardField } from "../menus/types";
import type { ListsPage } from "../state/document";
import { shownAt } from "./sheet";

/** Where a dialog's list fields start: the selected column on x, the next one on y. */
const X_FIELDS = new Set(["X List:", "X1 List:", "List:", "List 1:"]);
const Y_FIELDS = new Set(["Y List:"]);

type Dialog = Extract<MenuAction, { kind: "wizard" }>;

/** A distribution's dialog builds a call (normCdf(…)); the procedures build a command (OneVar …). */
export const isDistribution = (build: string) => /^[\wχ²]+\(/.test(build);

/**
 * A statistics dialog as Lists & Spreadsheet runs it, as the handheld does:
 * its list fields start on the selected column (and the next for y). A
 * distribution goes into the selected cell as a formula (lists:dist:…). A
 * procedure asks for a 1st Result Column too, the column after the selected
 * one, and fills that column with the results' names and the next with
 * their values (lists:stat:…).
 */
function forListsDialog(d: Dialog, x: string, y: string, result: string): Dialog {
  if (d.then) return { ...d, then: (v) => forListsDialog(d.then!(v), x, y, result) };
  const fields = d.fields.map((f): WizardField => (X_FIELDS.has(f.label) ? { ...f, value: x } : Y_FIELDS.has(f.label) ? { ...f, value: y } : f));
  // A continuous distribution's area can be drawn too (Draw: Shade area), as the handheld offers from the spreadsheet.
  if (isDistribution(d.build))
    return /^(normCdf|tCdf|χ²Cdf|FCdf)\(/.test(d.build)
      ? { ...d, fields: [...fields, { label: "Shade area", check: true, value: "No" }], build: `lists:dist:{${fields.length}}:${d.build}` }
      : { ...d, fields, build: `lists:dist:No:${d.build}` };
  // A test's P value can be drawn too: its distribution beside the spreadsheet with the tail (or tails) shaded.
  if (TESTS.test(d.build))
    return {
      ...d,
      fields: [...fields, { label: "1st Result Column:", value: result, required: true }, { label: "Shade P Value", check: true, value: "No" }],
      build: `lists:statp:{${fields.length + 1}}:{${fields.length}}:${d.build}`,
    };
  return { ...d, fields: [...fields, { label: "1st Result Column:", value: result, required: true }], build: `lists:stat:{${fields.length}}:${d.build}` };
}
/** The tests whose P value comes from a z, t, χ² or F statistic, which Shade P value can draw. */
const TESTS = /^(zTest|tTest|zTest_2Samp|tTest_2Samp|zTest_1Prop|zTest_2Prop|χ²GOF|χ²2way|FTest_2Samp|LinRegtTest)\b/;

/**
 * One of the Calculator's statistics items as Lists & Spreadsheet runs it.
 * Items that only paste text keep their place, greyed, so the keys still
 * line up.
 */
export function forLists(item: MenuItem, x: string, y: string, result: string): MenuItem {
  const keep = item.rule ? { rule: true } : {};
  if (item.items) return { ...sub(item.label, item.items.map((i) => forLists(i, x, y, result))), ...keep };
  const a = item.action;
  if (a?.kind !== "wizard") return { ...off(item.label), ...keep };
  return { ...item, action: forListsDialog(a, x, y, result) };
}

/**
 * Sort, on a picked column or a block of cells, as the handheld's dialog: the
 * range (shown, not edited), the column it sorts by and the order (checked on a
 * real CX II CAS). Greyed on a single cell or a picked row.
 */
const SORT = (info: ListsMenuInfo, colName: string): MenuItem => {
  const b = info.block;
  if (!b && info.picked !== "col" && (info.row ?? 2) >= 2) return na("Sort", "pick the column first: Actions ▸ Select ▸ Select Column");
  const at = (i: number) => String.fromCharCode(97 + i);
  const cols = b ? Array.from({ length: b.right - b.left + 1 }, (_, i) => at(b.left + i)) : [at(info.col ?? 0)];
  return {
    label: "Sort",
    action: {
      kind: "wizard",
      title: "Sort",
      fields: [
        { label: "Range:", value: b ? `${at(b.left)}${b.top - 1}:${at(b.right)}${b.bottom - 1}` : colName, disabled: true },
        { label: "Sort By:", value: cols[0]!, options: cols },
        { label: "Sort:", value: "Ascending", options: ["Ascending", "Descending"] },
      ],
      build: "lists:sort:{1}:{2}",
    },
  };
};

/** Resize ▸ for a column, each working on the selected column. */
const RESIZE_ITEMS = (): MenuItem[] => [
  app("Resize Column Width", "listsResize"),
  app("Maximize Column Width", "listsMaxWidth"),
  app("Minimize Column Width", "listsMinWidth"),
];

/**
 * Color ▸ Fill Color and Text Color: the handheld's palette of fifteen
 * colours and None, here one row each (the handheld shows them as swatches).
 */
export const PALETTE: [string, string][] = [
  ["Navy", "#000080"],
  ["Blue", "#0000ff"],
  ["Brown", "#993300"],
  ["Red", "#ff0000"],
  ["Magenta", "#ff00ff"],
  ["Green", "#008000"],
  ["Light Blue", "#3399ff"],
  ["Orange", "#ff9933"],
  ["Yellow", "#ffff00"],
  ["White", "#ffffff"],
  ["Light Gray", "#e0e0e0"],
  ["Silver", "#c0c0c0"],
  ["Gray", "#808080"],
  ["Dark Gray", "#555555"],
  ["Black", "#000000"],
];
const COLOR = sub("Color", [
  off("Line Color"),
  sub("Fill Color", [...PALETTE.map(([name, hex]) => app(name, `listsColour:fill:${hex}`)), app("None", "listsColour:fill:")]),
  sub("Text Color", [...PALETTE.map(([name, hex]) => app(name, `listsColour:text:${hex}`)), app("None", "listsColour:text:")]),
]);

/** What the menus need to know about the page beyond the selection. */
export type ListsMenuInfo = {
  /** The selected column's list name, if it has one: Quick Graph needs it. */
  named?: string;
  /** The problem's list names, for Summary Plot's dropdowns. */
  lists?: string[];
  /** The functions the table can show, by number, and the selected table column's function. */
  fns?: { n: number; text: string }[];
  tableFn?: { n: number; text: string };
  /** A cell is being edited: the handheld greys what can't act then, and offers Select Formula Range. */
  editing?: boolean;
  /** A whole column or row picked (Actions ▸ Select): Sort works on a picked column. */
  picked?: "row" | "col";
  /** The selected column is filled by a formula in its ◆ row. */
  colFormula?: boolean;
  /** The selected column's calculation mode, where Data ▸ set one. */
  colMode?: "auto" | "exact" | "approx";
  /** The selected row: 0 the column's name, 1 its formula row, 2… the cells. */
  row?: number;
  /** A block of cells is selected (shift and the arrows): the handheld greys what works on one cell or column. Rows count as the sheet's (2 is the first cell). */
  block?: { top: number; bottom: number; left: number; right: number };
  /** The selected column, by index. */
  col?: number;
  /** Something has been cut or copied: Paste is greyed until then, as on the handheld. */
  clip?: boolean;
  /** The cell being edited holds a formula (it starts with =, or it's the formula row): Range Selection works. */
  formulaEdit?: boolean;
  /** The problem's variables, for a cell's Variables ▸ Link To:. */
  vars?: string[];
};

/**
 * The menu key on a Lists & Spreadsheet page, item for item as the
 * handheld's. The statistics are the Calculator's, in the handheld's order,
 * starting on the selected column (and the next one for two-variable work):
 * its name, or a[] for an unnamed column A, as the handheld writes it.
 * `prefix` goes in front of a command Data pastes: "=" when it starts a
 * cell, as the handheld writes it, nothing when the cell is being edited
 * or the formula row adds its own.
 *
 * Delete Row and Delete Column aren't here: the handheld keeps them in the
 * context menu (Ctrl+Menu) on a selected row or column.
 */
export function listsMenu(x: string, y: string, table?: { start: number; step: number }, prefix = "=", result = "", info: ListsMenuInfo = {}): Menu {
  const wiz = (label: string, title: string, fields: WizardField[], build: string) => ({
    label,
    action: { kind: "wizard" as const, title, fields, build },
  });
  const stats = (items: MenuItem[]) => items.map((i) => forLists(i, x, y, result));
  const cmd = (label: string, text: string) => ins(label, `${prefix}${text}`);
  // Switched to a function table, the handheld's menu is only these two.
  if (table) {
    const fn = info.tableFn;
    return [
      // Resize acts on the function column picked with ◄ ►; Auto-size fits every column to what it shows.
      sub("Actions", [
        sub(
          "Resize",
          fn
            ? [app("Resize Column Width", "listsTableResize"), app("Maximize Column Width", "listsTableMax"), app("Minimize Column Width", "listsTableMin"), app("Auto-size", "listsTableAuto")]
            : ["Resize Column Width", "Maximize Column Width", "Minimize Column Width", "Auto-size"].map((l) => na(l, "the table has no function columns")),
        ),
      ]),
      sub("Table", [
        { ...app("Switch to Lists & Spreadsheet", "listsTable"), hint: "Ctrl+T" },
        fn ? app("Delete Column", "listsTableDelete") : na("Delete Column", "there's no function column to take away"),
        info.fns?.length
          ? wiz("Choose...", "Choose", [{ label: "Function:", value: `f${(fn ?? info.fns[0]!).n}`, options: info.fns.map((f) => `f${f.n}`) }], "lists:tablechoose:{0}")
          : na("Choose...", "there are no functions in this problem"),
        fn ? wiz("Edit Expression", "Edit Expression", [{ label: `f${fn.n}(x)=`, value: fn.text }], `lists:tableedit:${fn.n}:{0}`) : na("Edit Expression", "select a function's column first"),
        // The handheld's Table dialog; Independent and Dependent stay on Auto here (Ask isn't built).
        wiz(
          "Edit Table Settings...",
          "Table",
          [
            { label: "Table Start:", value: String(table.start) },
            { label: "Table Step:", value: String(table.step) },
            { label: "Independent:", value: "Auto", options: ["Auto", "Ask"], disabled: true },
            { label: "Dependent:", value: "Auto", options: ["Auto", "Ask"], disabled: true },
          ],
          "lists:tableset:{0}:{1}",
        ),
      ]),
    ];
  }
  const lists = info.lists ?? [];
  const summaryPlot = lists.length
    ? wiz(
        "Summary Plot",
        "Summary Plot",
        [
          { label: "X List:", value: info.named ?? lists[0]!, options: lists },
          // Both start on the selected column's list (checked on a real CX II CAS).
          { label: "Summary List:", value: info.named ?? lists[0]!, options: lists },
          { label: "Display On:", value: "Split Page", options: ["Split Page", "New Page"] },
        ],
        "lists:summary:{0}:{1}:{2}",
      )
    : na("Summary Plot", "name two columns first: it plots one list against another's counts");
  const quickGraph = info.named ? app("Quick Graph", "listsQuickGraph") : na("Quick Graph", "name the column first");
  // While a cell is edited, the handheld greys what would leave the edit, and Select Formula Range is the one way in.
  const ed = info.editing;
  const notEditing = (item: MenuItem): MenuItem => (ed ? na(item.label, "finish editing the cell first") : item);
  // On a column's name or formula row, or a picked column, the handheld greys what works on single cells
  // (checked on a real CX II CAS): there's no cell to insert, fill or put a distribution in.
  const row = info.row ?? 2;
  const col = info.picked === "col";
  // A picked row or a block of cells: only what works on rows (or the block) stays, as on the handheld.
  const pickedRow = info.picked === "row";
  const block = Boolean(info.block);
  const onCells = (item: MenuItem, why: string): MenuItem => (col || row < 2 ? na(item.label, why) : item);
  const unless = (when: boolean, why: string) => (item: MenuItem): MenuItem => (when ? na(item.label, why) : item);
  const whole = (when: boolean, why: string, item: MenuItem): MenuItem => (when ? { ...item, items: greyAll(item.items!, why) } : item);
  const noRowOrBlock = unless(pickedRow || block, pickedRow ? "it works on columns and cells, not a picked row" : "it works on one cell or column, not a block");
  // Clear Data empties a column: from a picked column or its formula row, even an empty one, and
  // greyed on its name and its cells (checked on a real CX II CAS).
  const clear = col || row === 1;
  // While editing, the commands that would fill a column from a list can't go into the edit.
  const inEdit = unless(Boolean(ed), "finish editing the cell first");
  return [
    sub("Actions", [
      noRowOrBlock(notEditing(app("Move Column", "listsMove"))),
      // Resize Row Height works on a picked row, greyed otherwise as on the handheld; a block resizes nothing.
      whole(
        block,
        "it works on one column or row, not a block",
        sub(
          "Resize",
          [...RESIZE_ITEMS().map(unless(pickedRow, "it works on columns, not a picked row")), pickedRow ? app("Resize Row Height", "listsRowResize") : na("Resize Row Height", "pick a row first: Actions ▸ Select ▸ Select Row")].map(notEditing),
        ),
      ),
      col || pickedRow || block
        ? sub("Select", greyAll([app("Select Row", ""), app("Select Column", ""), app("Select Formula Range", "")], block ? "a block of cells is already selected" : "a whole row or column is already selected"))
        : sub("Select", [
            row < 2 ? na("Select Row", "a column's name and formula rows aren't rows of data") : notEditing(app("Select Row", "listsPickRow")),
            notEditing(app("Select Column", "listsPickCol")),
            ed ? app("Select Formula Range", "listsRange") : na("Select Formula Range", "start editing a formula first"),
          ]),
      // One field and no label, as the handheld's: a cell such as b5. Greyed while a cell is edited.
      inEdit({ ...wiz("Go To", "Go To", [{ label: "" }], "lists:goto:{0}"), hint: "Ctrl+G" }),
      { ...app("Recalculate", "listsRecalc"), hint: "Ctrl+R" },
      // Sort takes a picked column or a block, as the handheld's: greyed on a single cell or a picked row.
      SORT(info, x),
    ]),
    whole(
      block,
      "select a single cell first",
      sub(
        "Insert",
        [
          // A column its formula fills has no room for an inserted cell (checked on a real CX II CAS).
          unless(pickedRow || Boolean(info.colFormula), pickedRow ? "a picked row inserts rows" : "the column's formula fills it")(onCells(app("Insert Cell", "listsInsertCell"), "select a cell first")),
          onCells(app("Insert Row", "listsInsertRow"), "select a cell first"),
          unless(pickedRow, "a picked row inserts rows")(app("Insert Column", "listsInsertColumn")),
        ].map(notEditing),
      ),
    ),
    whole(
      pickedRow,
      "it works on columns and cells, not a picked row",
      sub("Data", [
        unless(block || Boolean(ed), block ? "it fills a column, not a block" : "finish editing the cell first")(
          // The handheld's Sequence dialog, defaults and all; it writes seqGen into the formula row.
          wiz(
            "Generate Sequence",
            "Sequence",
            [
              { label: "Formula: u(n)=", value: "", hint: "n^2" },
              { label: "Initial Terms:", value: "" },
              { label: "n0:", value: "1" },
              { label: "nMax:", value: "255" },
              { label: "nStep:", value: "1" },
              { label: "Ceiling Value:", value: "" },
            ],
            "lists:seq:{0}:{1}:{2}:{3}:{4}:{5}",
          ),
        ),
        // Vernier sensors: there's nothing to capture from in a browser.
        sub("Data Capture", [off("Automatic"), off("Manual")]),
        onCells(app("Fill", "listsFill"), "select a cell first"),
        clear ? app("Clear Data", "listsClearColumn") : na("Clear Data", "select the column, or its formula row, first"),
        whole(block, "select a single cell first", sub("Random", [cmd("Number", "rand("), cmd("Integer", "randInt("), cmd("Binomial", "randBin("), cmd("Normal", "randNorm("), inEdit(cmd("Sample", "randSamp("))])),
        whole(
          block,
          "select a single cell first",
          sub("List Math", [
            cmd("Minimum", "min("),
            cmd("Maximum", "max("),
            cmd("Mean", "mean("),
            cmd("Median", "median("),
            cmd("Sum of Elements", "sum("),
            cmd("Product of Elements", "product("),
            cmd("Sample Standard Deviation", "stDevSamp("),
            cmd("Sample Variance", "varSamp("),
            cmd("Population Standard Deviation", "stDevPop("),
            cmd("Population Variance", "varPop("),
          ]),
        ),
        whole(
          block,
          "select a single cell first",
          sub("List Operations", [
            // A list result can't go into a cell being edited: greyed then, as on the handheld.
            inEdit(cmd("Cumulative Sum List", "cumulativeSum(")),
            inEdit(cmd("Difference List", "ΔList(")),
            inEdit(cmd("Augment", "augment(")),
            // Greyed on the handheld in a spreadsheet: a cell can't hold the matrix it would take.
            na("Convert Matrix to List", "a cell can't hold a matrix"),
            cmd("Left", "left("),
            cmd("Mid", "mid("),
            cmd("Right", "right("),
          ]),
        ),
        summaryPlot,
        quickGraph,
      ]),
    ),
    whole(
      pickedRow || block,
      pickedRow ? "it works on columns and cells, not a picked row" : "select a single cell first",
      sub("Statistics", [
        // The spreadsheet's list stops at Multiple Linear Regression: Correlation Matrix is the Calculator's alone.
        // While a cell is edited only Distributions can go into it; the procedures fill columns.
        whole(Boolean(ed), "finish editing the cell first", sub("Stat Calculations", stats(STAT_CALCULATIONS.filter((i) => i.label !== "Correlation Matrix")))),
        // A distribution goes into a cell or the formula row: greyed on a column's name or a picked column.
        sub("Distributions", col || row === 0 ? greyAll(stats(DISTRIBUTIONS), "select a cell or the formula row first") : stats(DISTRIBUTIONS)),
        whole(Boolean(ed), "finish editing the cell first", sub("Confidence Intervals", stats(CONFIDENCE_INTERVALS))),
        whole(Boolean(ed), "finish editing the cell first", sub("Stat Tests", stats(STAT_TESTS))),
      ]),
    ),
    sub("Table", [{ ...app("Switch to Table", "listsTable"), hint: "Ctrl+T" }]),
  ];
}

/**
 * ctrl menu on a Lists & Spreadsheet page: the handheld's context menu for
 * a picked column, a picked row (Actions ▸ Select), or a cell. Delete Row
 * and Delete Column live here, as on the handheld.
 */
export function listsContextMenu(p: ListsPage, info: ListsMenuInfo = {}): Menu {
  // Paste is greyed until something's been cut or copied, as on the handheld (checked on a real CX II CAS).
  const paste = info.clip ? app("Paste", "listsPaste") : na("Paste", "cut or copy something first");
  const clip = [app("Cut", "listsCut"), app("Copy", "listsCopy"), paste];
  const menu = listsMenu("", "", undefined, "=", "", info);
  const data = menu[2]!.items!;
  // Sort's Range names the column by its letter (a[]), as the menu's dialogs do.
  const colName = `${String.fromCharCode(97 + p.sel.col)}[]`;
  // A cell being edited: the edit's own clipboard, its variables and palettes, and Range Selection
  // for a formula (checked on a real CX II CAS).
  if (p.edit) {
    const selected = p.edit.anchor !== undefined && p.edit.anchor !== p.edit.cursor.index;
    const why = "select part of the entry first";
    const vars = info.vars ?? [];
    return [
      selected ? app("Cut", "editCut") : na("Cut", why),
      selected ? app("Copy", "editCopy") : na("Copy", why),
      app("Paste", "editPaste"),
      selected ? app("Delete", "editDelete") : na("Delete", why),
      rule(sub("Select Variable", vars.length ? vars.map((v) => app(v, `varpick:${v}`)) : [na("(no variables)", "the problem has no variables yet")])),
      app("Symbols...", "openSymbols"),
      app("Math Templates...", "openTemplates"),
      rule(info.formulaEdit ? app("Range Selection", "listsRange") : na("Range Selection", "start the entry with = first")),
    ];
  }
  // A block of cells: what works on all of them at once.
  if (p.block)
    return [...clip, rule(app("Fill", "listsFill")), app("Delete Cells", "listsDeleteCells"), SORT(info, colName), COLOR];
  // An empty picked column has nothing to cut or copy, as on the handheld.
  const colEmpty = !p.cols[p.sel.col] || (!p.cols[p.sel.col]!.formula && p.cols[p.sel.col]!.cells.every((c) => c === ""));
  if (p.pick === "col")
    return [
      colEmpty ? na("Cut", "the column is empty") : clip[0]!,
      colEmpty ? na("Copy", "the column is empty") : clip[1]!,
      paste,
      rule(app("Insert Column", "listsInsertColumn")),
      app("Delete Column", "listsDeleteColumn"),
      app("Move Column", "listsMove"),
      sub("Resize", RESIZE_ITEMS()),
      sub("Data", [
        SORT({ ...info, picked: "col" }, colName),
        app("Clear Data", "listsClearColumn"),
        // A column's own calculation mode for its formulas; Restore goes back to the document's.
        app("Auto", "listsColMode:auto"),
        app("Exact", "listsColMode:exact"),
        app("Approximate", "listsColMode:approx"),
        info.colMode ? app("Restore Document Setting", "listsColMode:") : na("Restore Document Setting", "the column already follows the document's setting"),
        data[7]!,
        data[8]!,
      ]),
      COLOR,
    ];
  if (p.pick === "row") return [...clip, rule(app("Resize Row", "listsRowResize")), app("Insert Row", "listsInsertRow"), app("Delete Row", "listsDeleteRow"), COLOR];
  // A column's list as a variable — stored under a name, or linked to a list the problem has —
  // from its name or its formula row. A named column is linked to its list, so Unlink works;
  // Link To: is greyed while the problem has no list (checked on a real CX II CAS).
  const name = p.cols[p.sel.col]?.name;
  const lists = info.lists ?? [];
  const columnVariables = sub("Variables", [
    { label: "Store Var", action: { kind: "wizard", title: "Store Variable", fields: [{ label: "Variable:", value: name ?? "" }], build: "lists:name:{0}" } },
    name ? app("Unlink", "listsUnlink") : na("Unlink", "the column isn't linked to a variable"),
    sub("Link To:", lists.length ? lists.map((l) => app(l, `listsLink:${l}`)) : [na("(no lists)", "the problem has no lists")]),
  ]);
  if (p.sel.row === 0)
    return [
      // A name can be cut (the column keeps its values); an empty one has nothing to cut.
      name ? app("Cut", "listsCut") : na("Cut", "the column has no name"),
      paste,
      rule(columnVariables),
      rule(sub("Resize", RESIZE_ITEMS())),
      data[7]!,
      data[8]!,
      COLOR,
    ];
  // The formula (◆) row: its formula can be cut or copied once it has one, and the
  // palettes, Generate Sequence and Clear Data work on the column (checked on a real CX II CAS).
  if (p.sel.row === 1) {
    const has = Boolean(p.cols[p.sel.col]?.formula);
    return [
      has ? app("Cut", "listsCut") : na("Cut", "the formula row is empty"),
      has ? app("Copy", "listsCopy") : na("Copy", "the formula row is empty"),
      paste,
      rule(columnVariables),
      app("Symbols...", "openSymbols"),
      app("Math Templates...", "openTemplates"),
      data[0]!,
      data[1]!,
      app("Clear Data", "listsClearColumn"),
      rule(sub("Resize", RESIZE_ITEMS())),
      data[7]!,
      data[8]!,
      COLOR,
    ];
  }
  // An empty cell has nothing to cut or copy, as on the handheld.
  const filled = shownAt(p, p.sel.row, p.sel.col) !== "";
  const vars = info.vars ?? [];
  return [
    filled ? clip[0]! : na("Cut", "the cell is empty"),
    filled ? clip[1]! : na("Copy", "the cell is empty"),
    paste,
    // A column its formula fills has no room for an inserted cell (checked on a real CX II CAS).
    rule(p.cols[p.sel.col]?.formula ? na("Insert Cell", "the column's formula fills it") : app("Insert Cell", "listsInsertCell")),
    app("Delete Cell", "listsDeleteCell"),
    app("Fill", "listsFill"),
    // A cell's Variables: Store Var (not built here: the cell would have to define the variable),
    // and Link To: the problem's variables, greyed while it has none. A cell of a named column
    // belongs to its list, so all of it is greyed there (checked on a real CX II CAS).
    rule(
      sub(
        "Variables",
        name
          ? greyAll([off("Store Var"), off("Unlink"), sub("Link To:", [off("(no variables)")])], "the cell belongs to the column's list")
          : [
              off("Store Var"),
              na("Unlink", "the cell isn't linked to a variable"),
              sub("Link To:", vars.length ? vars.map((v) => app(v, `listsCellLink:${v}`)) : [na("(no variables)", "the problem has no variables yet")]),
            ],
      ),
    ),
    sub("Resize", RESIZE_ITEMS()),
    data[7]!,
    data[8]!,
    COLOR,
  ];
}

/**
 * ctrl menu on the function table (Table ▸ Switch to Table), as the handheld's:
 * Copy, then what works on the selected function's column, greyed while the
 * column has no function (checked on a real CX II CAS).
 */
export function listsTableContextMenu(info: ListsMenuInfo = {}): Menu {
  const fn = info.tableFn;
  const why = "select a function's column first";
  return [
    // Copying a value out of the table isn't built yet.
    off("Copy"),
    fn ? app("Delete Column", "listsTableDelete") : na("Delete Column", why),
    info.fns?.length
      ? { label: "Choose...", action: { kind: "wizard", title: "Choose", fields: [{ label: "Function:", value: `f${(fn ?? info.fns[0]!).n}`, options: info.fns.map((f) => `f${f.n}`) }], build: "lists:tablechoose:{0}" } }
      : na("Choose...", "there are no functions in this problem"),
    fn ? { label: "Edit Expression", action: { kind: "wizard", title: "Edit Expression", fields: [{ label: `f${fn.n}(x)=`, value: fn.text }], build: `lists:tableedit:${fn.n}:{0}` } } : na("Edit Expression", why),
    sub(
      "Resize",
      fn
        ? [app("Resize Column Width", "listsTableResize"), app("Maximize Column Width", "listsTableMax"), app("Minimize Column Width", "listsTableMin"), app("Auto-size", "listsTableAuto")]
        : ["Resize Column Width", "Maximize Column Width", "Minimize Column Width", "Auto-size"].map((l) => na(l, why)),
    ),
  ];
}
