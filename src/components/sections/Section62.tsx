"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH6 } from "@/data/chapter6";
import {
  add,
  angleBetween,
  dot,
  fmt,
  radToDeg,
  weightedAngle,
  weightedDot,
  weightedNorm,
  type Vec2,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PresetBar, Slider, VecInput } from "@/components/ui/Controls";

export function useSection62() {
  const [u, setU] = useState<Vec2>([1, 1]);
  const [v, setV] = useState<Vec2>([1, -1]);
  const [w1, setW1] = useState(3);
  const [w2, setW2] = useState(2);

  const palette = usePalette();
  const weights: Vec2 = [w1, w2];

  const stdDot = dot(u, v);
  const stdTheta = radToDeg(angleBetween(u, v));
  const wDot = weightedDot(u, v, weights);
  const wTheta = radToDeg(weightedAngle(u, v, weights));
  const nuW = weightedNorm(u, weights);
  const nvW = weightedNorm(v, weights);
  const sumNormSq = weightedNorm(add(u, v), weights) ** 2;
  const orthoStd = Math.abs(stdDot) < 1e-3;
  const orthoW = Math.abs(wDot) < 1e-3;

  const leftPane = (
    <div>
      <section id="t62-cs">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Cauchy–Schwarz &amp; Angle</h3>
        <Callout kind="theorem" tag="Theorem 6.2.1" title="Cauchy–Schwarz Inequality">
          <Md>{`
In any real inner product space $V$, for all $\\mathbf{u}, \\mathbf{v} \\in V$:
$$|\\langle\\mathbf{u}, \\mathbf{v}\\rangle| \\le \\|\\mathbf{u}\\|\\,\\|\\mathbf{v}\\|$$
This guarantees $-1 \\le \\dfrac{\\langle\\mathbf{u}, \\mathbf{v}\\rangle}{\\|\\mathbf{u}\\|\\|\\mathbf{v}\\|} \\le 1$, so the **angle** $\\theta \\in [0, \\pi]$ between nonzero $\\mathbf{u}$ and $\\mathbf{v}$ is well-defined by $\\cos\\theta = \\dfrac{\\langle\\mathbf{u}, \\mathbf{v}\\rangle}{\\|\\mathbf{u}\\|\\|\\mathbf{v}\\|}$.
          `}</Md>
        </Callout>
      </section>

      <section id="t62-ortho" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Orthogonality &amp; Generalized Pythagoras</h3>
        <Callout
          kind="example"
          tag="Example 2"
          title="Orthogonality Depends on the Inner Product"
          action={{
            label: "Load Example 2",
            onClick: () => {
              setU([1, 1]);
              setV([1, -1]);
              setW1(3);
              setW2(2);
            },
          }}
        >
          <Md>{`
The vectors $\\mathbf{u} = (1, 1)$ and $\\mathbf{v} = (1, -1)$ are **orthogonal** under the standard Euclidean dot product ($\\mathbf{u}\\cdot\\mathbf{v} = 0$, $\\theta = 90^\\circ$), but **not orthogonal** under $\\langle\\mathbf{u}, \\mathbf{v}\\rangle = 3u_1v_1 + 2u_2v_2$ since $\\langle\\mathbf{u}, \\mathbf{v}\\rangle = 3(1) + 2(-1) = 1 \\ne 0$ ($\\theta_w \\approx 78.5^\\circ$).
          `}</Md>
        </Callout>
        <Callout kind="theorem" tag="Theorem 6.2.3" title="Generalized Theorem of Pythagoras">
          If <M>{String.raw`\langle\mathbf{u}, \mathbf{v}\rangle = 0`}</M>, then{" "}
          <M>{String.raw`\|\mathbf{u} + \mathbf{v}\|^2 = \|\mathbf{u}\|^2 + \|\mathbf{v}\|^2`}</M>.
        </Callout>
      </section>

      <section id="t62-comp" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Orthogonal Complements</h3>
        <Callout kind="theorem" tag="Theorems 6.2.4 & 6.2.5" title="Properties of W⊥">
          <Md>{`
The **orthogonal complement** $W^\\perp = \\{\\mathbf{v} \\in V : \\langle\\mathbf{v}, \\mathbf{w}\\rangle = 0\\ \\forall\\mathbf{w} \\in W\\}$ is a subspace of $V$ satisfying:
1. $W \\cap W^\\perp = \\{\\mathbf{0}\\}$
2. $(W^\\perp)^\\perp = W$ (when $V$ is finite-dimensional)
3. $\\operatorname{row}(A)^\\perp = \\operatorname{null}(A)$ and $\\operatorname{col}(A)^\\perp = \\operatorname{null}(A^T)$ in Euclidean space.
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t62-check" items={CONCEPT_CHECKS_CH6["6.2"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PresetBar
        presets={[
          { id: "ex2", label: "Ex. 2: (1,1) & (1,−1), w=(3,2)" },
          { id: "w-ortho", label: "Weighted-Orthogonal (2, 3) & (−1, 1)" },
        ]}
        onSelect={(id) => {
          if (id === "ex2") {
            setU([1, 1]);
            setV([1, -1]);
            setW1(3);
            setW2(2);
          } else {
            setU([2, 3]);
            setV([-1, 1]);
            setW1(3);
            setW2(2);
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
          api.drawAngleArc([0, 0], u, v, api.palette.r, { radius: 0.85, label: `θ_E=${fmt(stdTheta, 1)}°` });
          api.drawArrow([0, 0], u, api.palette.u, { width: 2.8, label: "u" });
          api.drawArrow([0, 0], v, api.palette.v, { width: 2.8, label: "v" });
        }}
      />

      <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-2">
          <Slider label="Weight w₁" value={w1} min={0.5} max={5} step={0.5} onChange={setW1} color={palette.u} />
          <Slider label="Weight w₂" value={w2} min={0.5} max={5} step={0.5} onChange={setW2} color={palette.v} />
        </div>
        <div className="flex flex-wrap gap-2">
          <VecInput label="u =" value={u} onChange={setU} color={palette.u} step={0.5} min={-4} max={4} />
          <VecInput label="v =" value={v} onChange={setV} color={palette.v} step={0.5} min={-4} max={4} />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MetricCard label="Euclidean u · v / θ" accent={orthoStd ? palette.good : palette.u}>
            {fmt(stdDot, 2)} · {fmt(stdTheta, 1)}° {orthoStd ? "(⟂)" : ""}
          </MetricCard>
          <MetricCard label="Weighted ⟨u, v⟩_w / θ_w" accent={orthoW ? palette.good : palette.v}>
            {fmt(wDot, 2)} · {fmt(wTheta, 1)}° {orthoW ? "(⟂_w)" : ""}
          </MetricCard>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MetricCard label="Cauchy–Schwarz (|⟨u,v⟩_w| ≤ ‖u‖‖v‖)" accent={palette.good}>
            {fmt(Math.abs(wDot), 2)} ≤ {fmt(nuW * nvW, 2)} ✓
          </MetricCard>
          <MetricCard label="Pythagoras: ‖u+v‖² vs ‖u‖²+‖v‖²">
            {fmt(sumNormSq, 2)} vs {fmt(nuW * nuW + nvW * nvW, 2)}
          </MetricCard>
        </div>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
