"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH1 } from "@/data/chapter1";
import { classifyMatrix, det, fmt, matInv, matMul, transpose } from "@/lib/linalg";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PresetBar } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

const PRESETS_17 = {
  diag: [
    [2, 0, 0],
    [0, -3, 0],
    [0, 0, 5],
  ],
  upper: [
    [2, 1, -3],
    [0, 4, 2],
    [0, 0, -1],
  ],
  lower: [
    [1, 0, 0],
    [3, 2, 0],
    [-2, 5, 4],
  ],
  sym: [
    [2, -1, 4],
    [-1, 5, 3],
    [4, 3, -2],
  ],
  general: [
    [1, 2, -1],
    [3, 0, 4],
    [-2, 1, 2],
  ],
} as const;

export function useSection17() {
  const [preset, setPreset] = useState<keyof typeof PRESETS_17>("upper");
  const [A, setA] = useState<number[][]>(() => PRESETS_17.upper.map((r) => [...r]));

  const cls = useMemo(() => classifyMatrix(A), [A]);
  const Ainv = useMemo(() => matInv(A), [A]);
  const invCls = useMemo(() => (Ainv ? classifyMatrix(Ainv) : null), [Ainv]);
  const A2 = useMemo(() => matMul(A, A), [A]);
  const A2Cls = useMemo(() => classifyMatrix(A2), [A2]);
  const AAt = useMemo(() => matMul(A, transpose(A)), [A]);
  const AtA = useMemo(() => matMul(transpose(A), A), [A]);
  const AAtSym = useMemo(() => classifyMatrix(AAt).isSymmetric, [AAt]);
  const AtASym = useMemo(() => classifyMatrix(AtA).isSymmetric, [AtA]);

  const loadPreset = (k: keyof typeof PRESETS_17) => {
    setPreset(k);
    setA(PRESETS_17[k].map((r) => [...r]));
  };

  const leftPane = (
    <div>
      <section id="t17-diag">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Diagonal &amp; Triangular Matrices
        </h3>
        <Callout kind="theorem" tag="Theorem 1.7.1" title="Algebra of Triangular Matrices">
          <Md>{`
- A triangular matrix is invertible if and only if **all** of its main diagonal entries are nonzero.
- The inverse of an invertible upper (lower) triangular matrix is again upper (lower) triangular.
- The product of two upper (lower) triangular matrices is again upper (lower) triangular.
- The transpose of an upper triangular matrix is lower triangular, and vice versa.
          `}</Md>
        </Callout>
      </section>

      <section id="t17-sym" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Symmetric Matrices &amp; <M>{String.raw`AA^T`}</M>
        </h3>
        <Callout kind="theorem" tag="Theorems 1.7.2â€“1.7.4" title="Properties of Symmetric Matrices">
          <Md>{`
A square matrix $A$ is **symmetric** if $A = A^T$.
- For **any** matrix $A$ (even non-symmetric or rectangular), both $AA^T$ and $A^TA$ are always symmetric.
- If $A$ is symmetric and invertible, then $A^{-1}$ is also symmetric.
- The product $AB$ of two symmetric matrices is symmetric **if and only if** $AB = BA$.
          `}</Md>
        </Callout>
      </section>

      <section id="t17-check" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Concept Check</h3>
        <ConceptCheckList items={CONCEPT_CHECKS_CH1["1.7"]} />
      </section>
    </div>
  );

  const badges = [
    { label: "Diagonal", active: cls.isDiagonal },
    { label: "Upper Triangular", active: cls.isUpperTriangular },
    { label: "Lower Triangular", active: cls.isLowerTriangular },
    { label: "Symmetric (A = Aáµ€)", active: cls.isSymmetric },
    { label: "Skew-Symmetric", active: cls.isSkewSymmetric },
  ];

  const rightPane = (
    <div className="flex flex-col gap-4">
      <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
        <PresetBar
          activeId={preset}
          onSelect={(id) => loadPreset(id as keyof typeof PRESETS_17)}
          presets={[
            { id: "diag", label: "Diagonal" },
            { id: "upper", label: "Upper Triangular" },
            { id: "lower", label: "Lower Triangular" },
            { id: "sym", label: "Symmetric" },
            { id: "general", label: "General (Non-Symmetric)" },
          ]}
        />

        <div className="flex flex-wrap items-start gap-4">
          <MatrixGridInput label="Inspect 3Ã—3 Matrix A" matrix={A} onChange={setA} />
          <div className="flex flex-1 flex-col gap-2">
            <div className="font-sans text-xs font-semibold text-[#1A1A1A] dark:text-white">
              Live Structure Badges
            </div>
            <div className="flex flex-wrap gap-1.5">
              {badges.map((b) => (
                <span
                  key={b.label}
                  className={`rounded-md border px-2.5 py-0.5 font-sans text-[11px] font-semibold ${
                    b.active
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "border-slate-300/60 bg-white/50 text-slate-400 dark:border-white/10 dark:bg-white/5"
                  }`}
                >
                  {b.active ? "âœ“ " : "Â· "}
                  {b.label}
                </span>
              ))}
            </div>
            <MetricCard label="Determinant" accent={Math.abs(det(A)) > 1e-7 ? "#059669" : "#DC2626"}>
              det(A) = {fmt(det(A), 2)} {cls.isTriangular ? "(product of diagonal)" : ""}
            </MetricCard>
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-4">
          <MatrixDisplay
            label={`AÂ² = AÂ·A (${A2Cls.isUpperTriangular ? "Upper Tri" : A2Cls.isLowerTriangular ? "Lower Tri" : "General"})`}
            matrix={A2}
          />
          {Ainv && invCls ? (
            <MatrixDisplay
              label={`Aâ»Â¹ (${invCls.isUpperTriangular ? "Upper Tri" : invCls.isLowerTriangular ? "Lower Tri" : invCls.isSymmetric ? "Symmetric" : "General"})`}
              matrix={Ainv}
            />
          ) : (
            <MetricCard label="Inverse Aâ»Â¹" accent="#DC2626">
              Singular (det(A) = 0)
            </MetricCard>
          )}
        </div>

        <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-3 dark:border-[#2A2A2E] dark:bg-[#18181B]">
          <div className="mb-2 font-sans text-xs font-semibold text-[#1A1A1A] dark:text-white">
            Theorem 1.7.4: <M>{String.raw`AA^T`}</M> and <M>{String.raw`A^TA`}</M> are Always Symmetric
          </div>
          <div className="flex flex-wrap items-start gap-4">
            <MatrixDisplay label={`AAáµ€ â€” ${AAtSym ? "Symmetric âœ“" : ""}`} matrix={AAt} />
            <MatrixDisplay label={`Aáµ€A â€” ${AtASym ? "Symmetric âœ“" : ""}`} matrix={AtA} />
          </div>
        </div>

        <D>{String.raw`(AA^T)^T = (A^T)^T A^T = AA^T \qquad \text{and} \qquad (A^TA)^T = A^TA`}</D>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
