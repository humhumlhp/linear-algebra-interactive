"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH6, EX63_GRAM_SCHMIDT, EX63_QR_MATRIX } from "@/data/chapter6";
import { dot, fmt, fmtVec, gramSchmidt, matMul, qrDecomposition, transpose, type Vec3 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D } from "@/components/three/Primitives3D";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection63() {
  const [lab, setLab] = useState<"gs" | "qr">("gs");
  const [u1, setU1] = useState<Vec3>(EX63_GRAM_SCHMIDT[0]);
  const [u2, setU2] = useState<Vec3>(EX63_GRAM_SCHMIDT[1]);
  const [u3, setU3] = useState<Vec3>(EX63_GRAM_SCHMIDT[2]);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(4);

  const [A, setA] = useState<number[][]>(EX63_QR_MATRIX.map((r) => [...r]));

  const palette = usePalette();
  const gs = gramSchmidt([u1, u2, u3]);
  const toV3 = (a: number[]): Vec3 => [a[0] ?? 0, a[1] ?? 0, a[2] ?? 0];
  const v1 = toV3(gs.orthogonal[0]);
  const v2 = toV3(gs.orthogonal[1]);
  const v3 = toV3(gs.orthogonal[2]);
  const q1 = toV3(gs.orthonormal[0]);
  const q2 = toV3(gs.orthonormal[1]);
  const q3 = toV3(gs.orthonormal[2]);

  const qr = qrDecomposition(A);
  const qrCheck = qr ? matMul(qr.Q, qr.R) : null;
  const qtq = qr ? matMul(transpose(qr.Q), qr.Q) : null;

  const leftPane = (
    <div>
      <section id="t63-ortho">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Orthonormal Bases &amp; Coordinates</h3>
        <Callout kind="theorem" tag="Theorems 6.3.1 & 6.3.2" title="Independence & Easy Coordinates">
          <Md>{`
Every orthogonal set of nonzero vectors is **linearly independent**. If $S = \\{\\mathbf{q}_1, \\dots, \\mathbf{q}_n\\}$ is an **orthonormal basis** for $V$, then every $\\mathbf{u} \\in V$ has coordinate expansion directly via inner products (no linear system to solve!):
$$\\mathbf{u} = \\langle\\mathbf{u}, \\mathbf{q}_1\\rangle\\mathbf{q}_1 + \\langle\\mathbf{u}, \\mathbf{q}_2\\rangle\\mathbf{q}_2 + \\cdots + \\langle\\mathbf{u}, \\mathbf{q}_n\\rangle\\mathbf{q}_n$$
          `}</Md>
        </Callout>
      </section>

      <section id="t63-gs" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">The Gram–Schmidt Process</h3>
        <Callout
          kind="theorem"
          tag="Theorem 6.3.5"
          title="Gram–Schmidt Orthogonalization"
          action={{
            label: "Step Through Ex. 8 (3D)",
            onClick: () => {
              setLab("gs");
              setU1(EX63_GRAM_SCHMIDT[0]);
              setU2(EX63_GRAM_SCHMIDT[1]);
              setU3(EX63_GRAM_SCHMIDT[2]);
              setStep(4);
            },
          }}
        >
          <Md>{`
Given any basis $\\{\\mathbf{u}_1, \\dots, \\mathbf{u}_r\\}$ of $W$, construct an orthogonal basis $\\{\\mathbf{v}_1, \\dots, \\mathbf{v}_r\\}$ recursively by subtracting each projection onto previous orthogonal vectors:
$$\\mathbf{v}_1 = \\mathbf{u}_1, \\qquad \\mathbf{v}_k = \\mathbf{u}_k - \\sum_{j=1}^{k-1} \\frac{\\langle\\mathbf{u}_k, \\mathbf{v}_j\\rangle}{\\|\\mathbf{v}_j\\|^2}\\mathbf{v}_j, \\qquad \\mathbf{q}_k = \\frac{\\mathbf{v}_k}{\\|\\mathbf{v}_k\\|}$$
          `}</Md>
        </Callout>
      </section>

      <section id="t63-qr" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">QR-Decomposition</h3>
        <Callout
          kind="theorem"
          tag="Theorem 6.3.7"
          title="QR-Decomposition (A = QR)"
          action={{
            label: "Load Ex. 10 in QR Workbench",
            onClick: () => {
              setLab("qr");
              setA(EX63_QR_MATRIX.map((r) => [...r]));
            },
          }}
        >
          <Md>{`
If $A$ is an $m\\times n$ matrix with linearly independent columns, then $A$ can be factored as $A = QR$, where $Q$ is $m\\times n$ with **orthonormal columns** (from Gram–Schmidt on the columns of $A$) and $R = Q^T A$ is $n\\times n$ **invertible upper triangular**.
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t63-check" items={CONCEPT_CHECKS_CH6["6.3"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "gs", label: "3D Gram–Schmidt Stepper", badge: "Ex. 8" },
          { id: "qr", label: "QR-Decomposition", badge: "Ex. 10" },
        ]}
      />

      {lab === "gs" ? (
        <>
          <PillTabs
            value={String(step)}
            onChange={(v) => setStep(Number(v) as 1 | 2 | 3 | 4)}
            options={[
              { id: "1", label: "Step 1 (v₁)" },
              { id: "2", label: "Step 2 (v₂)" },
              { id: "3", label: "Step 3 (v₃)" },
              { id: "4", label: "Orthonormal (q₁,q₂,q₃)" },
            ]}
          />

          <Scene3D extent={3} cameraPosition={[5, 4.5, 4]}>
            {/* Original basis vectors (muted/thin) */}
            <Arrow3D to={u1} color="#74747B" label="u₁" radius={0.025} />
            <Arrow3D to={u2} color="#74747B" label="u₂" radius={0.025} />
            <Arrow3D to={u3} color="#74747B" label="u₃" radius={0.025} />

            {step < 4 ? (
              <>
                <Arrow3D to={v1} color={palette.u} label="v₁" radius={0.05} />
                {step >= 2 && <Arrow3D to={v2} color={palette.v} label="v₂" radius={0.05} />}
                {step >= 3 && <Arrow3D to={v3} color={palette.w} label="v₃" radius={0.05} />}
              </>
            ) : (
              <>
                <Arrow3D to={q1} color={palette.u} label="q₁" radius={0.055} />
                <Arrow3D to={q2} color={palette.v} label="q₂" radius={0.055} />
                <Arrow3D to={q3} color={palette.w} label="q₃" radius={0.055} />
              </>
            )}
          </Scene3D>

          <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
            <div className="space-y-1.5">
              <VecInput label="u₁ =" value={u1} onChange={setU1} color={palette.u} min={-4} max={4} />
              <VecInput label="u₂ =" value={u2} onChange={setU2} color={palette.v} min={-4} max={4} />
              <VecInput label="u₃ =" value={u3} onChange={setU3} color={palette.w} min={-4} max={4} />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <MetricCard label={step === 4 ? "q₁ (unit)" : "v₁"} accent={palette.u}>
                {fmtVec(step === 4 ? q1 : v1, 2)}
              </MetricCard>
              <MetricCard label={step === 4 ? "q₂ (unit)" : "v₂"} accent={palette.v}>
                {fmtVec(step === 4 ? q2 : v2, 2)}
              </MetricCard>
              <MetricCard label={step === 4 ? "q₃ (unit)" : "v₃"} accent={palette.w}>
                {fmtVec(step === 4 ? q3 : v3, 2)}
              </MetricCard>
            </div>
            <MetricCard label="Pairwise orthogonality check" accent={palette.good}>
              q₁·q₂ = {fmt(dot(q1, q2), 3)} · q₁·q₃ = {fmt(dot(q1, q3), 3)} · q₂·q₃ = {fmt(dot(q2, q3), 3)}
            </MetricCard>
          </div>
        </>
      ) : (
        <div className="glass-tile space-y-4 rounded-2xl p-4 sm:p-5">
          <PresetBar
            presets={[
              { id: "ex10", label: "Ex. 10 (3×3 Lower Triangular)" },
              { id: "sym", label: "3×3 General" },
            ]}
            onSelect={(id) => {
              if (id === "ex10") setA(EX63_QR_MATRIX.map((r) => [...r]));
              else
                setA([
                  [1, 2, 0],
                  [0, 1, 1],
                  [1, 0, 1],
                ]);
            }}
          />

          <div className="flex flex-wrap items-start gap-4">
            <MatrixGridInput label="Matrix A" matrix={A} onChange={setA} />
            {qr ? (
              <>
                <MatrixDisplay label="Q (orthonormal cols)" matrix={qr.Q} />
                <MatrixDisplay label="R = QᵀA (upper triangular)" matrix={qr.R} />
              </>
            ) : (
              <MetricCard label="Status" accent={palette.bad}>
                Columns are linearly dependent — QR requires independent columns.
              </MetricCard>
            )}
          </div>

          {qr && qrCheck && qtq && (
            <div className="flex flex-wrap items-start gap-4 border-t border-[#74747B]/25 pt-3">
              <MatrixDisplay label="Verify: QᵀQ = I" matrix={qtq} />
              <MatrixDisplay label="Verify: QR = A" matrix={qrCheck} />
            </div>
          )}
          <div className="text-xs text-[#1C1C1E]/80 dark:text-[#F4F4F5]">
            Note: <M>{String.raw`A = QR`}</M> turns least-squares problems into simple back-substitution <M>{String.raw`R\mathbf{x} = Q^T\mathbf{b}`}</M>.
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
