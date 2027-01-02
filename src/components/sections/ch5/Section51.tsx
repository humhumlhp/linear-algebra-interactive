"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH5, EX51_PRESETS } from "@/data/chapter5";
import {
  cFmt,
  charPolyCoeffs,
  dot,
  eigen2x2,
  evalPoly,
  fmt,
  fmtVec,
  matVec,
  norm,
  scale,
  type Vec2,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar } from "@/components/ui/Controls";
import { MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection51() {
  const [lab, setLab] = useState<"geo2d" | "charpoly">("geo2d");
  const [A, setA] = useState<number[][]>(EX51_PRESETS.ex2.A.map((r) => [...r]));
  const [xAngle, setXAngle] = useState(0.65);

  const palette = usePalette();
  const eig = eigen2x2(A);
  const poly = charPolyCoeffs(A);

  const x: Vec2 = [Math.cos(xAngle), Math.sin(xAngle)];
  const rawAx = matVec(A, x);
  const Ax: Vec2 = [rawAx[0], rawAx[1]];
  const axNorm = norm(Ax);

  // Measure collinearity between x and Ax via |x Ã— Ax| / (||x|| ||Ax||)
  const cross2d = Math.abs(x[0] * Ax[1] - x[1] * Ax[0]);
  const sinAngle = axNorm > 1e-6 ? cross2d / axNorm : 0;
  const isEigenAligned = axNorm < 1e-6 || sinAngle < 0.045;
  const rayleigh = dot(x, Ax); // since ||x|| = 1, x Â· Ax = Î» when aligned

  const isTriangular = Math.abs(A[0][1]) < 1e-9 || Math.abs(A[1][0]) < 1e-9;

  // Dragging vector tip snaps to unit circle, and softly snaps onto any real eigenspace within 5Â°
  const handleDrag = (_id: string, pos: Vec2) => {
    const len = norm(pos);
    if (len < 0.1) return;
    let angle = Math.atan2(pos[1], pos[0]);
    for (const pair of eig.realPairs) {
      for (const b of pair.basis) {
        const ba = Math.atan2(b[1], b[0]);
        for (const target of [ba, ba + Math.PI]) {
          let diff = angle - target;
          while (diff > Math.PI) diff -= 2 * Math.PI;
          while (diff < -Math.PI) diff += 2 * Math.PI;
          if (Math.abs(diff) < 0.085) {
            angle = target;
          }
        }
      }
    }
    setXAngle(angle);
  };

  const leftPane = (
    <div>
      <section id="t51-def">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Definition of Eigenvalues &amp; Eigenvectors</h3>
        <Callout kind="definition" title="Eigenvalue and Eigenvector">
          <Md>{`
If $A$ is an $n \\times n$ matrix, a **nonzero** vector $\\mathbf{x} \\in \\mathbb{R}^n$ is an **eigenvector** of $A$ if $A\\mathbf{x}$ is a scalar multiple of $\\mathbf{x}$:
$$A\\mathbf{x} = \\lambda\\mathbf{x}$$
The scalar $\\lambda$ is an **eigenvalue** of $A$, and $\\mathbf{x}$ is an eigenvector corresponding to $\\lambda$. Geometrically, $A$ stretches, compresses, or reverses $\\mathbf{x}$ along the same line through the origin without rotating it off that line.
          `}</Md>
        </Callout>
      </section>

      <section id="t51-char" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Characteristic Equation</h3>
        <Callout kind="theorem" tag="Theorem 5.1.1" title="Finding Eigenvalues">
          <Md>{`
A scalar $\\lambda$ is an eigenvalue of $A$ if and only if it satisfies the **characteristic equation**:
$$\\det(\\lambda I - A) = 0$$
The polynomial $p(\\lambda) = \\det(\\lambda I - A)$ is the **characteristic polynomial** of $A$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 2"
          title="Eigenvalues of a 2 Ã— 2 Matrix"
          action={{
            label: "Load Example 2",
            onClick: () => {
              setA(EX51_PRESETS.ex2.A.map((r) => [...r]));
              setXAngle(Math.atan2(2, 1));
            },
          }}
        >
          <Md>{`
For $A = \\begin{bmatrix}3 & 0\\\\ 8 & -1\\end{bmatrix}$, $\\det(\\lambda I - A) = (\\lambda - 3)(\\lambda + 1) = 0$, giving eigenvalues $\\lambda = 3$ (eigenvector $(1, 2)$) and $\\lambda = -1$ (eigenvector $(0, 1)$).
          `}</Md>
        </Callout>
      </section>

      <section id="t51-tri" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Triangular Shortcut &amp; Eigenspaces</h3>
        <Callout
          kind="theorem"
          tag="Theorem 5.1.2"
          title="Eigenvalues of Triangular Matrices"
          action={{
            label: "Load Triangular Preset",
            onClick: () => {
              setA(EX51_PRESETS.upperTri.A.map((r) => [...r]));
              setLab("charpoly");
            },
          }}
        >
          If <M>A</M> is an <M>{String.raw`n \times n`}</M> upper triangular, lower triangular, or diagonal matrix, then its eigenvalues are immediately the entries on its **main diagonal**.
        </Callout>
        <Callout kind="theorem" tag="Theorems 5.1.3 & 5.1.4" title="Eigenspaces & Invertibility">
          <Md>{`
- For each eigenvalue $\\lambda$, the **eigenspace** $E_\\lambda = \\operatorname{null}(\\lambda I - A)$ is a subspace of $\\mathbb{R}^n$.
- $A$ is **invertible** if and only if $\\lambda = 0$ is **not** an eigenvalue of $A$.
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t51-check" items={CONCEPT_CHECKS_CH5["5.1"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PillTabs
          value={lab}
          onChange={setLab}
          options={[
            { id: "geo2d", label: "2D Eigenvector Explorer", badge: "Canvas" },
            { id: "charpoly", label: "Characteristic Polynomial", badge: "det(Î»Iâˆ’A)" },
          ]}
        />
        {isEigenAligned && lab === "geo2d" && (
          <span className="rounded-md bg-emerald-600 px-3 py-1 font-mono text-[11px] font-bold text-white shadow-xs">
            Aligned! Ax = {fmt(rayleigh, 2)}x
          </span>
        )}
      </div>

      <PresetBar
        presets={Object.entries(EX51_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
        onSelect={(id) => {
          const p = EX51_PRESETS[id as keyof typeof EX51_PRESETS];
          setA(p.A.map((r) => [...r]));
        }}
      />

      {lab === "geo2d" ? (
        <Canvas2D
          range={5.5}
          handles={[{ id: "x", pos: x, color: isEigenAligned ? palette.good : palette.u, label: "x" }]}
          onDrag={handleDrag}
          draw={(api) => {
            api.drawGrid();
            // Unit circle
            const [cx, cy] = api.toPx([0, 0]);
            api.ctx.save();
            api.ctx.beginPath();
            api.ctx.arc(cx, cy, api.scale, 0, Math.PI * 2);
            api.ctx.strokeStyle = api.palette.muted;
            api.ctx.setLineDash([4, 4]);
            api.ctx.lineWidth = 1.4;
            api.ctx.stroke();
            api.ctx.restore();

            // Invariant eigenspace lines
            eig.realPairs.forEach((pair, idx) => {
              const col = idx === 0 ? api.palette.good : api.palette.w;
              for (const b of pair.basis) {
                api.drawInfiniteLine([0, 0], [b[0], b[1]], col, { dashed: true, width: 1.6 });
                const bNorm = norm(b);
                if (bNorm > 1e-6) {
                  const pt = scale(4.2 / bNorm, [b[0], b[1]]) as Vec2;
                  api.drawLabel(pt, `E(Î»=${fmt(pair.lambda, 1)})`, col, [6, -6]);
                }
              }
            });

            // Draw Ax (clamped visually if very long so arrow stays inside canvas)
            const displayAx: Vec2 = axNorm > 5.2 ? (scale(5.2 / axNorm, Ax) as Vec2) : Ax;
            api.drawArrow([0, 0], displayAx, isEigenAligned ? api.palette.good : api.palette.v, {
              width: 3,
              label: axNorm > 5.2 ? `Ax (scaled)` : "Ax",
            });
            api.drawArrow([0, 0], x, isEigenAligned ? api.palette.good : api.palette.u, {
              width: 2.8,
              label: "x (unit)",
            });
          }}
        />
      ) : (
        <Canvas2D
          range={6}
          draw={(api) => {
            api.drawGrid();
            api.drawLabel([5.0, 0], "Î»", api.palette.axis, [-4, 14]);
            api.drawLabel([0, 5.2], "p(Î»)", api.palette.axis, [10, 4]);

            // Plot p(Î») = Î»^2 - tr(A)Î» + det(A)
            api.ctx.save();
            api.ctx.strokeStyle = api.palette.u;
            api.ctx.lineWidth = 2.6;
            api.ctx.beginPath();
            let started = false;
            for (let lam = -6; lam <= 6; lam += 0.06) {
              const y = evalPoly(poly, lam) * 0.45;
              if (Math.abs(y) > 7) {
                started = false;
                continue;
              }
              const [px, py] = api.toPx([lam, y]);
              if (!started) {
                api.ctx.moveTo(px, py);
                started = true;
              } else {
                api.ctx.lineTo(px, py);
              }
            }
            api.ctx.stroke();
            api.ctx.restore();

            // Highlight real roots on Î»-axis
            eig.realPairs.forEach((pair, i) => {
              api.drawPoint([pair.lambda, 0], i === 0 ? api.palette.good : api.palette.v, {
                radius: 6.5,
                ring: true,
                label: `Î»=${fmt(pair.lambda, 2)}`,
              });
            });
          }}
        />
      )}

      <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <MatrixGridInput label="Matrix A (2Ã—2)" matrix={A} onChange={setA} min={-9} max={9} />
          <div className="flex-1 space-y-2">
            <D>{String.raw`p(\lambda) = \lambda^2 ${poly[1] >= 0 ? "+" : ""}${fmt(poly[1], 2)}\lambda ${poly[2] >= 0 ? "+" : ""}${fmt(poly[2], 2)} = 0`}</D>
            {isTriangular && (
              <div className="rounded-lg bg-emerald-500/10 px-2.5 py-1 font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Triangular Matrix (Thm 5.1.2): eigenvalues = diagonal entries ({fmt(A[0][0])}, {fmt(A[1][1])})!
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <MetricCard label="Eigenvalues Î»â‚, Î»â‚‚" accent={palette.u}>
            {cFmt(eig.eigenvalues[0], 2)}, {cFmt(eig.eigenvalues[1], 2)}
          </MetricCard>
          <MetricCard label="Test x â†’ Ax" accent={isEigenAligned ? palette.good : palette.v}>
            {fmtVec(x, 2)} â†’ {fmtVec(Ax, 2)}
          </MetricCard>
          <MetricCard label="Scaling Î» â‰ˆ xÂ·Ax" accent={isEigenAligned ? palette.good : palette.muted}>
            {fmt(rayleigh, 2)} {isEigenAligned ? "(eigenvector âœ“)" : "(not aligned)"}
          </MetricCard>
        </div>

        {eig.realPairs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-sans text-[11px] font-semibold text-slate-500">Snap x to eigenspace:</span>
            {eig.realPairs.map((pair, idx) =>
              pair.basis.map((b, j) => (
                <button
                  key={`${idx}-${j}`}
                  type="button"
                  onClick={() => setXAngle(Math.atan2(b[1], b[0]))}
                  className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  Î» = {fmt(pair.lambda, 1)}: {fmtVec(b, 2)}
                </button>
              )),
            )}
          </div>
        )}
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
