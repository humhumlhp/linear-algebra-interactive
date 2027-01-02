"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH5, EX54_EX1_DIAGONAL, EX54_ODE_PRESETS } from "@/data/chapter5";
import {
  diagonalize,
  fmt,
  fmtVec,
  matVec,
  norm,
  scale,
  solveOdeDiagonalizable,
  type Vec2,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection54() {
  const [lab, setLab] = useState<"phase" | "ex1">("phase");
  const [A, setA] = useState<number[][]>(EX54_ODE_PRESETS.ex2.A.map((r) => [...r]));
  const [y0, setY0] = useState<Vec2>([EX54_ODE_PRESETS.ex2.y0[0], EX54_ODE_PRESETS.ex2.y0[1]]);
  const [tProbe, setTProbe] = useState(0.25);

  // Example 1 (3D Diagonal System) state
  const [diagY0, setDiagY0] = useState<[number, number, number]>([...EX54_EX1_DIAGONAL.y0]);
  const [tDiag, setTDiag] = useState(0.4);

  const palette = usePalette();
  const diag = diagonalize(A);
  const ode = solveOdeDiagonalizable(A, y0);
  const yAtT = ode.evalAt(tProbe);

  // Build SVG time-series paths for y1(t), y2(t) on t âˆˆ [-0.6, 0.8]
  const tMin = -0.6;
  const tMax = 0.8;
  const samples = 50;
  const series = Array.from({ length: samples + 1 }, (_, i) => {
    const t = tMin + ((tMax - tMin) * i) / samples;
    const val = ode.evalAt(t);
    return { t, y1: val[0], y2: val[1] };
  });
  const maxY = Math.max(
    6,
    ...series.map((s) => Math.min(25, Math.max(Math.abs(s.y1), Math.abs(s.y2)))),
  );
  const toSvgX = (t: number) => 28 + ((t - tMin) / (tMax - tMin)) * 284;
  const toSvgY = (val: number) => 55 - (Math.max(-maxY, Math.min(maxY, val)) / maxY) * 44;
  const path1 = series.map((s, i) => `${i === 0 ? "M" : "L"} ${toSvgX(s.t).toFixed(1)} ${toSvgY(s.y1).toFixed(1)}`).join(" ");
  const path2 = series.map((s, i) => `${i === 0 ? "M" : "L"} ${toSvgX(s.t).toFixed(1)} ${toSvgY(s.y2).toFixed(1)}`).join(" ");

  const leftPane = (
    <div>
      <section id="t54-diag">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Diagonal Systems of Differential Equations</h3>
        <Md>{`
A first-order homogeneous linear system $\\mathbf{y}' = A\\mathbf{y}$ is trivial to solve when $A = D$ is diagonal, because the equations are **decoupled**:
$$u_i'(t) = \\lambda_i u_i(t) \\implies u_i(t) = c_i e^{\\lambda_i t}$$
        `}</Md>
        <Callout
          kind="example"
          tag="Example 1"
          title="3 Ã— 3 Diagonal System"
          action={{
            label: "Open Example 1",
            onClick: () => setLab("ex1"),
          }}
        >
          The system <M>{String.raw`y_1' = 3y_1,\; y_2' = -2y_2,\; y_3' = 5y_3`}</M> with initial condition{" "}
          <M>(1, 4, -2)</M> has immediate exact solution{" "}
          <M>{String.raw`y_1 = e^{3t},\; y_2 = 4e^{-2t},\; y_3 = -2e^{5t}`}</M>.
        </Callout>
      </section>

      <section id="t54-coupled" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">4-Step Decoupling Procedure</h3>
        <Callout kind="theorem" tag="Diagonalization Method" title="Solving Coupled Systems y' = Ay">
          <Md>{`
When $A$ is diagonalizable ($P^{-1}AP = D$):
1. Find eigenvalues $\\lambda_i$ and eigenvector matrix $P$ so $P^{-1}AP = D$.
2. Substitute $\\mathbf{y} = P\\mathbf{u}$ to decouple into $\\mathbf{u}' = D\\mathbf{u}$.
3. Solve $u_i(t) = c_i e^{\\lambda_i t}$ with $\\mathbf{c} = P^{-1}\\mathbf{y}(0)$.
4. Transform back: $\\mathbf{y}(t) = P\\mathbf{u}(t) = c_1 e^{\\lambda_1 t}\\mathbf{p}_1 + \\cdots + c_n e^{\\lambda_n t}\\mathbf{p}_n$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 2"
          title="Coupled 2 Ã— 2 System"
          action={{
            label: "Load Example 2",
            onClick: () => {
              setLab("phase");
              setA(EX54_ODE_PRESETS.ex2.A.map((r) => [...r]));
              setY0([1, 6]);
              setTProbe(0.25);
            },
          }}
        >
          <Md>{`
For $y_1' = y_1 + y_2,\\; y_2' = 4y_1 - 2y_2$ with $\\mathbf{y}(0) = (1, 6)$: the eigenvalues are $\\lambda = 2, -3$, yielding:
$$y_1(t) = 2e^{2t} - e^{-3t}, \\qquad y_2(t) = 2e^{2t} + 4e^{-3t}$$
          `}</Md>
        </Callout>
      </section>

      <section id="t54-phase" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Phase Portraits &amp; Stability</h3>
        <Md>{`
The signs of the eigenvalues govern qualitative stability near the origin:
- All $\\lambda_i < 0$: trajectories decay into the origin (**stable sink**).
- Opposite signs ($\\lambda_1 > 0 > \\lambda_2$, as in Example 2): trajectories approach along the negative eigenspace and escape along the positive eigenspace (**saddle point**).
- All $\\lambda_i > 0$: trajectories radiate outward (**unstable source**).
        `}</Md>
      </section>

      <ConceptCheckList id="t54-check" items={CONCEPT_CHECKS_CH5["5.4"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "phase", label: "Phase Portrait & Curves", badge: "Ex. 2" },
          { id: "ex1", label: "Diagonal System (3Ã—3)", badge: "Ex. 1" },
        ]}
      />

      {lab === "phase" ? (
        <>
          <PresetBar
            presets={Object.entries(EX54_ODE_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
            onSelect={(id) => {
              const p = EX54_ODE_PRESETS[id as keyof typeof EX54_ODE_PRESETS];
              setA(p.A.map((r) => [...r]));
              setY0([p.y0[0], p.y0[1]]);
              setTProbe(0.25);
            }}
          />

          <Canvas2D
            range={7.5}
            handles={[{ id: "y0", pos: y0, color: palette.v, label: "y(0)" }]}
            onDrag={(_id, pos) => setY0(pos)}
            draw={(api) => {
              api.drawGrid();
              // Draw 2D vector field arrows y' = Ay
              for (let gx = -6; gx <= 6; gx += 1.5) {
                for (let gy = -6; gy <= 6; gy += 1.5) {
                  if (Math.abs(gx) < 0.2 && Math.abs(gy) < 0.2) continue;
                  const dir = matVec(A, [gx, gy]);
                  const len = norm(dir);
                  if (len < 1e-5) continue;
                  const u = scale(0.55 / len, dir);
                  api.drawArrow([gx, gy], [gx + u[0], gy + u[1]], api.palette.gridMajor, { width: 1.2 });
                }
              }

              // Draw eigenvector axes
              if (diag.diagonalizable && diag.groups.length > 0) {
                diag.groups.forEach((g, idx) => {
                  const col = g.lambda >= 0 ? api.palette.bad : api.palette.good;
                  for (const b of g.basis) {
                    api.drawInfiniteLine([0, 0], [b[0], b[1]], col, { dashed: true, width: 1.6 });
                    const bn = norm(b);
                    if (bn > 1e-5) {
                      const pt = scale(5.8 / bn, [b[0], b[1]]) as Vec2;
                      api.drawLabel(pt, `Î»${idx + 1}=${fmt(g.lambda, 1)}`, col, [4, -6]);
                    }
                  }
                });
              }

              // Draw trajectory passing through y(0)
              if (ode.diagonalizable) {
                api.ctx.save();
                api.ctx.strokeStyle = api.palette.u;
                api.ctx.lineWidth = 2.8;
                api.ctx.beginPath();
                let started = false;
                for (let t = -1.2; t <= 1.2; t += 0.025) {
                  const p = ode.evalAt(t);
                  if (Math.abs(p[0]) > 10 || Math.abs(p[1]) > 10) {
                    started = false;
                    continue;
                  }
                  const [px, py] = api.toPx([p[0], p[1]]);
                  if (!started) {
                    api.ctx.moveTo(px, py);
                    started = true;
                  } else {
                    api.ctx.lineTo(px, py);
                  }
                }
                api.ctx.stroke();
                api.ctx.restore();

                if (Math.abs(yAtT[0]) <= 8 && Math.abs(yAtT[1]) <= 8) {
                  api.drawPoint([yAtT[0], yAtT[1]], api.palette.r, {
                    radius: 6,
                    ring: true,
                    label: `y(${fmt(tProbe, 2)})`,
                  });
                }
              }
              api.drawPoint(y0, api.palette.v, { radius: 6, label: `y(0)=${fmtVec(y0, 1)}` });
            }}
          />

          <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-4">
              <MatrixGridInput label="Matrix A" matrix={A} onChange={setA} step={0.5} min={-6} max={6} />
              <div className="flex-1 space-y-2">
                <VecInput label="y(0) =" value={y0} onChange={setY0} color={palette.v} step={0.5} min={-6} max={6} />
                <Slider label="Time t" value={tProbe} min={-0.6} max={0.8} step={0.05} onChange={setTProbe} color={palette.r} />
              </div>
            </div>

            {/* Synchronized SVG time-series plot y1(t), y2(t) */}
            {ode.diagonalizable && (
              <div className="rounded-xl border border-slate-200/70 bg-white/70 p-2.5 dark:border-white/10 dark:bg-white/5">
                <div className="mb-1 flex items-center justify-between font-sans text-[11px] font-semibold">
                  <span className="text-slate-500">Solution Curves yâ‚(t), yâ‚‚(t)</span>
                  <span className="font-mono text-xs">
                    <span style={{ color: palette.u }}>yâ‚({fmt(tProbe, 2)})={fmt(yAtT[0], 2)}</span>
                    {" Â· "}
                    <span style={{ color: palette.v }}>yâ‚‚({fmt(tProbe, 2)})={fmt(yAtT[1], 2)}</span>
                  </span>
                </div>
                <svg viewBox="0 0 330 110" className="h-24 w-full">
                  <line x1="28" y1="55" x2="312" y2="55" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="1" />
                  <line x1={toSvgX(0)} y1="8" x2={toSvgX(0)} y2="102" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1={toSvgX(tProbe)} y1="8" x2={toSvgX(tProbe)} y2="102" stroke={palette.r} strokeDasharray="4 3" strokeWidth="1.4" />
                  <path d={path1} fill="none" stroke={palette.u} strokeWidth="2.2" />
                  <path d={path2} fill="none" stroke={palette.v} strokeWidth="2.2" />
                </svg>
              </div>
            )}

            {ode.diagonalizable && ode.P && ode.D && ode.c ? (
              <div className="flex flex-wrap items-start gap-4">
                <MatrixDisplay label="P" matrix={ode.P} />
                <MatrixDisplay label="D" matrix={ode.D} />
                <MetricCard label="Decoupled c = Pâ»Â¹y(0)" accent={palette.u}>
                  {fmtVec(ode.c, 2)}
                </MetricCard>
              </div>
            ) : (
              <MetricCard label="Status" accent={palette.bad}>
                Matrix is not real-diagonalizable (complex or defective eigenvalues).
              </MetricCard>
            )}
          </div>
        </>
      ) : (
        <div className="glass-tile space-y-4 rounded-2xl p-4 sm:p-5">
          <div className="font-sans text-xs font-bold uppercase tracking-wider text-slate-500">
            Example 1 â€” Decoupled 3 Ã— 3 Diagonal System
          </div>
          <D>{String.raw`\mathbf{y}' = \begin{bmatrix}3 & 0 & 0\\ 0 & -2 & 0\\ 0 & 0 & 5\end{bmatrix}\mathbf{y} \implies \begin{cases} y_1(t) = ${fmt(diagY0[0])}e^{3t}\\ y_2(t) = ${fmt(diagY0[1])}e^{-2t}\\ y_3(t) = ${fmt(diagY0[2])}e^{5t}\end{cases}`}</D>
          <VecInput
            label="y(0) ="
            value={diagY0}
            onChange={(v) => setDiagY0([v[0], v[1], v[2]])}
            color={palette.u}
            min={-6}
            max={6}
          />
          <Slider label="Time t" value={tDiag} min={-1} max={1} step={0.05} onChange={setTDiag} color={palette.r} />
          <div className="grid grid-cols-3 gap-2">
            <MetricCard label="yâ‚(t) = câ‚eÂ³áµ—" accent={palette.u}>
              {fmt(diagY0[0] * Math.exp(3 * tDiag), 3)}
            </MetricCard>
            <MetricCard label="yâ‚‚(t) = câ‚‚eâ»Â²áµ—" accent={palette.good}>
              {fmt(diagY0[1] * Math.exp(-2 * tDiag), 3)}
            </MetricCard>
            <MetricCard label="yâ‚ƒ(t) = câ‚ƒeâµáµ—" accent={palette.v}>
              {fmt(diagY0[2] * Math.exp(5 * tDiag), 3)}
            </MetricCard>
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
