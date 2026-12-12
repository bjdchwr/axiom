// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 VCE Hub. Part of the /cas calculator: https://github.com/vcehub/cas
import { app, na, off, rule, sub, wiz, type Menu } from "./types";
import { PTT } from "../state/ptt";

/**
 * The Graphs app's menu. Item positions are the contract (see types.ts):
 * the same keystrokes reach the same command.
 *
 * Some labels follow the page, as they do on the handheld: Hide Axes reads
 * Show Axes once the axes are hidden, and the current grid is greyed.
 */

/** The page state the menu's labels depend on. */
export type GraphsMenuState = { axes: boolean; entryLine: boolean; grid: "none" | "dot" | "line"; table: boolean; hideAnalytic?: boolean; hideEndValues?: boolean; hideGuides?: boolean; view?: "plane" | "3d"; hideScale?: boolean; functions?: boolean; traced?: boolean; tableFocus?: boolean; tableStart?: number; tableStep?: number };

/** A Geometry tool on the graph. */
const geo = (label: string, tool: string) => app(label, `geoTool:${tool}`);

/** An equation template: the relation entry opened with this form in it, shown beside its name as the handheld shows it. */
const tpl = (label: string, form: string) => ({ ...app(label, `eqtpl:${form}`), hint: form.replace(/\*/g, "·") });

export function graphsMenu(s: GraphsMenuState): Menu {
  // Plane Geometry is the Geometry app's menu, until its analytic window is shown: then it's Graphs' again (checked on a real CX II CAS).
  const plane = s.view === "plane";
  if (plane && s.hideAnalytic !== false) return planeMenu(s);
  if (s.view === "3d") return graph3dMenu(s);
  if (s.table && s.tableFocus) return graphTableMenu(s);
  const grid = (label: string, id: string, kind: GraphsMenuState["grid"]) => (s.grid === kind ? na(label, "it's the grid shown now") : app(label, id));
  return [
    sub("Actions", [
      app("Pointer", "pointer"),
      // Image and Grid are greyed with nothing of theirs on the page, as on the handheld (checked on a real CX II CAS).
      sub("Select", [app("Region", "selectRegion"), na("Image", "there's no image on this page"), s.grid === "none" ? na("Grid", "there's no grid showing") : app("Grid", "selectGrid")]),
      app("Hide/Show", "hideShow"),
      rule(app("Attributes", "attributes")),
      app("Set Conditions", "setConditions"),
      app("Delete all", "deleteAll"),
      rule(app("Text", "graphText")),
      app("Coordinates and Equations", "coordinates"),
      app("Calculate", "graphCalculate"),
      app("Redefine", "redefine"),
      app("Insert Slider", "insertSlider"),
      rule(app("MathDraw", "mathDraw")),
    ]),
    // The view showing is greyed; the analytic window can be hidden only in the Plane Geometry view.
    sub("View", [
      plane ? app("Graphing", "viewGraphing") : na("Graphing", "it's the view showing"),
      plane ? na("Plane Geometry", "it's the view showing") : app("Plane Geometry", "viewPlane"),
      PTT?.no3d ? off("3D Graphing") : app("3D Graphing", "view3d"),
      rule(plane ? app("Hide Analytic Window", "viewAnalytic") : na("Hide Analytic Window", "for the Plane Geometry view")),
      app(s.axes ? "Hide Axes" : "Show Axes", "viewHideAxes"),
      sub("Grid", [grid("No Grid", "viewNoGrid", "none"), grid("Dot Grid", "viewDotGrid", "dot"), grid("Lined Grid", "viewLinedGrid", "line")]),
      { ...app(s.entryLine ? "Hide Entry Line" : "Show Entry Line", "viewEntryLine"), hint: "Ctrl+G" },
      // With the axes hidden there are no end values to hide, so the handheld greys it (checked on a real CX II CAS).
      s.axes ? app(s.hideEndValues ? "Show Axes End Values" : "Hide Axes End Values", "viewEndValues") : na(s.hideEndValues ? "Show Axes End Values" : "Hide Axes End Values", "the axes are hidden"),
      rule(app(s.hideGuides ? "Show Object Selection Guides" : "Hide Object Selection Guides", "viewGuides")),
    ]),
    rule(
      sub("Graph Entry/Edit", [
        app("Function", "entryFunction"),
        app("Relation", "entryRelation"),
        sub("Equation Templates", [
          // Each opens the relation entry with the form filled in; the letters left in it become sliders when it's plotted.
          sub("Line", [tpl("Line Slope Intercept", "y=m*x+b"), tpl("Vertical Line", "x=c"), tpl("Line Standard", "a*x+b*y=c")]),
          sub("Parabola", [
            tpl("Vertex form", "y=a*(x-h)^2+k"),
            tpl("Standard form", "y=a*x^2+b*x+c"),
            tpl("Vertex form", "x=a*(y-k)^2+h"),
            tpl("Standard form", "x=a*y^2+b*y+c"),
          ]),
          sub("Circle", [tpl("Center form", "(x-h)^2+(y-k)^2=r^2"), tpl("Standard form", "a*x^2+a*y^2+b*x+c*y+d=0")]),
          sub("Ellipse", [tpl("Center form", "(x-h)^2/a^2+(y-k)^2/b^2=1")]),
          sub("Hyperbola", [tpl("East-West", "(x-h)^2/a^2-(y-k)^2/b^2=1"), tpl("South-North", "(y-k)^2/b^2-(x-h)^2/a^2=1")]),
          sub("Conic", [tpl("General", "a*x^2+b*x*y+c*y^2+d*x+e*y+f=0")]),
        ]),
        app("Parametric", "entryParametric"),
        app("Polar", "entryPolar"),
        // The entry line takes s1's x and y lists, as on the handheld.
        app("Scatter Plot", "entryScatter"),
        sub("Sequence", [app("Sequence", "entrySequence"), app("Custom", "entryCustom")]),
        app("Diff Eq", "entryDiffEq"),
      ]),
    ),
    sub("Window / Zoom", [
      app("Window Settings...", "windowSettings"),
      rule(app("Zoom – Box", "zoomBox")),
      app("Zoom – In", "zoomIn"),
      app("Zoom – Out", "zoomOut"),
      rule(app("Zoom – Standard", "zoomStandard")),
      app("Zoom – Quadrant 1", "zoomQuadrant1"),
      app("Zoom – User", "zoomUser"),
      app("Zoom – Trig", "zoomTrig"),
      app("Zoom – Data", "zoomData"),
      app("Zoom – Fit", "zoomFit"),
      rule(app("Zoom – Square", "zoomSquare")),
      app("Zoom – Decimal", "zoomDecimal"),
    ]),
    sub("Trace", [
      app("Graph Trace", "graphTrace"),
      app("Trace All", "traceAll"),
      app("Trace Step...", "traceStep"),
      sub("Path Plot", [app("Function", "pathFn"), app("Parametric", "pathPar"), app("Polar", "pathPolar"), app("Path Setup...", "pathSetup")]),
      app("Geometry Trace", "geoTrace"),
      s.traced ? app("Erase Geometry Trace", "geoTraceErase") : na("Erase Geometry Trace", "nothing is being traced"),
    ]),
    sub("Analyze Graph", [
      app("Zero", "analyzeZero"),
      app("Minimum", "analyzeMinimum"),
      app("Maximum", "analyzeMaximum"),
      app("Intersection", "analyzeIntersection"),
      app("Inflection", "analyzeInflection"),
      app("dy/dx", "analyzeDydx"),
      app("Integral", "analyzeIntegral"),
      app("Bounded Area", "analyzeBounded"),
      sub(
        "Analyze Conics",
        (
          [
            ["Center", "center"],
            ["Vertices", "vertices"],
            ["Foci", "foci"],
            ["Axes of Symmetry", "axes"],
            ["Directrix", "directrix"],
            ["Asymptotes", "asymptotes"],
            ["Radius", "radius"],
            ["Eccentricity", "eccentricity"],
            ["Latus Rectum", "latus"],
          ] as const
        ).map(([label, id]) => app(label, `conic:${id}`)),
      ),
    ]),
    // With nothing graphed there's no table: the handheld greys both.
    sub("Table", [
      { ...(s.table ? na("Split-screen Table", "the table is already showing") : s.functions === false ? na("Split-screen Table", "graph a function first") : app("Split-screen Table", "tableSplit")), hint: "Ctrl+T" },
      { ...(s.table ? app("Remove Table", "tableSplit") : na("Remove Table", "no table is showing")), hint: "Ctrl+T" },
    ]),
    // The Geometry app's tools, drawn over the graph in its coordinates.
    rule(sub("Geometry", geometryTools(false))),
    rule(app("Settings...", "graphSettings")),
  ];
}

/**
 * The Plane Geometry view's menu: the Geometry app's, as the handheld
 * shows it there (checked on a real CX II CAS). With no axes there's no
 * Graph Entry/Edit, Window / Zoom, Analyze Graph or Table, Actions has no
 * Coordinates and Equations, and the tools come up to the top level.
 */
function planeMenu(s: GraphsMenuState): Menu {
  return [
    sub("Actions", [
      app("Pointer", "pointer"),
      sub("Select", [app("Region", "selectRegion"), na("Image", "there's no image on this page"), na("Grid", "there's no grid in Plane Geometry")]),
      app("Hide/Show", "hideShow"),
      rule(app("Attributes", "attributes")),
      app("Set Conditions", "setConditions"),
      app("Delete all", "deleteAll"),
      rule(app("Text", "graphText")),
      app("Calculate", "graphCalculate"),
      app("Redefine", "redefine"),
      app("Insert Slider", "insertSlider"),
      rule(app("MathDraw", "mathDraw")),
    ]),
    sub("View", [
      app("Graphing", "viewGraphing"),
      na("Plane Geometry", "it's the view showing"),
      PTT?.no3d ? off("3D Graphing") : app("3D Graphing", "view3d"),
      rule(app(s.hideAnalytic ? "Show Analytic Window" : "Hide Analytic Window", "viewAnalytic")),
      app(s.hideScale ? "Show Scale" : "Hide Scale", "viewScale"),
      rule(app(s.hideGuides ? "Show Object Selection Guides" : "Hide Object Selection Guides", "viewGuides")),
    ]),
    rule(
      sub("Trace", [
        // Path Setup is for a path plot already drawn, so it's greyed until there is one.
        sub("Path Plot", [app("Function", "pathFn"), app("Parametric", "pathPar"), app("Polar", "pathPolar"), na("Path Setup...", "plot a path first")]),
        app("Geometry Trace", "geoTrace"),
        s.traced ? app("Erase Geometry Trace", "geoTraceErase") : na("Erase Geometry Trace", "nothing is being traced"),
      ]),
    ),
    ...geometryTools(true).map((m, i) => (i === 0 ? rule(m) : m)),
    rule(app("Settings...", "graphSettings")),
  ];
}

/**
 * The menu while the split-screen table has the keys: the table's own two
 * submenus, as the handheld shows them (checked on a real CX II CAS). Its
 * columns can't be picked, resized or swapped yet, so those are greyed in
 * their places; Auto-size is greyed there too.
 */
function graphTableMenu(s: GraphsMenuState): Menu {
  // Unset, the fields read as the handheld writes them: 0. and 1.0.
  const f = (v: number | undefined, d: string) => (v === undefined ? d : String(v));
  return [
    sub("Actions", [sub("Resize", [off("Resize Column Width"), off("Maximize Column Width"), off("Minimize Column Width"), na("Auto-size", "the columns already fit")])]),
    sub("Table", [
      { ...app("Remove Table", "tableSplit"), hint: "Ctrl+T" },
      off("Delete Column"),
      off("Choose..."),
      off("Edit Expression"),
      wiz(
        "Edit Table Settings...",
        "Table",
        [
          { label: "Table Start:", value: f(s.tableStart, "0.") },
          { label: "Table Step:", value: f(s.tableStep, "1.0") },
          // Ask (typing x values in) isn't built, so these stay on Auto, greyed.
          { label: "Independent:", value: "Auto", options: ["Auto", "Ask"], disabled: true },
          { label: "Dependent:", value: "Auto", options: ["Auto", "Ask"], disabled: true },
        ],
        "gtableset:{0}:{1}",
      ),
    ]),
  ];
}

/**
 * The 3D Graphing view's menu, as the handheld's (checked on a real CX II
 * CAS): six submenus of its own. Axiom draws the surfaces and turns them
 * with the arrows, so the views, the entry line and the two kinds of graph
 * are built; the rest is greyed in its place.
 */
function graph3dMenu(s: GraphsMenuState): Menu {
  return [
    sub("Actions", [
      app("Pointer", "pointer"),
      { ...off("Rotate"), hint: "r" },
      off("Hide/Show"),
      rule(off("Attributes")),
      off("Set Conditions"),
      app("Delete all", "deleteAll"),
      rule(off("Insert Slider")),
      rule({ ...off("Auto Rotation"), hint: "a" }),
    ]),
    sub("View", [
      app("Graphing", "viewGraphing"),
      app("Plane Geometry", "viewPlane"),
      na("3D Graphing", "it's the view showing"),
      rule(off("Hide Box")),
      off("Hide Axes"),
      off("Hide Legend"),
      { ...app(s.entryLine ? "Hide Entry Line" : "Show Entry Line", "viewEntryLine"), hint: "Ctrl+G" },
      off("Hide Box End Values"),
      rule(na("Orthographic Projection", "it's the projection showing")),
      off("Perspective View"),
    ]),
    rule(sub("3D Graph Entry/Edit", [app("Function", "entryFunction"), app("Parametric", "entryParametric")])),
    sub("Range/Zoom", [
      off("Range Settings..."),
      off("Aspect Ratio..."),
      { ...off("Shrink Box"), hint: "÷ or <" },
      { ...off("Magnify Box"), hint: "× or >" },
      rule({ ...off("x-y-z Orientation"), hint: "o" }),
      { ...off("x-y Orientation"), hint: "z" },
      { ...off("y-z Orientation"), hint: "x" },
      { ...off("x-z Orientation"), hint: "y" },
    ]),
    sub("Trace", [off("z Trace"), off("Trace Setup...")]),
    rule(app("Settings...", "graphSettings")),
  ];
}

/**
 * Geometry's tool submenus, as Graphs ▸ Geometry has them, or as the Plane
 * Geometry view lays them out at the top of its menu, where Points & Lines
 * has no Point by Coordinates (checked on a real CX II CAS).
 */
function geometryTools(plane: boolean): Menu {
  return [
    sub("Points & Lines", [
      { ...geo("Point", "point"), hint: "p" },
      geo("Point On", "pointon"),
      ...(plane ? [] : [{ ...app("Point by Coordinates", "geoCoords"), hint: "p" }]),
      geo("Intersection Point(s)", "intersection"),
      rule(geo("Line", "line")),
      geo("Segment", "segment"),
      geo("Ray", "ray"),
      geo("Tangent", "tangent"),
      geo("Vector", "vector"),
      geo("Circle arc", "arc"),
    ]),
    sub("Shapes", [
      geo("Circle", "circle"),
      geo("Triangle", "triangle"),
      geo("Rectangle", "rectangle"),
      geo("Polygon", "polygon"),
      geo("Regular Polygon", "regpoly"),
      geo("Ellipse", "ellipse"),
      geo("Parabola", "parabola"),
      geo("Hyperbola", "hyperbola"),
      geo("Conic by Five Points", "conic5"),
    ]),
    rule(sub("Measurement", [geo("Length", "length"), geo("Area", "area"), geo("Slope", "slope"), geo("Angle", "angle"), geo("Directed Angle", "dangle")])),
    sub("Construction", [
      geo("Perpendicular", "perpendicular"),
      geo("Parallel", "parallel"),
      geo("Perpendicular Bisector", "bisector"),
      geo("Angle Bisector", "anglebisector"),
      geo("Midpoint", "midpoint"),
      rule(geo("Locus", "locus")),
      geo("Compass", "compass"),
      geo("Measurement transfer", "transfer"),
    ]),
    sub("Transformation", [geo("Symmetry", "symmetry"), geo("Reflection", "reflection"), geo("Translation", "translation"), geo("Rotation", "rotation"), geo("Dilation", "dilation")]),
  ];
}

/** What the Graphs context menu needs from the page. */
export type GraphsContextState = GraphsMenuState & { pick?: number; pinAll?: boolean; geoTrace?: boolean; traced?: boolean; conic?: boolean };

/** Window / Zoom ▸, as the menu's. */
const windowZoom = () => graphsMenu({ axes: true, entryLine: false, grid: "none", table: false })[3]!;

/**
 * ctrl menu on a Graphs page, as the handheld's: one for the graph last
 * clicked, one for the page. recent: the menu items used lately.
 */
export function graphsContextMenu(s: GraphsContextState, recent: { label: string; id: string }[], palette: [string, string][]): Menu {
  const recentSub = sub("Recent", recent.length ? recent.slice(0, 9).map((r) => app(r.label, r.id)) : [na("(none yet)", "no menu items used on this page yet")]);
  if (s.pick !== undefined) {
    const menu = graphsMenu(s);
    const analyze = menu.find((m) => m.label === "Analyze Graph")!;
    return [
      recentSub,
      na("Label", "a graph is labelled with its definition"),
      app("Attributes", "attributes"),
      app("Hide", "graphHidePick"),
      app("Delete", "graphDeletePick"),
      app("Edit Relation", "graphEditPick"),
      sub("Trace", [app("Graph Trace", "graphTrace"), app("Trace All", "traceAll"), app("Trace Step...", "traceStep"), app("Path Plot", "pathFn"), app("Path Setup...", "pathSetup")]),
      // A function's graph isn't a conic, so Analyze Conics is greyed on it, as on the handheld.
      sub("Analyze Graph", (analyze.items ?? []).map((m) => (m.label === "Analyze Conics" && !s.conic ? na(m.label, "this graph isn't a conic") : m))),
      sub("Table", [
        { ...(s.table ? na("Split-screen Table", "the table is already showing") : app("Split-screen Table", "tableSplit")), hint: "Ctrl+T" },
        { ...(s.table ? app("Remove Table", "tableSplit") : na("Remove Table", "no table is showing")), hint: "Ctrl+T" },
      ]),
      // The handheld can pin a graph in place; Axiom can't yet, so it's greyed in its place.
      off("Pin"),
      // The handheld shows its fifteen colours as swatches; Auto (Axiom's) comes after them.
      sub("Color", [
        sub("Line Color", [...palette.map(([name, hex]) => app(name, `graphColour:${hex}`)), app("Auto", "graphColour:")]),
        na("Fill Color", "a graph has no inside to fill"),
        na("Text Color", "a graph has no text"),
      ]),
      app("Conditions...", "setConditions"),
    ];
  }
  const grid = (label: string, kind: GraphsMenuState["grid"], id: string) => (s.grid === kind ? na(label, "it's the grid shown now") : app(label, id));
  // The page's own, as the handheld has it with the pointer over empty graph paper, with or without
  // graphs elsewhere on the page (checked on a real CX II CAS: Attributes, Color and Conditions belong
  // to a graph's menu, not this one).
  return [
    recentSub,
    sub("Hide/Show", [
      na("Hide Selection", "nothing is selected"),
      grid("Hide Grid", "none", "viewNoGrid"),
      grid("Show Dot Grid", "dot", "viewDotGrid"),
      grid("Show Lined Grid", "line", "viewLinedGrid"),
      app(s.entryLine ? "Hide Entry Line" : "Show Entry Line", "viewEntryLine"),
    ]),
    sub("Select", [app("Region", "selectRegion"), na("Image", "there's no image on this page"), s.grid === "none" ? na("Grid", "there's no grid showing") : app("Grid", "selectGrid")]),
    windowZoom(),
    app("Text", "graphText"),
    app("Delete all", "deleteAll"),
    s.traced ? app("Erase Geometry Trace", "geoTraceErase") : na("Erase Geometry Trace", "nothing is being traced"),
    app(s.pinAll ? "Unpin" : "Pin", "graphPinAll"),
  ];
}

/**
 * A Geometry object's ctrl menu on a Graphs page (Geometry's menu, `menu`),
 * for an object of this kind: an intersection point sits where its two
 * objects cross, so the handheld greys its Pin (checked on a real CX II CAS;
 * a point on a graph keeps it).
 */
export function graphsObjectContextMenu(menu: Menu, kind: string): Menu {
  if (kind !== "intersection") return menu;
  return menu.map((m) => (/^(?:✓ )?Pin$/.test(m.label) ? na("Pin", "an intersection point stays where its objects cross") : m));
}

/**
 * ctrl menu in 3D Graphing, as the handheld's: the kind of graph the entry
 * line takes, z(x, y) or xp, yp, zp of (t, u). History and Attributes aren't
 * built yet, so they're greyed in their places.
 */
export function graph3dContextMenu(): Menu {
  return [
    sub("Graph Entry/Edit", [app("Function", "entryFunction"), app("Parametric", "entryParametric")]),
    off("Select From History..."),
    off("Attributes"),
  ];
}
