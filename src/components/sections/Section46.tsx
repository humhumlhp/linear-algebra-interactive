"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4 } from "@/data/chapter4";
import {
  cross,
  fmtVec,
  isLinearlyIndependent,
  nullSpaceBasis,
  rank,
  rref,
  transpose,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, InfiniteLine3D, PlanePatch3D } from "@/components/three/Primitives3D";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

const CANDIDATE_POOL: readonly { label: string; vec: Vec3; note: string }[] = [
  { label: "v₁ = (1, 0, 0)", vec: [2, 0, 0], note: "along x-axis" },
  { label: "v₂ = (0, 2, 1)", vec: [0, 2, 1], note: "new direction (dim → 2)" },
  { label: "v₃ = (2, 2, 1)", vec: [2, 2, 1], note: "redundant: v₁ + v₂" },
  { label: "v₄ = (0, 0, 2.5)", vec: [0, 0, 2.5], note: "outside plane (dim → 3)" },
];

const EX3_SOL_MATRIX = [
  [1, 3, -2, 0, 2, 0],
  [2, 6, -5, -2, 4, -3],
  [0, 0, 5, 10, 0, 15],
  [2, 6, 0, 8, 4, 18],
];

export function useSection46() {
  const [lab, setLab] = useState<"builder" | "solspace">("builder");
  const [selected, setSelected] = useState<number[]>([0, 1]);
  const [solMat, setSolMat] = useState<number[][]>(EX3_SOL_MATRIX.map((r) => [...r]));

  const palette = usePalette();

  const activeVecs: Vec3[] = selected.map((i) => CANDIDATE_POOL[i].vec);
  const dimSpan = activeVecs.length === 0 ? 0 : rank(transpose(activeVecs));
  const indep = isLinearlyIndependent(activeVecs);
  const spansR3 = dimSpan === 3;
  const isBasis = indep && spansR3;

  const { R, pivots } = rref(solMat);
  const nullB = nullSpaceBasis(solMat);

  const toggleIdx = (i: number) => {
    setSelected((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i].sort()));
  };

  const leftPane = (
    <div>
      <section id="t46-dim">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Dimension of a Vector Space</h3>
        <Callout kind="theorem" tag="Theorems 4.6.1 & 4.6.2" title="Invariance of Basis Size">
          <Md>{`
Every basis for a finite-dimensional vector space $V$ has the **same number of vectors**, called the **dimension** $\\dim(V)$ (with $\\dim(\\{\\mathbf{0}\\}) = 0$). Furthermore, if $\\dim(V) = n$:
- Any set with **more than $n$** vectors is linearly dependent.
- Any set with **fewer than $n$** vectors cannot span $V$.
          `}</Md>
        </Callout>
      </section>

      <section id="t46-pm" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">The Plus/Minus Theorem</h3>
        <Callout
          kind="theorem"
          tag="Theorem 4.6.3"
          title="Plus/Minus Theorem"
          action={{ label: "Try in 3D Basis Builder", onClick: () => setLab("builder") }}
        >
          <Md>{`
Let $S$ be a nonempty set of vectors in $V$:
- **(Plus)** If $S$ is linearly independent and $\\mathbf{v} \\notin \\operatorname{span}(S)$, then $S \\cup \\{\\mathbf{v}\\}$ is still linearly independent.
- **(Minus)** If $\\mathbf{v} \\in S$ is a linear combination of the other vectors in $S$, then $S \\setminus \\{\\mathbf{v}\\}$ has the **same span** as $S$.
          `}</Md>
        </Callout>
      </section>

      <section id="t46-sub" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Bases by Inspection &amp; Subspace Dimension</h3>
        <Callout kind="theorem" tag="Theorems 4.6.4 – 4.6.6" title="Half-Check, Extending/Reducing & Subspaces">
          <Md>{`
If $\\dim(V) = n$:
- Any $n$ vectors that are **independent** OR **span $V$** automatically form a basis (Theorem 4.6.4).
- Every spanning set can be reduced to a basis, and every independent set can be extended to a basis (Theorem 4.6.5).
- For any subspace $W \\subseteq V$, $\\dim(W) \\le \\dim(V)$, with equality iff $W = V$ (Theorem 4.6.6).
          `}</Md>
        </Callout>

        <Callout
          kind="example"
          tag="Example 3"
          title="Dimension of a Homogeneous Solution Space"
          action={{ label: "Open Solution Space Lab", onClick: () => setLab("solspace") }}
        >
          The dimension of the solution space of <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M> equals the number of **free variables** in the RREF of <M>A</M>.
        </Callout>
      </section>

      <ConceptCheckList id="t46-check" items={CONCEPT_CHECKS_CH4["4.6"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "builder", label: "Plus/Minus Basis Builder", badge: "3D" },
          { id: "solspace", label: "Solution Space Dim (Ex. 3)", badge: "R⁶" },
        ]}
      />

      {lab === "builder" ? (
        <>
          <Scene3D extent={4} cameraPosition={[7, 6, 5.5]}>
            {dimSpan === 1 && <InfiniteLine3D point={[0, 0, 0]} dir={activeVecs[0]} color={palette.accent} span={6} lineWidth={3} />}
            {dimSpan === 2 && (
              <PlanePatch3D
                point={[0, 0, 0]}
                normal={cross(activeVecs[0], activeVecs.find((v) => cross(activeVecs[0], v).some((x) => Math.abs(x) > 1e-4)) ?? [0, 1, 0])}
                color={palette.accent}
                size={7}
                opacity={0.3}
              />
            )}
            {selected.map((idx, k) => (
              <Arrow3D
                key={idx}
                to={CANDIDATE_POOL[idx].vec}
                color={[palette.u, palette.v, palette.warn, palette.w][idx]}
                label={`v${idx + 1}`}
                radius={0.055 - k * 0.004}
              />
            ))}
          </Scene3D>

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="font-sans text-xs font-semibold text-[#1C1C1E]/75 dark:text-slate-300">
              Toggle vectors in <M>S</M> to test the Plus/Minus Theorem in <M>{String.raw`\mathbb{R}^3`}</M>:
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {CANDIDATE_POOL.map((item, idx) => {
                const on = selected.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleIdx(idx)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left font-sans text-xs transition ${
                      on
                        ? "border-indigo-500 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-200"
                        : "border-slate-200 bg-stone-50 text-[#1C1C1E]/75 hover:border-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                    }`}
                  >
                    <span className="font-mono font-bold">{item.label}</span>
                    <span className="text-[10px] opacity-80">{item.note}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MetricCard label="|S| (count)">{activeVecs.length}</MetricCard>
              <MetricCard label="dim(span(S))" accent={palette.accent}>
                {dimSpan} / 3
              </MetricCard>
              <MetricCard label="Independent?" accent={indep ? palette.good : palette.bad}>
                {indep ? "Yes ✓" : "No ✗"}
              </MetricCard>
              <MetricCard label="Basis for R³?" accent={isBasis ? palette.good : palette.muted}>
                {isBasis ? "BASIS ✓" : spansR3 ? "Spans (reduce)" : "Not yet"}
              </MetricCard>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
          <div className="text-xs text-[#1C1C1E]/75 dark:text-slate-300">
            Example 3: Homogeneous system <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M> in <M>{String.raw`\mathbb{R}^6`}</M> (dim = 3). Edit entries to see the solution space dimension update live.
          </div>
          <div className="flex flex-wrap items-start gap-5">
            <MatrixGridInput label="Coefficient Matrix A" matrix={solMat} onChange={setSolMat} />
            <MatrixDisplay label="RREF(A)" matrix={R} pivotCols={pivots} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <MetricCard label="Pivot variables (rank)">{pivots.length}</MetricCard>
            <MetricCard label="dim(solution space) = free vars" accent={palette.r}>
              {nullB.length}
            </MetricCard>
          </div>
          <div className="rounded-lg bg-stone-50 p-3 font-mono text-xs dark:bg-slate-950/60">
            <div className="mb-1 font-sans text-[11px] font-bold text-slate-500">Basis for solution space:</div>
            {nullB.length === 0 ? "Only {0} (dim = 0)" : nullB.map((b, i) => <div key={i}>v_{i + 1} = {fmtVec(b, 2)}</div>)}
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
