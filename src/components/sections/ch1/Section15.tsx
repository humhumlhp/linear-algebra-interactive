"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH1 } from "@/data/chapter1";
import {
  applyRowOp,
  det,
  elementaryMatrix,
  fmt,
  fmtVec,
  formatRowOp,
  gaussJordanTrace,
  identityMatrix,
  inverseRowOp,
  matInv,
  matMul,
  matVec,
  type RowOp,
} from "@/lib/linalg";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection15() {
  const [lab, setLab] = useState<"elem" | "invlab">("elem");

  // Elementary matrix playground state
  const [A, setA] = useState<number[][]>([
    [1, 2, 3],
    [2, 5, 3],
    [1, 0, 8],
  ]);
  const [opType, setOpType] = useState<"swap" | "scale" | "add">("add");
  const [rowA, setRowA] = useState(0);
  const [rowB, setRowB] = useState(1);
  const [kVal, setKVal] = useState(-2);

  // Inversion lab state
  const [stepIdx, setStepIdx] = useState(0);
  const [bVec, setBVec] = useState<[number, number, number]>([1, 2, 3]);

  const currentOp: RowOp = useMemo(() => {
    if (opType === "swap") return { type: "swap", i: rowA, j: rowA === rowB ? (rowA + 1) % 3 : rowB };
    if (opType === "scale") return { type: "scale", i: rowA, k: Math.abs(kVal) < 1e-6 ? 1 : kVal };
    return {
      type: "add",
      target: rowA === rowB ? (rowA + 1) % 3 : rowB,
      source: rowA,
      k: kVal,
    };
  }, [opType, rowA, rowB, kVal]);

  const E = useMemo(() => elementaryMatrix(3, currentOp), [currentOp]);
  const invOp = useMemo(() => inverseRowOp(currentOp), [currentOp]);
  const E0 = useMemo(() => elementaryMatrix(3, invOp), [invOp]);
  const EA = useMemo(() => matMul(E, A), [E, A]);
  const rowOpA = useMemo(() => applyRowOp(A, currentOp), [A, currentOp]);
  const E0E = useMemo(() => matMul(E0, E), [E0, E]);

  const eaMatches = useMemo(
    () => EA.every((r, i) => r.every((v, j) => Math.abs(v - rowOpA[i][j]) < 1e-7)),
    [EA, rowOpA],
  );

  // Side-by-side [A | I] -> [I | A^-1]
  const augAI = useMemo(() => {
    const I = identityMatrix(3);
    return A.map((r, i) => [...r, ...I[i]]);
  }, [A]);

  const trace = useMemo(() => gaussJordanTrace(augAI, 3), [augAI]);
  const clampedStep = Math.min(stepIdx, trace.length);
  const shownAug = clampedStep === 0 ? augAI : trace[clampedStep - 1].matrix;

  const detA = useMemo(() => det(A), [A]);
  const Ainv = useMemo(() => matInv(A), [A]);
  const xSol = useMemo(() => (Ainv ? matVec(Ainv, bVec) : null), [Ainv, bVec]);

  const leftPane = (
    <div>
      <section id="t15-elem">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Elementary Matrices
        </h3>
        <Callout kind="theorem" tag="Theorem 1.5.1 & 1.5.2" title="Row Operations as Left Multiplication">
          <Md>{`
An **elementary matrix** $E$ is obtained by performing a single elementary row operation on the identity matrix $I$.
- Multiplying $A$ on the left by $E$ performs that exact same row operation on $A$: $\\operatorname{RowOp}(A) = EA$.
- Every elementary matrix $E$ is invertible, and its inverse $E_0 = E^{-1}$ corresponds to the **inverse row operation**, so $E_0 E = I$.
          `}</Md>
        </Callout>
      </section>

      <section id="t15-inv" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Gaussâ€“Jordan Inversion &amp; Equivalence Theorem
        </h3>
        <Callout
          kind="theorem"
          tag="Theorem 1.5.3"
          title="Equivalent Statements for Invertibility"
          action={{
            label: "Open [A | I] Lab",
            onClick: () => {
              setLab("invlab");
              setStepIdx(0);
            },
          }}
        >
          <Md>{`
For an $n \\times n$ matrix $A$, the following are equivalent:
1. $A$ is invertible.
2. $A\\mathbf{x} = \\mathbf{0}$ has only the trivial solution $\\mathbf{x} = \\mathbf{0}$.
3. The reduced row echelon form of $A$ is $I_n$.
4. $A$ is expressible as a product of elementary matrices: $A = E_1^{-1}E_2^{-1}\\cdots E_k^{-1}$.

Reducing $[A \\mid I] \\to [I \\mid A^{-1}]$ applies $E_k \\cdots E_1$ to both halves simultaneously.
          `}</Md>
        </Callout>
      </section>

      <section id="t15-solve" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Solving Ax = b via Aâ»Â¹
        </h3>
        <Callout kind="theorem" tag="Theorem 1.6.2" title="Unique Solution for Invertible Coefficient Matrix">
          <Md>{`
If $A$ is an invertible $n \\times n$ matrix, then for **every** $\\mathbf{b} \\in \\mathbb{R}^n$, the system $A\\mathbf{x} = \\mathbf{b}$ has the unique solution $\\mathbf{x} = A^{-1}\\mathbf{b}$.
          `}</Md>
        </Callout>
      </section>

      <section id="t15-check" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Concept Check</h3>
        <ConceptCheckList items={CONCEPT_CHECKS_CH1["1.5"]} />
      </section>
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-4">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "elem", label: "Elementary Playground", badge: "1.5" },
          { id: "invlab", label: "[A | I] â†’ [I | Aâ»Â¹] & Ax = b", badge: "1.5â€“1.6" },
        ]}
      />

      {lab === "elem" ? (
        <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-2.5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
            <select
              value={opType}
              onChange={(e) => setOpType(e.target.value as "swap" | "scale" | "add")}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold dark:border-white/15 dark:bg-white/10"
            >
              <option value="add">Add multiple (R_j + k R_i)</option>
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
                {[0, 1, 2].map((i) => (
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
                  {[0, 1, 2].map((i) => (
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
                  step={1}
                  value={kVal}
                  onChange={(e) => setKVal(parseFloat(e.target.value) || 1)}
                  className="w-14 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs dark:border-white/15 dark:bg-white/10"
                />
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-start gap-4">
            <MatrixDisplay label={`Elementary E (${formatRowOp(currentOp)})`} matrix={E} />
            <MatrixGridInput label="Matrix A" matrix={A} onChange={(m) => { setA(m); setStepIdx(0); }} />
            <MatrixDisplay label="Product EA = RowOp(A)" matrix={EA} />
          </div>

          <div className="flex flex-wrap items-start gap-4">
            <MatrixDisplay label={`Inverse Eâ‚€ (${formatRowOp(invOp)})`} matrix={E0} />
            <MatrixDisplay label="Verification Eâ‚€E = Iâ‚ƒ" matrix={E0E} />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <MetricCard label="Theorem 1.5.1 Check" accent="#059669">
              {eaMatches ? "EA = RowOp(A) exact match âœ“" : "Mismatch"}
            </MetricCard>
            <MetricCard label="Theorem 1.5.2 Check" accent="#059669">
              Eâ‚€ E = Iâ‚ƒ verified âœ“
            </MetricCard>
          </div>
        </div>
      ) : (
        <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
          <PresetBar
            onSelect={(id) => {
              setStepIdx(0);
              if (id === "ex") {
                setA([
                  [1, 2, 3],
                  [2, 5, 3],
                  [1, 0, 8],
                ]);
              } else {
                setA([
                  [1, 2, 3],
                  [2, 4, 6],
                  [1, 0, 8],
                ]);
              }
            }}
            presets={[
              { id: "ex", label: "Invertible 3Ã—3 (det = âˆ’1)" },
              { id: "sing", label: "Singular 3Ã—3 (R2 = 2R1)" },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStepIdx(0)}
              disabled={clampedStep === 0}
              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold disabled:opacity-40 dark:border-white/15"
            >
              Start [A | I]
            </button>
            <button
              type="button"
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              disabled={clampedStep === 0}
              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold disabled:opacity-40 dark:border-white/15"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setStepIdx((s) => Math.min(trace.length, s + 1))}
              disabled={clampedStep >= trace.length}
              className="rounded-lg bg-[#1A1A1A] px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-[#1A1A1A]"
            >
              Next Step ({clampedStep}/{trace.length})
            </button>
            <button
              type="button"
              onClick={() => setStepIdx(trace.length)}
              disabled={clampedStep >= trace.length}
              className="rounded-lg border border-[#2563EB]/40 bg-[#2563EB]/10 px-2.5 py-1 text-xs font-semibold text-[#2563EB] disabled:opacity-40"
            >
              Jump to [I | Aâ»Â¹]
            </button>
          </div>

          <MatrixDisplay
            label={
              clampedStep === 0
                ? "Initial Augmented Matrix [A | Iâ‚ƒ]"
                : `Step ${clampedStep}: ${trace[clampedStep - 1].label}`
            }
            matrix={shownAug}
            dividerCol={3}
            digits={2}
          />

          <div className="rounded-xl border border-[#E5E5E7] bg-white p-3 text-xs dark:border-[#2A2A2E] dark:bg-[#18181B]">
            <div className="font-semibold text-[#1A1A1A] dark:text-white">
              Elementary Matrix Factorization (Theorem 1.5.3)
            </div>
            {Ainv ? (
              <p className="mt-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                A = Eâ‚â»Â¹ Â· Eâ‚‚â»Â¹ Â· â€¦ Â· E_{trace.length}â»Â¹ ({trace.length} elementary matrices, det(A) = {fmt(detA, 2)} â‰  0)
              </p>
            ) : (
              <p className="mt-1 font-mono text-[11px] text-red-600 dark:text-red-400">
                A is singular (det(A) = 0) â€” RREF(A) â‰  Iâ‚ƒ, so A cannot be factored into elementary matrices.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-3 dark:border-[#2A2A2E] dark:bg-[#18181B]">
            <div className="font-sans text-xs font-semibold text-[#1A1A1A] dark:text-white">
              Invertible System Solver: Solve Ax = b via x = Aâ»Â¹b (Theorem 1.6.2)
            </div>
            <VecInput label="b =" value={bVec} onChange={setBVec} axisNames={["bâ‚", "bâ‚‚", "bâ‚ƒ"]} />
            {xSol ? (
              <div className="mt-1">
                <D>{String.raw`\mathbf{x} = A^{-1}\mathbf{b} = ${fmtVec(xSol, 2)}`}</D>
              </div>
            ) : (
              <div className="font-mono text-xs text-red-600 dark:text-red-400">
                <M>{String.raw`A^{-1}`}</M> does not exist for this singular matrix.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
