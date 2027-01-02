"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH1, EX12_PRESETS } from "@/data/chapter1";
import {
  applyRowOp,
  checkRrefRules,
  fmt,
  formatRowOp,
  gaussJordanTrace,
  type RowOp,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { InfiniteLine3D, PlanePatch3D, Point3D } from "@/components/three/Primitives3D";
import { Scene3D } from "@/components/three/Scene3D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar } from "@/components/ui/Controls";
import { MatrixDisplay } from "@/components/ui/MatrixEditor";

type SystemCase = "unique" | "none" | "infinite";

const SYSTEMS_2D: Record<
  SystemCase,
  {
    label: string;
    eq1: [number, number, number]; // a x + b y = c
    eq2: [number, number, number];
    summary: string;
    solutionText: string;
  }
> = {
  unique: {
    label: "Unique solution",
    eq1: [1, 1, 3],
    eq2: [1, -1, 1],
    summary: "Two non-parallel lines intersect at a single point.",
    solutionText: "(x, y) = (2, 1)",
  },
  none: {
    label: "No solution (inconsistent)",
    eq1: [1, -1, 1],
    eq2: [1, -1, -2],
    summary: "Parallel distinct lines never meet (inconsistent system).",
    solutionText: "âˆ… (inconsistent)",
  },
  infinite: {
    label: "Infinitely many",
    eq1: [1, -1, 1],
    eq2: [2, -2, 2],
    summary: "Coincident lines share every point along x âˆ’ y = 1.",
    solutionText: "(x, y) = (1 + t, t), t âˆˆ â„",
  },
};

const SYSTEMS_3D: Record<
  SystemCase,
  {
    label: string;
    planes: { point: Vec3; normal: Vec3; eq: string; colorIdx: 0 | 1 | 2 }[];
    intersectionPoint?: Vec3;
    intersectionLine?: { point: Vec3; dir: Vec3 };
    summary: string;
    solutionText: string;
  }
> = {
  unique: {
    label: "Unique solution",
    planes: [
      { point: [1, 0, 0], normal: [1, 0, 0], eq: "x = 1", colorIdx: 0 },
      { point: [0, 1, 0], normal: [0, 1, 0], eq: "y = 1", colorIdx: 1 },
      { point: [0, 0, 1], normal: [0, 0, 1], eq: "z = 1", colorIdx: 2 },
    ],
    intersectionPoint: [1, 1, 1],
    summary: "Three mutually non-parallel planes meet at a single point.",
    solutionText: "(x, y, z) = (1, 1, 1)",
  },
  none: {
    label: "No solution (inconsistent)",
    planes: [
      { point: [0, 0, -1.5], normal: [0, 0, 1], eq: "z = âˆ’1.5", colorIdx: 0 },
      { point: [0, 0, 0.5], normal: [0, 0, 1], eq: "z = 0.5", colorIdx: 1 },
      { point: [0, 0, 2.2], normal: [0, 0, 1], eq: "z = 2.2", colorIdx: 2 },
    ],
    summary: "Parallel distinct planes have no point in common.",
    solutionText: "âˆ… (inconsistent)",
  },
  infinite: {
    label: "Infinitely many",
    planes: [
      { point: [0, 0, 0], normal: [1, 0, 0], eq: "x = 0", colorIdx: 0 },
      { point: [0, 0, 0], normal: [0, 1, 0], eq: "y = 0", colorIdx: 1 },
      { point: [0, 0, 0], normal: [1, 1, 0], eq: "x + y = 0", colorIdx: 2 },
    ],
    intersectionLine: { point: [0, 0, 0], dir: [0, 0, 1] },
    summary: "Three planes intersect along a common line (the z-axis).",
    solutionText: "(x, y, z) = (0, 0, t), t âˆˆ â„",
  },
};

export function useSection11() {
  const [lab, setLab] = useState<"intersect" | "rref">("intersect");
  const [dim, setDim] = useState<"2d" | "3d">("2d");
  const [sysCase, setSysCase] = useState<SystemCase>("unique");

  // RREF Sandbox state
  const [presetKey, setPresetKey] = useState<"ex3" | "ex4inc" | "ex4par">("ex3");
  const [matrix, setMatrix] = useState<number[][]>(() => EX12_PRESETS.ex3.unreduced.map((r) => [...r]));
  const [history, setHistory] = useState<string[]>([]);
  const [opType, setOpType] = useState<"swap" | "scale" | "add">("add");
  const [rowA, setRowA] = useState(0);
  const [rowB, setRowB] = useState(1);
  const [scalarK, setScalarK] = useState(-1);

  const palette = usePalette();
  const numRows = matrix.length;
  const numCols = matrix[0]?.length ?? 0;
  const coeffCols = Math.max(1, numCols - 1);

  const rrefCheck = useMemo(() => checkRrefRules(matrix, coeffCols), [matrix, coeffCols]);
  const autoTrace = useMemo(() => gaussJordanTrace(matrix, coeffCols), [matrix, coeffCols]);

  // Detect inconsistency (row of all zeros in A with nonzero b)
  const isInconsistent = useMemo(() => {
    return matrix.some(
      (r) =>
        r.slice(0, coeffCols).every((x) => Math.abs(x) < 1e-7) &&
        Math.abs(r[coeffCols]) > 1e-7,
    );
  }, [matrix, coeffCols]);

  const loadPreset = (key: "ex3" | "ex4inc" | "ex4par") => {
    setPresetKey(key);
    const src =
      key === "ex3"
        ? EX12_PRESETS.ex3.unreduced
        : key === "ex4inc"
          ? EX12_PRESETS.ex4inconsistent.M
          : EX12_PRESETS.ex4parametric.M;
    setMatrix(src.map((r) => [...r]));
    setHistory([]);
    setRowA(0);
    setRowB(1);
  };

  const applyManualOp = () => {
    let op: RowOp;
    if (opType === "swap") {
      if (rowA === rowB) return;
      op = { type: "swap", i: rowA, j: rowB };
    } else if (opType === "scale") {
      if (Math.abs(scalarK) < 1e-9) return;
      op = { type: "scale", i: rowA, k: scalarK };
    } else {
      if (rowA === rowB || Math.abs(scalarK) < 1e-9) return;
      op = { type: "add", target: rowB, source: rowA, k: scalarK };
    }
    setMatrix((prev) => applyRowOp(prev, op));
    setHistory((prev) => [...prev, formatRowOp(op)]);
  };

  const applyNextAutoStep = () => {
    if (autoTrace.length === 0) return;
    const step = autoTrace[0];
    setMatrix(step.matrix.map((r) => [...r]));
    setHistory((prev) => [...prev, step.label]);
  };

  const solveToRref = () => {
    if (autoTrace.length === 0) return;
    const last = autoTrace[autoTrace.length - 1];
    setMatrix(last.matrix.map((r) => [...r]));
    setHistory((prev) => [...prev, ...autoTrace.map((s) => s.label)]);
  };

  const leftPane = (
    <div>
      <section id="t11-geom">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Linear Systems &amp; Solution Geometry
        </h3>
        <Callout kind="theorem" tag="Theorem 1.6.1" title="Number of Solutions of a Linear System">
          <Md>{`
Every system of linear equations over $\\mathbb{R}$ has **zero**, **exactly one**, or **infinitely many** solutions. There are no other possibilities:
- **Consistent:** at least one solution (unique intersection or infinite family).
- **Inconsistent:** no solution (parallel lines/planes or a contradictory row $[0\\ \\cdots\\ 0 \\mid 1]$).
          `}</Md>
        </Callout>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          In <M>{String.raw`\mathbb{R}^2`}</M>, each linear equation defines a line; in <M>{String.raw`\mathbb{R}^3`}</M>, each defines a plane. Toggle between 2D and 3D on the right to see all three cases visually.
        </p>
      </section>

      <section id="t11-rref" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Gaussian &amp; Gaussâ€“Jordan Elimination (REF / RREF)
        </h3>
        <Callout kind="definition" title="The 4 Reduced Row Echelon Form (RREF) Rules">
          <Md>{`
A matrix is in **row echelon form (REF)** if it satisfies rules 1â€“3, and in **reduced row echelon form (RREF)** if it satisfies all four:
1. **Leading 1's:** The first nonzero entry in any nonzero row is $1$.
2. **Zero rows at bottom:** Any row consisting entirely of zeros lies below all nonzero rows.
3. **Staircase:** In successive nonzero rows, the leading $1$ in the lower row occurs farther to the right.
4. **Zeros above & below:** Every column containing a leading $1$ has zeros in all other entries of that column.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 3 & 4"
          title="Unique, Inconsistent & Parametric Systems"
          action={{
            label: "Open RREF Sandbox",
            onClick: () => {
              setLab("rref");
              loadPreset("ex3");
            },
          }}
        >
          <Md>{`
- **Example 3:** Row-reducing the $4 \\times 5$ augmented matrix yields $I_4$ on the left and unique solution $(3, -1, 0, 5)$ on the right.
- **Example 4:** Changing a single constant on the right-hand side flips a system from **inconsistent** (a $[0\\ 0\\ 0 \\mid 1]$ row) to **infinitely many** parametric solutions.
          `}</Md>
        </Callout>
      </section>

      <section id="t11-check" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Concept Check</h3>
        <ConceptCheckList items={CONCEPT_CHECKS_CH1["1.1"]} />
      </section>
    </div>
  );

  const cur2D = SYSTEMS_2D[sysCase];
  const cur3D = SYSTEMS_3D[sysCase];
  const planeColors = [palette.u, palette.v, palette.w];

  const rightPane = (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PillTabs
          value={lab}
          onChange={setLab}
          options={[
            { id: "intersect", label: "2D / 3D Intersections", badge: "1.1" },
            { id: "rref", label: "REF / RREF Sandbox", badge: "1.2" },
          ]}
        />
        {lab === "intersect" && (
          <PillTabs
            value={dim}
            onChange={setDim}
            options={[
              { id: "2d", label: "2D Lines" },
              { id: "3d", label: "3D Planes" },
            ]}
          />
        )}
      </div>

      {lab === "intersect" ? (
        <div className="glass-tile flex flex-col gap-3 rounded-2xl p-4">
          <PresetBar
            activeId={sysCase}
            onSelect={(id) => setSysCase(id as SystemCase)}
            presets={[
              { id: "unique", label: "Unique Solution" },
              { id: "none", label: "No Solution (Inconsistent)" },
              { id: "infinite", label: "Infinitely Many" },
            ]}
          />

          {dim === "2d" ? (
            <div className="h-[340px] w-full overflow-hidden rounded-xl border border-[#E5E5E7] dark:border-[#2A2A2E]">
              <Canvas2D
                range={5}
                className="h-[340px] w-full"
                draw={(api) => {
                  api.drawGrid();
                  const drawLine = ([a, b, c]: [number, number, number], color: string, dashed = false) => {
                    const point: [number, number] = Math.abs(b) > 1e-6 ? [0, c / b] : [c / a, 0];
                    const dir: [number, number] = [-b, a];
                    api.drawInfiniteLine(point, dir, color, { width: 2.6, dashed });
                  };

                  drawLine(cur2D.eq1, palette.u, false);
                  drawLine(cur2D.eq2, palette.v, sysCase === "infinite");

                  if (sysCase === "unique") {
                    api.drawPoint([2, 1], palette.w, { radius: 6, label: "(2, 1)", ring: true });
                  }
                }}
              />
            </div>
          ) : (
            <div className="h-[340px] w-full overflow-hidden rounded-xl border border-[#E5E5E7] dark:border-[#2A2A2E]">
              <Scene3D cameraPosition={[6, 5, 6]}>
                {cur3D.planes.map((pl, idx) => (
                  <PlanePatch3D
                    key={idx}
                    point={pl.point}
                    normal={pl.normal}
                    color={planeColors[pl.colorIdx]}
                    size={5.5}
                    opacity={0.32}
                  />
                ))}
                {cur3D.intersectionPoint && (
                  <Point3D pos={cur3D.intersectionPoint} color="#DC2626" radius={0.18} label="(1, 1, 1)" />
                )}
                {cur3D.intersectionLine && (
                  <InfiniteLine3D
                    point={cur3D.intersectionLine.point}
                    dir={cur3D.intersectionLine.dir}
                    color="#DC2626"
                    span={5}
                    lineWidth={3.5}
                  />
                )}
              </Scene3D>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <MetricCard label="Solution Set" accent={sysCase === "none" ? "#DC2626" : palette.u}>
              {dim === "2d" ? cur2D.solutionText : cur3D.solutionText}
            </MetricCard>
            <MetricCard label="Geometric Interpretation">
              <span className="font-sans text-[11px] font-normal text-slate-600 dark:text-slate-300">
                {dim === "2d" ? cur2D.summary : cur3D.summary}
              </span>
            </MetricCard>
          </div>
        </div>
      ) : (
        <div className="glass-tile flex flex-col gap-3 rounded-2xl p-4">
          <PresetBar
            activeId={presetKey}
            onSelect={(id) => loadPreset(id as "ex3" | "ex4inc" | "ex4par")}
            presets={[
              { id: "ex3", label: "Ex. 3: Unique (3,âˆ’1,0,5)" },
              { id: "ex4inc", label: "Ex. 4(a): Inconsistent" },
              { id: "ex4par", label: "Ex. 4(b): Parametric" },
            ]}
          />

          <div className="flex flex-wrap items-start gap-4">
            <MatrixDisplay
              label="Augmented Matrix [A | b]"
              matrix={matrix}
              dividerCol={coeffCols}
              pivotCols={rrefCheck.pivotPositions.map(([, c]) => c)}
              digits={2}
            />

            <div className="flex min-w-[210px] flex-1 flex-col gap-2">
              <div className="font-sans text-xs font-semibold text-[#1A1A1A] dark:text-white">
                Live RREF Rule Checklist
              </div>
              {[
                { ok: rrefCheck.leadingOnes, text: "1. Leading entry of each nonzero row is 1" },
                { ok: rrefCheck.zeroRowsBottom, text: "2. Zero rows are at the bottom" },
                { ok: rrefCheck.staircase, text: "3. Leading 1's form a staircase" },
                { ok: rrefCheck.zerosAboveAndBelow, text: "4. Zeros above & below each leading 1" },
              ].map((rule) => (
                <div
                  key={rule.text}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs ${
                    rule.ok
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-slate-300/60 bg-white/60 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400"
                  }`}
                >
                  <span className="font-mono font-bold">{rule.ok ? "âœ“" : "â—‹"}</span>
                  <span>{rule.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-2.5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
            <select
              value={opType}
              onChange={(e) => setOpType(e.target.value as "swap" | "scale" | "add")}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-[#1A1A1A] dark:border-white/15 dark:bg-white/10 dark:text-white"
            >
              <option value="add">Row replacement (R_j + k R_i)</option>
              <option value="scale">Scale row (k R_i)</option>
              <option value="swap">Swap rows (R_i â†” R_j)</option>
            </select>

            <label className="flex items-center gap-1 text-xs">
              <span>{opType === "add" ? "Source R" : "R"}</span>
              <select
                value={rowA}
                onChange={(e) => setRowA(Number(e.target.value))}
                className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs dark:border-white/15 dark:bg-white/10"
              >
                {Array.from({ length: numRows }, (_, i) => (
                  <option key={i} value={i}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>

            {opType !== "scale" && (
              <label className="flex items-center gap-1 text-xs">
                <span>{opType === "add" ? "Target R" : "with R"}</span>
                <select
                  value={rowB}
                  onChange={(e) => setRowB(Number(e.target.value))}
                  className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs dark:border-white/15 dark:bg-white/10"
                >
                  {Array.from({ length: numRows }, (_, i) => (
                    <option key={i} value={i}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {opType !== "swap" && (
              <label className="flex items-center gap-1 text-xs">
                <span>k =</span>
                <input
                  type="number"
                  step={0.5}
                  value={scalarK}
                  onChange={(e) => setScalarK(parseFloat(e.target.value) || 0)}
                  className="w-14 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs dark:border-white/15 dark:bg-white/10"
                />
              </label>
            )}

            <button
              type="button"
              onClick={applyManualOp}
              className="rounded-lg bg-[#1A1A1A] px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90 dark:bg-white dark:text-[#1A1A1A]"
            >
              Apply Op
            </button>
            <button
              type="button"
              onClick={applyNextAutoStep}
              disabled={autoTrace.length === 0}
              className="rounded-lg border border-[#2563EB]/40 bg-[#2563EB]/10 px-2.5 py-1 text-xs font-semibold text-[#2563EB] disabled:opacity-40"
            >
              Auto-Step ({autoTrace.length})
            </button>
            <button
              type="button"
              onClick={solveToRref}
              disabled={autoTrace.length === 0}
              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-[#1A1A1A] disabled:opacity-40 dark:border-white/15 dark:text-white"
            >
              Finish RREF
            </button>
            <button
              type="button"
              onClick={() => loadPreset(presetKey)}
              className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-600 dark:border-white/15 dark:text-slate-300"
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <MetricCard label="Form Status" accent={rrefCheck.isRref ? "#059669" : palette.u}>
              {rrefCheck.isRref ? "RREF Achieved âœ“" : rrefCheck.isRef ? "REF (not yet RREF)" : "Not yet in REF"}
            </MetricCard>
            <MetricCard label="Consistency" accent={isInconsistent ? "#DC2626" : "#059669"}>
              {isInconsistent
                ? "Inconsistent (0 = nonzero row)"
                : rrefCheck.isRref && rrefCheck.pivotPositions.length === coeffCols
                  ? `Unique: (${matrix.slice(0, coeffCols).map((r) => fmt(r[coeffCols], 2)).join(", ")})`
                  : rrefCheck.isRref
                    ? "Consistent Â· Infinitely many (free variable)"
                    : "Reduce further to read solution"}
            </MetricCard>
          </div>

          {history.length > 0 && (
            <div className="rounded-xl border border-[#E5E5E7] bg-white px-3 py-2 dark:border-[#2A2A2E] dark:bg-[#18181B]">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Operation Log ({history.length})
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {history.map((h, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-[#FAFAF8] px-2 py-0.5 font-mono text-[11px] text-[#1A1A1A] dark:bg-white/10 dark:text-slate-200"
                  >
                    {i + 1}. {h}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {lab === "rref" && (
        <div className="rounded-xl border border-[#E5E5E7] bg-white p-3 text-xs text-slate-600 dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-slate-300">
          <D>{String.raw`\text{Elementary row operations preserve the solution set of } A\mathbf{x}=\mathbf{b}.`}</D>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
