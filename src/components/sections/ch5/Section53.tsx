"use client";

import { useEffect, useState } from "react";
import { CONCEPT_CHECKS_CH5, EX53_COMPLEX_PRESETS } from "@/data/chapter5";
import {
  C,
  cAbs,
  cArg,
  cDot,
  cFmt,
  cNorm,
  eigen2x2,
  fmt,
  matVec,
  radToDeg,
  type Vec2,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider } from "@/components/ui/Controls";
import { MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection53() {
  const [lab, setLab] = useState<"complex" | "spiral">("complex");
  const [A, setA] = useState<number[][]>(EX53_COMPLEX_PRESETS.ex3.A.map((r) => [...r]));

  // Rotation-scaling matrix C = [[a, -b], [b, a]]
  const [aVal, setAVal] = useState(0.75);
  const [bVal, setBVal] = useState(0.5);
  const [x0, setX0] = useState<Vec2>([2.5, 0.5]);
  const [steps, setSteps] = useState(10);
  const [playing, setPlaying] = useState(false);

  const palette = usePalette();
  const eig = eigen2x2(A);

  // Complex IP Example 2 witness
  const ex2U = [C(1, 1), C(0, 1), C(3, -1)];
  const ex2V = [C(1, 1), C(2, 0), C(0, 4)];
  const ex2UV = cDot(ex2U, ex2V);

  // Spiral trajectory C^k x0
  const Cmat = [
    [aVal, -bVal],
    [bVal, aVal],
  ];
  const modLam = Math.hypot(aVal, bVal);
  const phiDeg = radToDeg(Math.atan2(bVal, aVal));

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSteps((s) => (s >= 16 ? 1 : s + 1));
    }, 320);
    return () => window.clearInterval(id);
  }, [playing]);

  const spiralPts: Vec2[] = [x0];
  let cur: Vec2 = x0;
  for (let i = 0; i < steps; i++) {
    const next = matVec(Cmat, cur);
    cur = [next[0], next[1]];
    if (Math.hypot(cur[0], cur[1]) > 40) break;
    spiralPts.push(cur);
  }

  const regime =
    Math.abs(modLam - 1) < 0.03
      ? "Pure Rotation on Circle (|Î»| = 1)"
      : modLam > 1
        ? "Outward Spiral (|Î»| > 1)"
        : "Inward Spiral toward 0 (|Î»| < 1)";

  const leftPane = (
    <div>
      <section id="t53-cn">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          <M>{String.raw`\mathbb{C}^n`}</M> &amp; Complex Euclidean Inner Product
        </h3>
        <Md>{`
In complex Euclidean space $\\mathbb{C}^n$, the **complex inner product** conjugates the second vector so that $\\|\\mathbf{u}\\|^2 = \\mathbf{u}\\cdot\\mathbf{u} \\ge 0$ is always real and nonnegative:
$$\\mathbf{u}\\cdot\\mathbf{v} = u_1\\overline{v}_1 + u_2\\overline{v}_2 + \\cdots + u_n\\overline{v}_n, \\qquad \\mathbf{u}\\cdot\\mathbf{v} = \\overline{\\mathbf{v}\\cdot\\mathbf{u}}$$
For Example 2, $\\mathbf{u}=(1+i, i, 3-i)$ and $\\mathbf{v}=(1+i, 2, 4i)$ give $\\mathbf{u}\\cdot\\mathbf{v} = ${cFmt(ex2UV, 0)}$ and $\\|\\mathbf{u}\\| = \\sqrt{13} \\approx ${fmt(cNorm(ex2U), 2)}$.
        `}</Md>
      </section>

      <section id="t53-conj" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Complex Conjugate Eigenpairs</h3>
        <Callout kind="theorem" tag="Theorem 5.3.4" title="Eigenvalues of Real Matrices Occur in Conjugate Pairs">
          <Md>{`
If $A$ is a real $n \\times n$ matrix and $\\lambda = a + bi$ is a complex eigenvalue with eigenvector $\\mathbf{x} \\in \\mathbb{C}^n$, then $\\overline{\\lambda} = a - bi$ is also an eigenvalue with eigenvector $\\overline{\\mathbf{x}}$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 3"
          title="Complex Eigenvalues Î» = Â±i"
          action={{
            label: "Load Example 3",
            onClick: () => {
              setLab("complex");
              setA(EX53_COMPLEX_PRESETS.ex3.A.map((r) => [...r]));
            },
          }}
        >
          For <M>{String.raw`A = \begin{bmatrix}-2&-1\\5&2\end{bmatrix}`}</M>,{" "}
          <M>{String.raw`\det(\lambda I - A) = \lambda^2 + 1 = 0`}</M>, so <M>{String.raw`\lambda = \pm i`}</M> with conjugate eigenvectors.
        </Callout>
      </section>

      <section id="t53-spiral" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Rotation-Scaling Factorization</h3>
        <Callout
          kind="theorem"
          tag="Theorems 5.3.7 & 5.3.8"
          title="Geometric Action of Complex Eigenvalues"
          action={{
            label: "Open Spiral Visualizer",
            onClick: () => setLab("spiral"),
          }}
        >
          <Md>{`
The matrix $C = \\begin{bmatrix}a & -b\\\\ b & a\\end{bmatrix}$ has eigenvalues $\\lambda = a \\pm bi$ and factors as a **scaling** by $|\\lambda| = \\sqrt{a^2+b^2}$ composed with a **rotation** by $\\phi = \\arg(a+bi)$:
$$\\begin{bmatrix}a & -b\\\\ b & a\\end{bmatrix} = \\begin{bmatrix}|\\lambda| & 0\\\\ 0 & |\\lambda|\\end{bmatrix}\\begin{bmatrix}\\cos\\phi & -\\sin\\phi\\\\ \\sin\\phi & \\cos\\phi\\end{bmatrix}$$
Every real $2\\times 2$ matrix with complex eigenvalues is similar to such a matrix $C$ ($A = PCP^{-1}$).
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t53-check" items={CONCEPT_CHECKS_CH5["5.3"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "complex", label: "Complex Plane Inspector", badge: "Thm 5.3.4" },
          { id: "spiral", label: "Rotation-Scaling Spiral", badge: "Thm 5.3.7" },
        ]}
      />

      {lab === "complex" ? (
        <>
          <PresetBar
            presets={Object.entries(EX53_COMPLEX_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
            onSelect={(id) => {
              const p = EX53_COMPLEX_PRESETS[id as keyof typeof EX53_COMPLEX_PRESETS];
              setA(p.A.map((r) => [...r]));
            }}
          />

          <Canvas2D
            range={3.5}
            draw={(api) => {
              api.drawGrid();
              api.drawLabel([2.8, 0], "Re(Î»)", api.palette.axis, [0, 14]);
              api.drawLabel([0, 3.0], "Im(Î»)", api.palette.axis, [8, 0]);

              // Unit circle in complex plane
              const [cx, cy] = api.toPx([0, 0]);
              api.ctx.save();
              api.ctx.beginPath();
              api.ctx.arc(cx, cy, api.scale, 0, Math.PI * 2);
              api.ctx.strokeStyle = api.palette.muted;
              api.ctx.setLineDash([4, 4]);
              api.ctx.lineWidth = 1.3;
              api.ctx.stroke();
              api.ctx.restore();

              const [l1, l2] = eig.eigenvalues;
              const r = cAbs(l1);
              if (eig.isComplex && r > 0.05) {
                api.ctx.save();
                api.ctx.beginPath();
                api.ctx.arc(cx, cy, r * api.scale, 0, Math.PI * 2);
                api.ctx.strokeStyle = api.palette.r;
                api.ctx.lineWidth = 1.6;
                api.ctx.stroke();
                api.ctx.restore();
                api.drawSegment([l1.re, l1.im], [l2.re, l2.im], api.palette.r, { dashed: true, width: 1.5 });
              }
              api.drawArrow([0, 0], [l1.re, l1.im], api.palette.u, { width: 2.5, label: `Î»â‚ = ${cFmt(l1, 2)}` });
              api.drawArrow([0, 0], [l2.re, l2.im], api.palette.v, { width: 2.5, label: `Î»â‚‚ = ${cFmt(l2, 2)}` });
            }}
          />

          <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-4">
              <MatrixGridInput label="Real 2Ã—2 Matrix A" matrix={A} onChange={setA} step={0.5} min={-6} max={6} />
              <div className="flex-1 space-y-2">
                <MetricCard label="Eigenvalues (Conjugate Pair)" accent={eig.isComplex ? palette.r : palette.u}>
                  Î»â‚ = {cFmt(eig.eigenvalues[0], 2)} Â· Î»â‚‚ = {cFmt(eig.eigenvalues[1], 2)}
                </MetricCard>
                <MetricCard label="Modulus |Î»| & Angle Ï†">
                  |Î»| = {fmt(cAbs(eig.eigenvalues[0]), 3)} Â· Ï† = {fmt(radToDeg(cArg(eig.eigenvalues[0])), 1)}Â°
                </MetricCard>
              </div>
            </div>

            {eig.isComplex && eig.complexPairs.length === 2 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <MetricCard label={`Eigenvector x for Î»â‚ = ${cFmt(eig.complexPairs[0].lambda, 2)}`} accent={palette.u}>
                  ({cFmt(eig.complexPairs[0].vector[0], 2)}, {cFmt(eig.complexPairs[0].vector[1], 2)})
                </MetricCard>
                <MetricCard label={`Conjugate xÌ„ for Î»â‚‚ = ${cFmt(eig.complexPairs[1].lambda, 2)}`} accent={palette.v}>
                  ({cFmt(eig.complexPairs[1].vector[0], 2)}, {cFmt(eig.complexPairs[1].vector[1], 2)})
                </MetricCard>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <PresetBar
            presets={[
              { id: "inward", label: "Inward Spiral (|Î»| < 1)" },
              { id: "circle", label: "Pure Rotation (|Î»| = 1)" },
              { id: "outward", label: "Outward Spiral (|Î»| > 1)" },
            ]}
            onSelect={(id) => {
              if (id === "inward") {
                setAVal(0.75);
                setBVal(0.5);
                setX0([3.5, 0.5]);
              } else if (id === "circle") {
                setAVal(0.866);
                setBVal(0.5);
                setX0([2.5, 0]);
              } else {
                setAVal(0.95);
                setBVal(0.55);
                setX0([0.7, 0.2]);
              }
              setSteps(12);
            }}
          />

          <Canvas2D
            range={5}
            handles={[{ id: "x0", pos: x0, color: palette.u, label: "xâ‚€" }]}
            onDrag={(_id, pos) => setX0(pos)}
            draw={(api) => {
              api.drawGrid();
              for (let i = 0; i < spiralPts.length - 1; i++) {
                api.drawSegment(spiralPts[i], spiralPts[i + 1], api.palette.r, { width: 2 });
                api.drawPoint(spiralPts[i + 1], api.palette.v, { radius: 3.5 });
              }
              api.drawArrow([0, 0], x0, api.palette.u, { width: 2.8, label: "xâ‚€" });
              if (spiralPts.length > 1) {
                const last = spiralPts[spiralPts.length - 1];
                api.drawArrow([0, 0], last, api.palette.v, { width: 2.4, label: `C^${spiralPts.length - 1}xâ‚€` });
              }
            }}
          />

          <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Slider label="a (real part)" value={aVal} min={-1.3} max={1.3} step={0.05} onChange={setAVal} color={palette.u} />
              <Slider label="b (imag part)" value={bVal} min={-1.3} max={1.3} step={0.05} onChange={setBVal} color={palette.v} />
              <Slider label="Steps k" value={steps} min={1} max={16} step={1} onChange={setSteps} display={`k = ${steps}`} color={palette.r} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="rounded-xl bg-[#1A1A1A] px-3.5 py-1.5 font-sans text-xs font-semibold text-white transition hover:bg-[#2563EB]"
              >
                {playing ? "Pause Animation" : "Animate Cáµxâ‚€"}
              </button>
              <MetricCard label="Behavior" accent={modLam > 1.03 ? palette.bad : modLam < 0.97 ? palette.good : palette.u}>
                {regime}
              </MetricCard>
            </div>
            <D>{String.raw`C = \begin{bmatrix}${fmt(aVal, 2)} & ${fmt(-bVal, 2)}\\ ${fmt(bVal, 2)} & ${fmt(aVal, 2)}\end{bmatrix},\quad |\lambda| = ${fmt(modLam, 3)},\quad \phi = ${fmt(phiDeg, 1)}^\circ`}</D>
          </div>
        </>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
