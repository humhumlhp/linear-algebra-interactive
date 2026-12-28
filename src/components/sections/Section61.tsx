"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH6 } from "@/data/chapter6";
import { fmt, weightedDot, weightedNorm, type Vec2 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PresetBar, Slider, VecInput } from "@/components/ui/Controls";

export function useSection61() {
  const [w1, setW1] = useState(1 / 9);
  const [w2, setW2] = useState(1 / 4);
  const [u, setU] = useState<Vec2>([3, 0]);
  const [v, setV] = useState<Vec2>([0, 2]);

  const palette = usePalette();
  const weights: Vec2 = [w1, w2];
  const ip = weightedDot(u, v, weights);
  const nu = weightedNorm(u, weights);
  const nv = weightedNorm(v, weights);
  const rx = 1 / Math.sqrt(Math.max(w1, 0.01));
  const ry = 1 / Math.sqrt(Math.max(w2, 0.01));

  const leftPane = (
    <div>
      <section id="t61-axioms">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Inner Product Axioms</h3>
        <Callout kind="definition" title="Real Inner Product Space">
          <Md>{`
An **inner product** on a real vector space $V$ is a function associating a real number $\\langle\\mathbf{u}, \\mathbf{v}\\rangle$ with each pair $\\mathbf{u}, \\mathbf{v} \\in V$ satisfying:
1. **Symmetry:** $\\langle\\mathbf{u}, \\mathbf{v}\\rangle = \\langle\\mathbf{v}, \\mathbf{u}\\rangle$
2. **Additivity:** $\\langle\\mathbf{u}+\\mathbf{v}, \\mathbf{w}\\rangle = \\langle\\mathbf{u}, \\mathbf{w}\\rangle + \\langle\\mathbf{v}, \\mathbf{w}\\rangle$
3. **Homogeneity:** $\\langle k\\mathbf{u}, \\mathbf{v}\\rangle = k\\langle\\mathbf{u}, \\mathbf{v}\\rangle$
4. **Positivity:** $\\langle\\mathbf{v}, \\mathbf{v}\\rangle \\ge 0$, and $\\langle\\mathbf{v}, \\mathbf{v}\\rangle = 0 \\iff \\mathbf{v} = \\mathbf{0}$.

The **norm** and **distance** induced by an inner product are $\\|\\mathbf{v}\\| = \\sqrt{\\langle\\mathbf{v}, \\mathbf{v}\\rangle}$ and $d(\\mathbf{u}, \\mathbf{v}) = \\|\\mathbf{u} - \\mathbf{v}\\|$.
          `}</Md>
        </Callout>
      </section>

      <section id="t61-weighted" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Weighted Inner Products &amp; Unusual Unit Circles</h3>
        <Md>{`
For any positive weights $w_1, \\dots, w_n > 0$, the **weighted Euclidean inner product** on $\\mathbb{R}^n$ is:
$$\\langle\\mathbf{u}, \\mathbf{v}\\rangle = w_1u_1v_1 + w_2u_2v_2 + \\cdots + w_nu_nv_n$$
        `}</Md>
        <Callout
          kind="example"
          tag="Examples 1 & 3"
          title="Weighted Inner Products & Unit Ellipse"
          action={{
            label: "Load Ex. 3(b) Ellipse",
            onClick: () => {
              setW1(1 / 9);
              setW2(1 / 4);
              setU([3, 0]);
              setV([0, 2]);
            },
          }}
        >
          <Md>{`
- **Ex. 1:** $\\langle\\mathbf{u}, \\mathbf{v}\\rangle = 3u_1v_1 + 2u_2v_2$ satisfies all four axioms.
- **Ex. 3(b):** Under $\\langle\\mathbf{u}, \\mathbf{v}\\rangle = \\frac{1}{9}u_1v_1 + \\frac{1}{4}u_2v_2$, the **unit circle** $\\|\\mathbf{u}\\| = 1$ is the ellipse $\\frac{x^2}{9} + \\frac{y^2}{4} = 1$ with semi-axes $3$ and $2$!
          `}</Md>
        </Callout>
      </section>

      <section id="t61-spaces" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Matrix, Polynomial &amp; Integral Inner Products</h3>
        <Md>{`
Inner products generalize far beyond $\\mathbb{R}^n$:
- **Matrices $M_{nn}$ (Ex. 6):** $\\langle U, V\\rangle = \\operatorname{tr}(U^T V) = \\sum_{i,j} u_{ij}v_{ij}$ (Frobenius inner product).
- **Polynomials $P_n$ (Ex. 7 & 8):** coefficient dot product $\\sum a_ib_i$, or evaluation inner product $\\sum p(x_i)q(x_i)$ at $n+1$ distinct points.
- **Continuous functions $C[a, b]$ (Ex. 10):** $\\langle f, g\\rangle = \\int_a^b f(x)g(x)\\,dx$.
        `}</Md>
      </section>

      <ConceptCheckList id="t61-check" items={CONCEPT_CHECKS_CH6["6.1"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PresetBar
        presets={[
          { id: "ex3b", label: "Ex. 3(b): w = (1/9, 1/4)" },
          { id: "ex3a", label: "Ex. 3(a): Euclidean (1, 1)" },
          { id: "ex1", label: "Ex. 1: w = (3, 2)" },
        ]}
        onSelect={(id) => {
          if (id === "ex3b") {
            setW1(1 / 9);
            setW2(1 / 4);
            setU([3, 0]);
            setV([0, 2]);
          } else if (id === "ex3a") {
            setW1(1);
            setW2(1);
            setU([1, 0]);
            setV([0, 1]);
          } else {
            setW1(3);
            setW2(2);
            setU([1, 1]);
            setV([1, -1]);
          }
        }}
      />

      <Canvas2D
        range={4.5}
        snap
        handles={[
          { id: "u", pos: u, color: palette.u, label: "u" },
          { id: "v", pos: v, color: palette.v, label: "v" },
        ]}
        onDrag={(id, pos) => {
          if (id === "u") setU(pos);
          if (id === "v") setV(pos);
        }}
        draw={(api) => {
          api.drawGrid();
          // Draw unit circle w1*x^2 + w2*y^2 = 1
          const [cx, cy] = api.toPx([0, 0]);
          api.ctx.save();
          api.ctx.beginPath();
          api.ctx.ellipse(cx, cy, rx * api.scale, ry * api.scale, 0, 0, Math.PI * 2);
          api.ctx.fillStyle = "rgba(255, 77, 46, 0.08)";
          api.ctx.fill();
          api.ctx.strokeStyle = "#2563EB";
          api.ctx.lineWidth = 2.5;
          api.ctx.stroke();
          api.ctx.restore();

          api.drawLabel([rx, 0], `‖u‖_w = 1`, "#2563EB", [8, -14]);
          api.drawArrow([0, 0], u, api.palette.u, { width: 2.8, label: "u" });
          api.drawArrow([0, 0], v, api.palette.v, { width: 2.8, label: "v" });
        }}
      />

      <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Slider label="Weight w₁ > 0" value={w1} min={0.08} max={4} step={0.02} onChange={setW1} color={palette.u} />
          <Slider label="Weight w₂ > 0" value={w2} min={0.08} max={4} step={0.02} onChange={setW2} color={palette.v} />
        </div>
        <div className="flex flex-wrap gap-2">
          <VecInput label="u =" value={u} onChange={setU} color={palette.u} step={0.5} min={-4} max={4} />
          <VecInput label="v =" value={v} onChange={setV} color={palette.v} step={0.5} min={-4} max={4} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <MetricCard label="⟨u, v⟩_w" accent={palette.r}>
            {fmt(ip, 3)}
          </MetricCard>
          <MetricCard label="‖u‖_w" accent={palette.u}>
            {fmt(nu, 3)}
          </MetricCard>
          <MetricCard label="‖v‖_w" accent={palette.v}>
            {fmt(nv, 3)}
          </MetricCard>
        </div>
        <D>{String.raw`\text{Unit circle: } ${fmt(w1, 2)}x^2 + ${fmt(w2, 2)}y^2 = 1 \quad (\text{semi-axes } a=${fmt(rx, 2)},\ b=${fmt(ry, 2)})`}</D>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
