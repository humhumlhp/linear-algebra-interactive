"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH2, EX22_EX3_MATRIX, EX22_EX4_MATRIX } from "@/data/chapter2";
import {
  applyRowOp,
  classifyMatrix,
  det,
  fmt,
  formatRowOp,
  gaussJordanTrace,
  rowOpDetMultiplier,
  type RowOp,
} from "@/lib/linalg";
import { D, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PresetBar } from "@/components/ui/Controls";
import { MatrixDisplay } from "@/components/ui/MatrixEditor";

export function useSection22() {
  const [preset, setPreset] = useState<"ex3" | "ex4">("ex3");
  const [matrix, setMatrix] = useState<number[][]>(() => EX22_EX3_MATRIX.map((r) => [...r]));
  const [originalDet, setOriginalDet] = useState(() => det(EX22_EX3_MATRIX));
  // det(original) = detFactor * det(current)
  const [detFactor, setDetFactor] = useState(1);
  const [log, setLog] = useState<{ label: string; multLabel: string }[]>([]);

  const [opType, setOpType] = useState<"swap" | "scale" | "add">("add");
  const [rowA, setRowA] = useState(0);
  const [rowB, setRowB] = useState(1);
  const [kVal, setKVal] = useState(-2);

  const n = matrix.length;
  const cls = useMemo(() => classifyMatrix(matrix), [matrix]);
  const curDet = useMemo(() => det(matrix), [matrix]);
  const diagProd = useMemo(() => matrix.reduce((acc, r, i) => acc * r[i], 1), [matrix]);
  const autoTrace = useMemo(() => gaussJordanTrace(matrix, n), [matrix, n]);

  const loadPreset = (id: "ex3" | "ex4") => {
    setPreset(id);
    const src = id === "ex3" ? EX22_EX3_MATRIX : EX22_EX4_MATRIX;
    setMatrix(src.map((r) => [...r]));
    setOriginalDet(det(src));
    setDetFactor(1);
    setLog([]);
    setRowA(0);
    setRowB(1);
  };

  const applyOp = (op: RowOp) => {
    const mult = rowOpDetMultiplier(op);
    setMatrix((prev) => applyRowOp(prev, op));
    setDetFactor((f) => f / mult);
    const multLabel =
      op.type === "swap"
        ? "Ã— (âˆ’1)"
        : op.type === "scale"
          ? `Ã— ${fmt(op.k, 2)}`
          : "Ã— 1 (unchanged)";
    setLog((prev) => [...prev, { label: formatRowOp(op), multLabel }]);
  };

  const applyManual = () => {
    if (opType === "swap") {
      if (rowA === rowB) return;
      applyOp({ type: "swap", i: rowA, j: rowB });
    } else if (opType === "scale") {
      if (Math.abs(kVal) < 1e-9) return;
      applyOp({ type: "scale", i: rowA, k: kVal });
    } else {
      if (rowA === rowB || Math.abs(kVal) < 1e-9) return;
      applyOp({ type: "add", target: rowB, source: rowA, k: kVal });
    }
  };

  const applySingleColOpEx4 = () => {
    // Textbook Example 4: C4 <- C4 - 3 C1 yields lower triangular matrix with diagonal (1, 7, 3, -26)
    const next = matrix.map((r) => {
      const copy = [...r];
      copy[3] = copy[3] - 3 * copy[0];
      return copy;
    });
    setMatrix(next);
    setLog((prev) => [...prev, { label: "Câ‚„ â† Câ‚„ âˆ’ 3Câ‚ (column replacement)", multLabel: "Ã— 1 (unchanged)" }]);
  };

  const applyNextAutoStep = () => {
    if (autoTrace.length === 0) return;
    applyOp(autoTrace[0].op);
  };

  const leftPane = (
    <div>
      <section id="t22-ops">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Row Operations &amp; Determinants
        </h3>
        <Callout kind="theorem" tag="Theorem 2.2.3" title="How Elementary Row Operations Affect det(A)">
          <Md>{`
Let $B$ be obtained from $A$ by a single elementary row operation:
- **Row swap** ($R_i \\leftrightarrow R_j$): $\\det(B) = -\\det(A)$ (multiplier $\\times (-1)$).
- **Row scaling** ($k R_i$): $\\det(B) = k\\det(A)$ (factor $k$ out of a row).
- **Row replacement** ($R_j + k R_i \\to R_j$): $\\det(B) = \\det(A)$ (multiplier $\\times 1$, unchanged!).

By $\\det(A^T) = \\det(A)$, the **exact same three rules** hold for elementary **column** operations.
          `}</Md>
        </Callout>
      </section>

      <section id="t22-ex" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Textbook Examples 3 &amp; 4
        </h3>
        <Callout
          kind="example"
          tag="Example 3"
          title="Row Reduction to Upper Triangular (det = 165)"
          action={{
            label: "Load Example 3",
            onClick: () => loadPreset("ex3"),
          }}
        >
          <Md>{`
For $A = \\begin{bmatrix}0 & 1 & 5\\\\ 3 & -6 & 9\\\\ 2 & 6 & 1\\end{bmatrix}$, swapping $R_1 \\leftrightarrow R_2$ (sign flip $\\times (-1)$), factoring $3$ from $R_1$, and eliminating below the pivots reduces $A$ to triangular form with $\\det(A) = 165$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 4"
          title="Single Column Operation Shortcut (det = âˆ’546)"
          action={{
            label: "Load Example 4",
            onClick: () => loadPreset("ex4"),
          }}
        >
          <Md>{`
For the $4 \\times 4$ matrix in Example 4, a single column replacement $C_4 \\leftarrow C_4 - 3C_1$ leaves the determinant unchanged and makes the matrix **lower triangular** with diagonal $(1, 7, 3, -26)$, giving $\\det(A) = 1(7)(3)(-26) = -546$ instantly!
          `}</Md>
        </Callout>
      </section>

      <section id="t22-check" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Concept Check</h3>
        <ConceptCheckList items={CONCEPT_CHECKS_CH2["2.2"]} />
      </section>
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-4">
      <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
        <PresetBar
          activeId={preset}
          onSelect={(id) => loadPreset(id as "ex3" | "ex4")}
          presets={[
            { id: "ex3", label: "Ex. 3: Row Reduction (det = 165)" },
            { id: "ex4", label: "Ex. 4: 4Ã—4 Column Op (det = âˆ’546)" },
          ]}
        />

        <div className="flex flex-wrap items-start gap-4">
          <MatrixDisplay label="Current Matrix B" matrix={matrix} digits={2} />
          <div className="grid flex-1 grid-cols-1 gap-2">
            <MetricCard label="Running Multiplier Badge" accent="#2563EB">
              det(A) = ({fmt(detFactor, 3)}) Â· det(B)
            </MetricCard>
            <MetricCard label="Current Matrix Status" accent={cls.isTriangular ? "#059669" : undefined}>
              {cls.isTriangular
                ? `Triangular! Diagonal product = ${fmt(diagProd, 2)}`
                : "Not yet triangular â€” keep reducing"}
            </MetricCard>
            <MetricCard label="Recovered Original det(A)" accent="#059669">
              {fmt(detFactor * curDet, 2)} (exact: {fmt(originalDet, 2)})
            </MetricCard>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-2.5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
          <select
            value={opType}
            onChange={(e) => setOpType(e.target.value as "swap" | "scale" | "add")}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold dark:border-white/15 dark:bg-white/10"
          >
            <option value="add">Row replace (Ã—1)</option>
            <option value="swap">Row swap (Ã—âˆ’1)</option>
            <option value="scale">Row scale (Ã—k)</option>
          </select>

          <label className="flex items-center gap-1 text-xs">
            <span>{opType === "add" ? "Src R" : "R"}</span>
            <select
              value={rowA}
              onChange={(e) => setRowA(Number(e.target.value))}
              className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs dark:border-white/15 dark:bg-white/10"
            >
              {Array.from({ length: n }, (_, i) => (
                <option key={i} value={i}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>

          {opType !== "scale" && (
            <label className="flex items-center gap-1 text-xs">
              <span>{opType === "add" ? "Tgt R" : "with R"}</span>
              <select
                value={rowB}
                onChange={(e) => setRowB(Number(e.target.value))}
                className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs dark:border-white/15 dark:bg-white/10"
              >
                {Array.from({ length: n }, (_, i) => (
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
                value={kVal}
                onChange={(e) => setKVal(parseFloat(e.target.value) || 0)}
                className="w-14 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs dark:border-white/15 dark:bg-white/10"
              />
            </label>
          )}

          <button
            type="button"
            onClick={applyManual}
            className="rounded-lg bg-[#1A1A1A] px-2.5 py-1 text-xs font-semibold text-white dark:bg-white dark:text-[#1A1A1A]"
          >
            Apply Row Op
          </button>

          {preset === "ex4" && log.length === 0 && (
            <button
              type="button"
              onClick={applySingleColOpEx4}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
            >
              Apply Ex. 4 Shortcut (Câ‚„ âˆ’ 3Câ‚)
            </button>
          )}

          <button
            type="button"
            onClick={applyNextAutoStep}
            disabled={autoTrace.length === 0 || cls.isTriangular}
            className="rounded-lg border border-[#2563EB]/40 bg-[#2563EB]/10 px-2.5 py-1 text-xs font-semibold text-[#2563EB] disabled:opacity-40"
          >
            Auto-Step
          </button>

          <button
            type="button"
            onClick={() => loadPreset(preset)}
            className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-600 dark:border-white/15 dark:text-slate-300"
          >
            Reset
          </button>
        </div>

        {log.length > 0 && (
          <div className="rounded-xl border border-[#E5E5E7] bg-white p-3 dark:border-[#2A2A2E] dark:bg-[#18181B]">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Determinant Multiplier Trail
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {log.map((item, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-[#FAFAF8] px-2 py-0.5 font-mono text-[11px] dark:border-white/10 dark:bg-white/10"
                >
                  <span>{item.label}</span>
                  <span className="font-bold text-[#2563EB]">{item.multLabel}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <D>{String.raw`\det(A) = ${fmt(detFactor, 3)} \cdot \det(B) = ${fmt(originalDet, 2)}`}</D>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
