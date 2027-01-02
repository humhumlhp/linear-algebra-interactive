"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH2, EX23_ADJOINT_MATRIX, EX23_CRAMER } from "@/data/chapter2";
import {
  adjoint,
  cofactorMatrix,
  cramerSolve,
  det,
  fmt,
  matInv,
  transpose,
} from "@/lib/linalg";
import { D, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection23() {
  const [lab, setLab] = useState<"adj" | "cramer">("adj");

  // Adjoint & Properties state (Example 5-7)
  const [A, setA] = useState<number[][]>(() => EX23_ADJOINT_MATRIX.map((r) => [...r]));

  // Cramer's Rule state (Example 8)
  const [cSize, setCSize] = useState<2 | 3>(3);
  const [cA, setCA] = useState<number[][]>(() => EX23_CRAMER.A.map((r) => [...r]));
  const [cb, setCb] = useState<number[]>([...EX23_CRAMER.b]);
  const [activeCol, setActiveCol] = useState(0);

  const detA = useMemo(() => det(A), [A]);
  const detAt = useMemo(() => det(transpose(A)), [A]);
  const Ainv = useMemo(() => matInv(A), [A]);
  const detAinv = useMemo(() => (Ainv ? det(Ainv) : null), [Ainv]);
  const cofA = useMemo(() => cofactorMatrix(A), [A]);
  const adjA = useMemo(() => adjoint(A), [A]);

  const cramer = useMemo(() => cramerSolve(cA, cb), [cA, cb]);
  const safeCol = Math.min(activeCol, cSize - 1);

  const switchCramerSize = (next: 2 | 3) => {
    setCSize(next);
    setActiveCol(0);
    if (next === 2) {
      setCA([
        [2, 1],
        [5, 3],
      ]);
      setCb([4, 11]);
    } else {
      setCA(EX23_CRAMER.A.map((r) => [...r]));
      setCb([...EX23_CRAMER.b]);
    }
  };

  const leftPane = (
    <div>
      <section id="t23-props">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Determinant Properties &amp; Common Traps
        </h3>
        <Callout kind="theorem" tag="Theorems 2.3.3â€“2.3.5" title="Invertibility, Product & Inverse Rules">
          <Md>{`
For $n \\times n$ matrices $A$ and $B$:
- $A$ is invertible **if and only if** $\\det(A) \\ne 0$.
- $\\det(AB) = \\det(A)\\det(B)$, $\\quad \\det(A^T) = \\det(A)$, $\\quad \\det(A^{-1}) = 1/\\det(A)$.
- **Trap:** $\\det(kA) = k^n \\det(A)$ (not $k\\det(A)$), and $\\det(A + B) \\ne \\det(A) + \\det(B)$ in general!
          `}</Md>
        </Callout>
      </section>

      <section id="t23-adj" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Adjoint Inverse Formula
        </h3>
        <Callout
          kind="theorem"
          tag="Theorem 2.3.6 & Ex. 5â€“7"
          title="Inverse via the Classical Adjoint"
          action={{
            label: "Load Example 5 Preset",
            onClick: () => {
              setLab("adj");
              setA(EX23_ADJOINT_MATRIX.map((r) => [...r]));
            },
          }}
        >
          <Md>{`
Let $C = [C_{ij}]$ be the matrix of cofactors of $A$. Its transpose $\\operatorname{adj}(A) = C^T$ is the **adjoint** of $A$. Whenever $\\det(A) \\ne 0$:
$$A^{-1} = \\frac{1}{\\det(A)}\\operatorname{adj}(A)$$
          `}</Md>
        </Callout>
      </section>

      <section id="t23-cramer" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Cramer&apos;s Rule
        </h3>
        <Callout
          kind="theorem"
          tag="Theorem 2.3.8 & Ex. 8"
          title="Explicit Component Formula for Ax = b"
          action={{
            label: "Open Cramer's Rule Visualizer",
            onClick: () => {
              setLab("cramer");
              switchCramerSize(3);
            },
          }}
        >
          <Md>{`
If $A\\mathbf{x} = \\mathbf{b}$ is a system of $n$ linear equations in $n$ unknowns with $\\det(A) \\ne 0$, then its unique solution is:
$$x_1 = \\frac{\\det(A_1)}{\\det(A)},\\quad x_2 = \\frac{\\det(A_2)}{\\det(A)},\\quad \\dots,\\quad x_n = \\frac{\\det(A_n)}{\\det(A)}$$
where $A_j$ is obtained by replacing column $j$ of $A$ with $\\mathbf{b}$.
          `}</Md>
        </Callout>
      </section>

      <section id="t23-check" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Concept Check</h3>
        <ConceptCheckList items={CONCEPT_CHECKS_CH2["2.3"]} />
      </section>
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-4">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "adj", label: "Adjoint Inverse & Properties", badge: "Ex. 5â€“7" },
          { id: "cramer", label: "Cramer's Rule Visualizer", badge: "Ex. 8" },
        ]}
      />

      {lab === "adj" ? (
        <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
          <PresetBar
            onSelect={(id) => {
              if (id === "ex5") {
                setA(EX23_ADJOINT_MATRIX.map((r) => [...r]));
              } else {
                setA([
                  [1, 2, 3],
                  [2, 4, 6],
                  [0, 1, 1],
                ]);
              }
            }}
            presets={[
              { id: "ex5", label: "Ex. 5â€“7 (det = 64)" },
              { id: "sing", label: "Singular (det = 0)" },
            ]}
          />

          <div className="flex flex-wrap items-start gap-4">
            <MatrixGridInput label="Matrix A" matrix={A} onChange={setA} />
            <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
              <MetricCard label="Invertibility (Thm 2.3.3)" accent={Math.abs(detA) > 1e-7 ? "#059669" : "#DC2626"}>
                det(A) = {fmt(detA, 2)} â†’ {Math.abs(detA) > 1e-7 ? "Invertible âœ“" : "Singular"}
              </MetricCard>
              <MetricCard label="Transpose Rule" accent="#2563EB">
                det(Aáµ€) = {fmt(detAt, 2)} = det(A) âœ“
              </MetricCard>
              <MetricCard label="Inverse Det Rule" accent={detAinv !== null ? "#059669" : "#DC2626"}>
                {detAinv !== null
                  ? `det(Aâ»Â¹) = ${fmt(detAinv, 4)} = 1/${fmt(detA, 1)} âœ“`
                  : "Aâ»Â¹ does not exist"}
              </MetricCard>
              <MetricCard label="Additivity Trap" accent="#D97706">
                det(Iâ‚‚ + Iâ‚‚) = 4 â‰  det(Iâ‚‚) + det(Iâ‚‚) = 2
              </MetricCard>
            </div>
          </div>

          <div className="flex flex-wrap items-start gap-4">
            <MatrixDisplay label="Cofactor Matrix C" matrix={cofA} digits={1} />
            <MatrixDisplay label="Adjoint adj(A) = Cáµ€" matrix={adjA} digits={1} />
            {Ainv ? (
              <MatrixDisplay label={`Aâ»Â¹ = (1/${fmt(detA, 1)}) adj(A)`} matrix={Ainv} digits={3} />
            ) : (
              <MetricCard label="Aâ»Â¹" accent="#DC2626">
                Undefined (det(A) = 0)
              </MetricCard>
            )}
          </div>
        </div>
      ) : (
        <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PillTabs
              value={String(cSize) as "2" | "3"}
              onChange={(v) => switchCramerSize(v === "2" ? 2 : 3)}
              options={[
                { id: "2", label: "2Ã—2 System" },
                { id: "3", label: "3Ã—3 System (Ex. 8)" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-start gap-4">
            <MatrixGridInput label="Coefficient Matrix A" matrix={cA} onChange={setCA} />
            <div className="flex flex-col gap-2">
              <VecInput
                label="b ="
                value={cb}
                onChange={(v) => setCb([...v])}
                axisNames={cSize === 2 ? ["bâ‚", "bâ‚‚"] : ["bâ‚", "bâ‚‚", "bâ‚ƒ"]}
              />
              <MetricCard label="det(A)" accent={cramer.invertible ? "#059669" : "#DC2626"}>
                {fmt(cramer.detA, 2)} {cramer.invertible ? "(Cramer applies âœ“)" : "(Singular â€” fails)"}
              </MetricCard>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: cSize }, (_, j) => (
              <button
                key={j}
                type="button"
                onClick={() => setActiveCol(j)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  safeCol === j
                    ? "bg-[#2563EB] text-white"
                    : "border border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                Inspect A<sub>{j + 1}</sub> (replace Col {j + 1} with b)
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-start gap-4">
            <MatrixDisplay
              label={`Matrix A_${safeCol + 1} (Col ${safeCol + 1} replaced by b)`}
              matrix={cramer.matricesAj[safeCol]}
              pivotCols={[safeCol]}
              digits={1}
            />
            <div className="grid flex-1 grid-cols-1 gap-2">
              {cramer.detAj.map((dj, j) => (
                <MetricCard
                  key={j}
                  label={`x_${j + 1} = det(A_${j + 1}) / det(A)`}
                  accent={j === safeCol ? "#2563EB" : undefined}
                >
                  {cramer.invertible && cramer.solution
                    ? `${fmt(dj, 2)} / ${fmt(cramer.detA, 2)} = ${fmt(cramer.solution[j], 3)}`
                    : `det(A_${j + 1}) = ${fmt(dj, 2)} (division by 0)`}
                </MetricCard>
              ))}
            </div>
          </div>

          {cramer.invertible && cramer.solution && (
            <D>{String.raw`\mathbf{x} = \left(${cramer.solution.map((x) => fmt(x, 3)).join(",\\ ")}\right)`}</D>
          )}
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
