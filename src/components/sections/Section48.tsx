"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4, EX48_CONSISTENT, EX48_MATRIX_4X6 } from "@/data/chapter4";
import { colSpaceBasis, fmtVec, nullSpaceBasis, rowSpaceBasis, rref, solveLinearSystem } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PresetBar, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection48() {
  const [A, setA] = useState<number[][]>(EX48_MATRIX_4X6.map((r) => [...r]));
  const [bVec, setBVec] = useState<number[]>([1, 2, 3, -1]);
  const [showConsistency, setShowConsistency] = useState(false);

  const palette = usePalette();

  const { R, pivots } = rref(A);
  const rowB = rowSpaceBasis(A);
  const colB = colSpaceBasis(A);
  const nullB = nullSpaceBasis(A);

  // Ensure bVec length matches A's row count
  const bSafe = A.map((_, i) => bVec[i] ?? 0);
  const sys = solveLinearSystem(A, bSafe);

  const leftPane = (
    <div>
      <section id="t48-spaces">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Row Space, Column Space &amp; Null Space</h3>
        <Md>{`
For an $m \\times n$ matrix $A$:
- **Row space** $\\operatorname{row}(A) \\subseteq \\mathbb{R}^n$: subspace spanned by the row vectors of $A$.
- **Column space** $\\operatorname{col}(A) \\subseteq \\mathbb{R}^m$: subspace spanned by the column vectors of $A$.
- **Null space** $\\operatorname{null}(A) \\subseteq \\mathbb{R}^n$: solution space of the homogeneous system $A\\mathbf{x} = \\mathbf{0}$.
        `}</Md>
        <Callout
          kind="theorem"
          tag="Theorem 4.8.1"
          title="Consistency Criterion"
          action={{
            label: "Load Ex. 2 Consistency Check",
            onClick: () => {
              setA(EX48_CONSISTENT.A.map((r) => [...r]));
              setBVec([...EX48_CONSISTENT.b]);
              setShowConsistency(true);
            },
          }}
        >
          A linear system <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> is **consistent** if and only if{" "}
          <M>{String.raw`\mathbf{b} \in \operatorname{col}(A)`}</M>.
        </Callout>
      </section>

      <section id="t48-rowops" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Effect of Elementary Row Operations</h3>
        <Callout kind="theorem" tag="Theorem 4.8.3" title="What Row Operations Preserve">
          <Md>{`
Elementary row operations **do not change** $\\operatorname{row}(A)$ or $\\operatorname{null}(A)$. However, row operations **can change** $\\operatorname{col}(A)$ — though they preserve all *linear dependency relationships* among the columns (Theorem 4.8.5).
          `}</Md>
        </Callout>
      </section>

      <section id="t48-bases" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Finding Bases via RREF</h3>
        <Callout
          kind="theorem"
          tag="Theorems 4.8.4 & 4.8.5"
          title="Bases for row(A) and col(A)"
          action={{
            label: "Load Ex. 4 & 5 (4×6 Matrix)",
            onClick: () => {
              setA(EX48_MATRIX_4X6.map((r) => [...r]));
              setShowConsistency(false);
            },
          }}
        >
          <Md>{`
Reduce $A$ to row echelon form $R$:
- **Basis for $\\operatorname{row}(A)$:** the nonzero row vectors of $R$.
- **Basis for $\\operatorname{col}(A)$:** the columns of the **original matrix $A$** corresponding to the pivot columns of $R$.
- **Basis for $\\operatorname{null}(A)$:** the general solution vectors of $A\\mathbf{x} = \\mathbf{0}$ (one per free column).
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t48-check" items={CONCEPT_CHECKS_CH4["4.8"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PresetBar
        presets={[
          { id: "ex45", label: "Ex. 4 & 5 (4×6)" },
          { id: "ex2", label: "Ex. 2 (3×3 Consistent)" },
          { id: "rank1", label: "3×3 Rank 1" },
        ]}
        onSelect={(id) => {
          if (id === "ex45") {
            setA(EX48_MATRIX_4X6.map((r) => [...r]));
            setShowConsistency(false);
          } else if (id === "ex2") {
            setA(EX48_CONSISTENT.A.map((r) => [...r]));
            setBVec([...EX48_CONSISTENT.b]);
            setShowConsistency(true);
          } else {
            setA([
              [1, 2, -1],
              [2, 4, -2],
              [-1, -2, 1],
            ]);
            setBVec([1, 2, 0]);
            setShowConsistency(true);
          }
        }}
      />

      <div className="space-y-4 glass-tile rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start gap-5">
          <MatrixGridInput label={`Matrix A (${A.length}×${A[0].length})`} matrix={A} onChange={setA} />
          <MatrixDisplay label="RREF(A) — pivot columns highlighted" matrix={R} pivotCols={pivots} />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-indigo-200/70 bg-indigo-50/40 p-2.5 dark:border-indigo-900/50 dark:bg-indigo-950/25">
            <div className="font-sans text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
              Basis for row(A) · dim {rowB.length}
            </div>
            <div className="mt-1 space-y-0.5 font-mono text-[11px]">
              {rowB.map((r, i) => (
                <div key={i}>r_{i + 1} = {fmtVec(r, 2)}</div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-emerald-200/70 bg-emerald-50/40 p-2.5 dark:border-emerald-900/50 dark:bg-emerald-950/25">
            <div className="font-sans text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
              Basis for col(A) · dim {colB.basis.length}
            </div>
            <div className="mt-1 space-y-0.5 font-mono text-[11px]">
              {colB.basis.map((c, i) => (
                <div key={i}>
                  col {colB.pivotCols[i] + 1} of A = {fmtVec(c, 2)}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-amber-200/70 bg-amber-50/40 p-2.5 dark:border-amber-900/50 dark:bg-amber-950/25">
            <div className="font-sans text-[11px] font-bold uppercase text-amber-700 dark:text-amber-300">
              Basis for null(A) · dim {nullB.length}
            </div>
            <div className="mt-1 space-y-0.5 font-mono text-[11px]">
              {nullB.length === 0
                ? "{ 0 } (trivial)"
                : nullB.map((n, i) => <div key={i}>n_{i + 1} = {fmtVec(n, 2)}</div>)}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-sans text-xs font-bold text-[#1C1C1E]/85 dark:text-slate-300">
              Theorem 4.8.1 Consistency Check (<M>{String.raw`\mathbf{b} \in \operatorname{col}(A)`}</M>?)
            </span>
            <button
              type="button"
              onClick={() => setShowConsistency((s) => !s)}
              className="font-sans text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {showConsistency ? "Hide" : "Show"}
            </button>
          </div>
          {showConsistency && (
            <div className="space-y-2">
              <VecInput
                label="b ="
                value={bSafe}
                onChange={(next) => setBVec([...next])}
                color={palette.r}
                axisNames={bSafe.map((_, i) => `b${i + 1}`)}
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <MetricCard label="b ∈ col(A)?" accent={sys.consistent ? palette.good : palette.bad}>
                  {sys.consistent ? "Consistent (b ∈ col(A)) ✓" : "Inconsistent (b ∉ col(A)) ✗"}
                </MetricCard>
                {sys.particular && (
                  <MetricCard label="Particular solution x₀" accent={palette.u}>
                    {fmtVec(sys.particular, 2)}
                  </MetricCard>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
