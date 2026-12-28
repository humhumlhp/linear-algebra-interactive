"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH6, EX64_LEAST_SQUARES } from "@/data/chapter6";
import { cross, dot, fmt, fmtVec, leastSquares, transpose, type Vec3 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, PlanePatch3D, Point3D, Segment3D } from "@/components/three/Primitives3D";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection64() {
  const [lab, setLab] = useState<"vis3d" | "normal">("vis3d");
  const [A, setA] = useState<number[][]>(EX64_LEAST_SQUARES.A.map((r) => [...r]));
  const [b, setB] = useState<Vec3>(EX64_LEAST_SQUARES.b);

  const palette = usePalette();
  const ls = leastSquares(A, b);
  const cols = transpose(A).map((c) => [c[0] ?? 0, c[1] ?? 0, c[2] ?? 0] as Vec3);
  const colNormal = cols.length >= 2 ? cross(cols[0], cols[1]) : ([0, 0, 1] as Vec3);
  const proj3: Vec3 = [ls.projection[0] ?? 0, ls.projection[1] ?? 0, ls.projection[2] ?? 0];
  const err3: Vec3 = [ls.errorVec[0] ?? 0, ls.errorVec[1] ?? 0, ls.errorVec[2] ?? 0];
  const orthoCheck = cols.map((c) => dot(c, err3));

  const leftPane = (
    <div>
      <section id="t64-best">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Best Approximation Theorem</h3>
        <Callout kind="theorem" tag="Theorem 6.4.1" title="Best Approximation Theorem">
          <Md>{`
If $W$ is a finite-dimensional subspace of an inner product space $V$ and $\\mathbf{u} \\in V$, then $\\operatorname{proj}_W\\mathbf{u}$ is the **unique closest vector** in $W$ to $\\mathbf{u}$:
$$\\|\\mathbf{u} - \\operatorname{proj}_W\\mathbf{u}\\| < \\|\\mathbf{u} - \\mathbf{w}\\| \\qquad \\forall\\mathbf{w} \\in W,\\ \\mathbf{w} \\ne \\operatorname{proj}_W\\mathbf{u}$$
          `}</Md>
        </Callout>
      </section>

      <section id="t64-normal" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Least Squares &amp; Normal Equations</h3>
        <Callout
          kind="theorem"
          tag="Theorem 6.4.2"
          title="Normal Equations"
          action={{
            label: "Inspect Normal System",
            onClick: () => setLab("normal"),
          }}
        >
          <Md>{`
For any linear system $A\\mathbf{x} = \\mathbf{b}$, the associated **normal system**
$$A^T A \\mathbf{x} = A^T \\mathbf{b}$$
is **always consistent**, and its solutions $\\hat{\\mathbf{x}}$ are precisely the **least squares solutions** that minimize the error $\\|\\mathbf{b} - A\\mathbf{x}\\|$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 1"
          title="Unique Least Squares Solution"
          action={{
            label: "Load Example 1 (3D)",
            onClick: () => {
              setLab("vis3d");
              setA(EX64_LEAST_SQUARES.A.map((r) => [...r]));
              setB(EX64_LEAST_SQUARES.b);
            },
          }}
        >
          For <M>{String.raw`A = \begin{bmatrix}1&-1\\3&2\\-2&4\end{bmatrix}`}</M> and <M>{String.raw`\mathbf{b}=(4,1,3)^T`}</M>,{" "}
          <M>{String.raw`A^TA\hat{\mathbf{x}} = A^T\mathbf{b}`}</M> yields the unique least squares solution{" "}
          <M>{String.raw`\hat{\mathbf{x}} \approx (0.58, 0.34)`}</M> with error vector perpendicular to <M>{String.raw`\operatorname{col}(A)`}</M>.
        </Callout>
      </section>

      <section id="t64-proj" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Projection Matrix &amp; QR Method</h3>
        <Callout kind="theorem" tag="Theorems 6.4.4 & 6.4.6" title="Closed-Form & QR Least Squares">
          <Md>{`
When $A$ has linearly independent columns, $A^TA$ is invertible and:
$$\\hat{\\mathbf{x}} = (A^TA)^{-1}A^T\\mathbf{b}, \\qquad \\operatorname{proj}_{\\operatorname{col}(A)}\\mathbf{b} = A(A^TA)^{-1}A^T\\mathbf{b}$$
Using a $QR$-decomposition $A = QR$ avoids forming $A^TA$ and solves $R\\hat{\\mathbf{x}} = Q^T\\mathbf{b}$ directly by back-substitution.
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t64-check" items={CONCEPT_CHECKS_CH6["6.4"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "vis3d", label: "3D Projection & Error", badge: "3D" },
          { id: "normal", label: "Normal Equations (AᵀAx = Aᵀb)", badge: "Matrix" },
        ]}
      />

      {lab === "vis3d" ? (
        <>
          <Scene3D extent={6} cameraPosition={[9, 7, 7]}>
            <PlanePatch3D point={[0, 0, 0]} normal={colNormal} color={palette.accent} size={10} opacity={0.28} />
            <Arrow3D to={b} color={palette.v} label="b" radius={0.055} />
            <Arrow3D to={proj3} color={palette.u} label="Ax̂ = proj(b)" radius={0.055} />
            <Segment3D a={proj3} b={b} color={palette.r} lineWidth={3} dashed />
            <Point3D pos={proj3} color={palette.u} />
            <Point3D pos={b} color={palette.v} />
          </Scene3D>

          <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
            <VecInput label="b =" value={b} onChange={setB} color={palette.v} min={-6} max={6} />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <MetricCard label="Least squares x̂" accent={palette.u}>
                {fmtVec(ls.xHat, 3)}
              </MetricCard>
              <MetricCard label="Projection Ax̂" accent={palette.accent}>
                {fmtVec(proj3, 2)}
              </MetricCard>
              <MetricCard label="Min Error ‖b − Ax̂‖" accent={palette.r}>
                {fmt(ls.errorNorm, 3)}
              </MetricCard>
            </div>
            <MetricCard label="Orthogonality check: col(A) · (b − Ax̂)" accent={palette.good}>
              {orthoCheck.map((v, i) => `c${i + 1}·e = ${fmt(v, 3)}`).join("  ·  ")}
            </MetricCard>
          </div>
        </>
      ) : (
        <div className="glass-tile space-y-4 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-start gap-4">
            <MatrixGridInput label="Matrix A (3×2)" matrix={A} onChange={setA} />
            <MatrixDisplay label="AᵀA" matrix={ls.normalA} />
            <MatrixDisplay label="Aᵀb" matrix={ls.normalB.map((x) => [x])} />
          </div>
          <VecInput label="b =" value={b} onChange={setB} color={palette.v} min={-6} max={6} />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <MetricCard label="Unique?" accent={ls.unique ? palette.good : palette.warn}>
              {ls.unique ? "Yes (AᵀA invertible)" : "Infinitely many"}
            </MetricCard>
            <MetricCard label="Solution x̂" accent={palette.u}>
              {fmtVec(ls.xHat, 3)}
            </MetricCard>
            <MetricCard label="Error vector b − Ax̂" accent={palette.r}>
              {fmtVec(err3, 3)}
            </MetricCard>
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
