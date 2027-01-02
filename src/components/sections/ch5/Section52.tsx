"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH5, EX52_PRESETS } from "@/data/chapter5";
import {
  det,
  diagonalize,
  fmt,
  fmtVec,
  matMul,
  matPowDiag,
  matPowDirect,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection52() {
  const [lab, setLab] = useState<"pipeline" | "powers">("pipeline");
  const [A, setA] = useState<number[][]>(EX52_PRESETS.ex1.A.map((r) => [...r]));
  const [step, setStep] = useState<1 | 2 | 3 | 4>(4);
  const [kPow, setKPow] = useState(13);

  const palette = usePalette();
  const diag = diagonalize(A);
  const AP = diag.P ? matMul(A, diag.P) : null;
  const PD = diag.P && diag.D ? matMul(diag.P, diag.D) : null;

  const directPow = matPowDirect(A, kPow);
  const fastPow =
    diag.diagonalizable && diag.P && diag.D && diag.Pinv
      ? matPowDiag(diag.P, diag.D, diag.Pinv, kPow)
      : null;

  const leftPane = (
    <div>
      <section id="t52-def">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Diagonalization</h3>
        <Callout kind="theorem" tag="Theorem 5.2.1" title="Diagonalizability Criterion">
          <Md>{`
An $n \\times n$ matrix $A$ is **diagonalizable** if there exists an invertible matrix $P$ such that $P^{-1}AP = D$ is diagonal (equivalently $A = PDP^{-1}$). This holds if and only if $A$ has **$n$ linearly independent eigenvectors** â€” which become the columns of $P$, with their corresponding eigenvalues on the diagonal of $D$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 1"
          title="Diagonalizing a 3 Ã— 3 Matrix"
          action={{
            label: "Load Example 1",
            onClick: () => {
              setLab("pipeline");
              setA(EX52_PRESETS.ex1.A.map((r) => [...r]));
              setStep(4);
            },
          }}
        >
          For <M>{String.raw`A = \begin{bmatrix}0&0&-2\\1&2&1\\1&0&3\end{bmatrix}`}</M>, the characteristic equation is{" "}
          <M>{String.raw`(\lambda - 1)(\lambda - 2)^2 = 0`}</M>. The eigenspace for <M>\lambda=2</M> has dimension <M>2</M> and for{" "}
          <M>\lambda=1</M> has dimension <M>1</M>, giving <M>3</M> linearly independent eigenvectors so <M>A</M> is diagonalizable.
        </Callout>
      </section>

      <section id="t52-mult" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Distinct Eigenvalues &amp; Defective Matrices</h3>
        <Callout kind="theorem" tag="Theorems 5.2.2 & 5.2.4" title="Multiplicity Criterion">
          <Md>{`
- If $A$ has **$n$ distinct eigenvalues**, then $A$ is automatically diagonalizable (Theorem 5.2.2).
- In general, for every eigenvalue $\\lambda$: $\\text{geometric multiplicity} = \\dim(E_\\lambda) \\le \\text{algebraic multiplicity}$. $A$ is diagonalizable iff equality holds for every eigenvalue. Otherwise $A$ is **defective**.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 2"
          title="A Defective (Non-Diagonalizable) Matrix"
          action={{
            label: "Compare Defective Matrix",
            onClick: () => {
              setLab("pipeline");
              setA(EX52_PRESETS.ex2.A.map((r) => [...r]));
              setStep(2);
            },
          }}
        >
          <M>{String.raw`A = \begin{bmatrix}1&0&0\\1&2&0\\-3&5&2\end{bmatrix}`}</M> has the exact same characteristic equation{" "}
          <M>{String.raw`(\lambda-1)(\lambda-2)^2 = 0`}</M>, yet <M>{String.raw`\dim(E_2) = 1 < 2`}</M> â€” so it has only 2 independent eigenvectors and **cannot** be diagonalized.
        </Callout>
      </section>

      <section id="t52-pow" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Fast Matrix Powers</h3>
        <Callout
          kind="theorem"
          tag="Theorem 5.2.3 & Ex. 6"
          title="Computing Aáµ via Diagonalization"
          action={{
            label: "Open Power Speedup Lab",
            onClick: () => {
              setLab("powers");
              setA(EX52_PRESETS.ex1.A.map((r) => [...r]));
              setKPow(13);
            },
          }}
        >
          If <M>{String.raw`A = PDP^{-1}`}</M>, then <M>{String.raw`A^k = PD^kP^{-1}`}</M>. Raising a diagonal matrix to the <M>k</M>-th power just raises each diagonal entry to <M>\lambda_i^k</M>, avoiding <M>k-1</M> matrix multiplications!
        </Callout>
      </section>

      <ConceptCheckList id="t52-check" items={CONCEPT_CHECKS_CH5["5.2"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "pipeline", label: "A = PDPâ»Â¹ Pipeline", badge: "4 Steps" },
          { id: "powers", label: "Matrix Power Speedup", badge: "Aáµ" },
        ]}
      />

      <PresetBar
        presets={Object.entries(EX52_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
        onSelect={(id) => {
          const p = EX52_PRESETS[id as keyof typeof EX52_PRESETS];
          setA(p.A.map((r) => [...r]));
        }}
      />

      {lab === "pipeline" ? (
        <div className="glass-tile space-y-4 rounded-2xl p-4 sm:p-5">
          <PillTabs
            value={String(step)}
            onChange={(v) => setStep(Number(v) as 1 | 2 | 3 | 4)}
            options={[
              { id: "1", label: "1. Eigenvalues" },
              { id: "2", label: "2. Eigenspaces" },
              { id: "3", label: "3. Assemble P" },
              { id: "4", label: "4. Verify AP = PD" },
            ]}
          />

          <div className="flex flex-wrap items-start gap-4">
            <MatrixGridInput label="Matrix A (3Ã—3)" matrix={A} onChange={setA} min={-9} max={9} />
            <div className="flex-1 space-y-2">
              <MetricCard label="Diagonalizable?" accent={diag.diagonalizable ? palette.good : palette.bad}>
                {diag.diagonalizable ? "YES â€” Diagonalizable âœ“" : "NO â€” Defective âœ—"}
              </MetricCard>
              <p className="font-sans text-xs text-slate-600 dark:text-slate-300">{diag.reason}</p>
            </div>
          </div>

          {step >= 1 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {diag.groups.map((g, i) => (
                <MetricCard
                  key={i}
                  label={`Î» = ${fmt(g.lambda, 2)}`}
                  accent={g.geometricMultiplicity === g.algebraicMultiplicity ? palette.good : palette.bad}
                >
                  alg mult: {g.algebraicMultiplicity} Â· geom mult: {g.geometricMultiplicity}
                </MetricCard>
              ))}
            </div>
          )}

          {step >= 2 && (
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 font-mono text-xs dark:border-white/10 dark:bg-white/5">
              <div className="mb-1 font-sans text-[11px] font-bold uppercase text-slate-500">Eigenspace Bases:</div>
              {diag.groups.map((g, i) => (
                <div key={i} className="my-0.5">
                  Î» = {fmt(g.lambda, 2)}: {g.basis.map((b) => fmtVec(b, 2)).join(", ")}
                </div>
              ))}
            </div>
          )}

          {step >= 3 && diag.P && diag.D && (
            <div className="flex flex-wrap items-start gap-4">
              <MatrixDisplay label={`P (det = ${fmt(det(diag.P), 2)})`} matrix={diag.P} />
              <MatrixDisplay label="D" matrix={diag.D} />
              {diag.Pinv && <MatrixDisplay label="Pâ»Â¹" matrix={diag.Pinv} />}
            </div>
          )}

          {step >= 4 && AP && PD && (
            <div className="flex flex-wrap items-start gap-4 border-t border-slate-200/70 pt-3 dark:border-white/10">
              <MatrixDisplay label="Verify: A P" matrix={AP} />
              <MatrixDisplay label="Verify: P D" matrix={PD} />
            </div>
          )}
        </div>
      ) : (
        <div className="glass-tile space-y-4 rounded-2xl p-4 sm:p-5">
          <Slider
            label="Exponent k"
            value={kPow}
            min={1}
            max={24}
            step={1}
            onChange={setKPow}
            display={`k = ${kPow}`}
            color={palette.u}
          />
          <div className="flex flex-wrap gap-1.5">
            {[2, 5, 13, 23, 24].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setKPow(val)}
                className={`rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold transition ${
                  kPow === val
                    ? "border-[#1A1A1A] bg-[#1A1A1A] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-500 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                k = {val}
              </button>
            ))}
          </div>

          <D>{String.raw`A^{${kPow}} = P D^{${kPow}} P^{-1}`}</D>

          <div className="grid grid-cols-2 gap-2">
            <MetricCard label="Direct AÂ·AÂ·Â·Â·A (3Ã—3 mults)" accent={palette.warn}>
              {Math.max(0, kPow - 1)} matrix mults ({Math.max(0, kPow - 1) * 27} scalar ops)
            </MetricCard>
            <MetricCard label="Diagonalized PDáµPâ»Â¹" accent={palette.good}>
              {diag.diagonalizable ? "3 scalar powers + 2 mults (constant O(1)!)" : "Unavailable (defective)"}
            </MetricCard>
          </div>

          <div className="flex flex-wrap items-start gap-4">
            <MatrixDisplay label={`Direct A^${kPow}`} matrix={directPow} digits={0} />
            {fastPow ? (
              <MatrixDisplay label={`Fast P D^${kPow} Pâ»Â¹`} matrix={fastPow} digits={0} />
            ) : (
              <MetricCard label="Fast Power" accent={palette.bad}>
                Matrix is not diagonalizable â€” load Example 1 or Distinct preset.
              </MetricCard>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
