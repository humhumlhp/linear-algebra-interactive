"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4 } from "@/data/chapter4";
import {
  cross,
  det,
  fmt,
  fmtVec,
  isLinearlyIndependent,
  nullSpaceBasis,
  rref,
  transpose,
  wronskian,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, PlanePatch3D } from "@/components/three/Primitives3D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay } from "@/components/ui/MatrixEditor";

type WronskPreset = "ex8" | "ex9" | "dep";

export function useSection44() {
  const [lab, setLab] = useState<"geom3d" | "wronskian">("geom3d");
  const [v1, setV1] = useState<Vec3>([1, -2, 3]);
  const [v2, setV2] = useState<Vec3>([5, 6, -1]);
  const [v3, setV3] = useState<Vec3>([3, 2, 1]);

  const [wPreset, setWPreset] = useState<WronskPreset>("ex8");
  const [x0, setX0] = useState(0.5);

  const palette = usePalette();

  const A = transpose([v1, v2, v3]);
  const { R, pivots } = rref(A);
  const indep = isLinearlyIndependent([v1, v2, v3]);
  const d = det(A);
  const depRel = nullSpaceBasis(A)[0];
  const planeNormal = cross(v1, v2);

  // Wronskian preset evaluation
  const evalWronskian = (x: number) => {
    if (wPreset === "ex8") {
      const mat = [
        [x, Math.sin(x)],
        [1, Math.cos(x)],
      ];
      return {
        label: "Ex. 8: {x, sin x}",
        mat,
        val: wronskian(mat),
        funcs: [
          { name: "x", fn: (t: number) => t, color: palette.u },
          { name: "sin(x)", fn: (t: number) => Math.sin(t), color: palette.v },
        ],
        note: String.raw`W(x) = x\cos x - \sin x;\quad W(\pi/2) = -1 \ne 0 \implies \text{linearly independent}`,
      };
    }
    if (wPreset === "ex9") {
      const e1 = Math.exp(x);
      const e2 = Math.exp(2 * x);
      const mat = [
        [1, e1, e2],
        [0, e1, 2 * e2],
        [0, e1, 4 * e2],
      ];
      return {
        label: "Ex. 9: {1, eˣ, e²ˣ}",
        mat,
        val: wronskian(mat),
        funcs: [
          { name: "1", fn: () => 1, color: palette.u },
          { name: "eˣ", fn: (t: number) => Math.exp(t), color: palette.v },
          { name: "e²ˣ", fn: (t: number) => Math.exp(2 * t), color: palette.w },
        ],
        note: String.raw`W(x) = 2e^{3x} \ne 0 \implies \text{linearly independent}`,
      };
    }
    const s = Math.sin(x);
    const c = Math.cos(x);
    const mat = [
      [s * s, c * c, 1],
      [2 * s * c, -2 * s * c, 0],
      [2 * (c * c - s * s), -2 * (c * c - s * s), 0],
    ];
    return {
      label: "Dependent: {sin²x, cos²x, 1}",
      mat,
      val: wronskian(mat),
      funcs: [
        { name: "sin²x", fn: (t: number) => Math.sin(t) ** 2, color: palette.u },
        { name: "cos²x", fn: (t: number) => Math.cos(t) ** 2, color: palette.v },
        { name: "1", fn: () => 1, color: palette.w },
      ],
      note: String.raw`\sin^2 x + \cos^2 x - 1 = 0 \implies W(x) \equiv 0\text{ (linearly dependent)}`,
    };
  };

  const wData = evalWronskian(x0);

  const leftPane = (
    <div>
      <section id="t44-def">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Linear Independence &amp; Dependence</h3>
        <Callout kind="definition" title="Linearly Independent Set">
          <Md>{`
A nonempty set $S = \\{\\mathbf{v}_1, \\dots, \\mathbf{v}_r\\}$ is **linearly independent** if the vector equation
$$k_1\\mathbf{v}_1 + k_2\\mathbf{v}_2 + \\cdots + k_r\\mathbf{v}_r = \\mathbf{0}$$
has *only* the trivial solution $k_1 = k_2 = \\cdots = k_r = 0$. If any nontrivial solution exists, $S$ is **linearly dependent**.
          `}</Md>
        </Callout>
        <Callout kind="theorem" tag="Theorem 4.4.1" title="Linear Dependence Criterion">
          A set $S$ with two or more vectors is linearly dependent iff at least one vector in $S$ is a linear combination of the other vectors in $S$.
        </Callout>
      </section>

      <section id="t44-geom" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Geometric &amp; Dimensional Criteria</h3>
        <Md>{`
- In $\\mathbb{R}^2$, two vectors are dependent iff they lie on the same line through the origin.
- In $\\mathbb{R}^3$, three vectors are dependent iff they are **coplanar** (equivalently $\\det[\\mathbf{v}_1\\ \\mathbf{v}_2\\ \\mathbf{v}_3] = 0$).
        `}</Md>
        <Callout kind="theorem" tag="Theorems 4.4.2 & 4.4.3" title="Zero Vector & Too Many Vectors">
          <Md>{`
- Any set containing $\\mathbf{0}$ is linearly dependent.
- If $S = \\{\\mathbf{v}_1, \\dots, \\mathbf{v}_r\\} \\subset \\mathbb{R}^n$ with **$r > n$**, then $S$ is automatically **linearly dependent**.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 2"
          title="Dependent Vectors in R³"
          action={{
            label: "Load Example 2 (3D)",
            onClick: () => {
              setLab("geom3d");
              setV1([1, -2, 3]);
              setV2([5, 6, -1]);
              setV3([3, 2, 1]);
            },
          }}
        >
          <M>{String.raw`\mathbf{v}_1=(1,-2,3),\ \mathbf{v}_2=(5,6,-1),\ \mathbf{v}_3=(3,2,1)`}</M> satisfy{" "}
          <M>{String.raw`\frac12\mathbf{v}_1 + \frac12\mathbf{v}_2 - \mathbf{v}_3 = \mathbf{0}`}</M> — they lie in the same plane through the origin!
        </Callout>
      </section>

      <section id="t44-wronskian" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">The Wronskian Test for Functions</h3>
        <Callout
          kind="theorem"
          tag="Theorem 4.4.4"
          title="Wronskian Criterion"
          action={{
            label: "Open Wronskian Lab",
            onClick: () => setLab("wronskian"),
          }}
        >
          If <M>{String.raw`f_1, \dots, f_n`}</M> have <M>n-1</M> continuous derivatives on <M>{String.raw`(-\infty,\infty)`}</M> and their Wronskian determinant <M>{String.raw`W(x)`}</M> is **not identically zero**, then the functions are **linearly independent**.
        </Callout>
      </section>

      <ConceptCheckList id="t44-check" items={CONCEPT_CHECKS_CH4["4.4"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "geom3d", label: "3D Independence Sandbox", badge: "3D" },
          { id: "wronskian", label: "Wronskian Explorer (Thm 4.4.4)", badge: "2D" },
        ]}
      />

      {lab === "geom3d" ? (
        <>
          <Scene3D extent={6} cameraPosition={[10, 8, 8]}>
            {!indep && <PlanePatch3D point={[0, 0, 0]} normal={planeNormal} color={palette.warn} size={9} opacity={0.28} />}
            <Arrow3D to={v1} color={palette.u} label="v₁" />
            <Arrow3D to={v2} color={palette.v} label="v₂" />
            <Arrow3D to={v3} color={palette.w} label="v₃" />
          </Scene3D>

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="space-y-1.5">
              <VecInput label="v₁ =" value={v1} onChange={setV1} color={palette.u} min={-6} max={6} />
              <VecInput label="v₂ =" value={v2} onChange={setV2} color={palette.v} min={-6} max={6} />
              <VecInput label="v₃ =" value={v3} onChange={setV3} color={palette.w} min={-6} max={6} />
            </div>

            <PresetBar
              presets={[
                { id: "ex2", label: "Ex. 2 (Coplanar / Dependent)" },
                { id: "indep", label: "Independent Basis" },
                { id: "zero", label: "Contains 0 (Thm 4.4.2)" },
              ]}
              onSelect={(id) => {
                if (id === "ex2") {
                  setV1([1, -2, 3]);
                  setV2([5, 6, -1]);
                  setV3([3, 2, 1]);
                } else if (id === "indep") {
                  setV1([1, 2, 1]);
                  setV2([2, 4, 0]);
                  setV3([0, 1, 3]);
                } else {
                  setV1([2, 1, 0]);
                  setV2([0, 0, 0]);
                  setV3([0, 2, 3]);
                }
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <MatrixDisplay label="RREF([v₁ v₂ v₃])" matrix={R} pivotCols={pivots} />
              <div className="flex-1 space-y-2">
                <MetricCard label="Status" accent={indep ? palette.good : palette.warn}>
                  {indep ? "Linearly Independent (3D volume)" : "Linearly Dependent (Coplanar)"}
                </MetricCard>
                <MetricCard label="det([v₁ v₂ v₃])">{fmt(d, 2)}</MetricCard>
                {!indep && depRel && (
                  <MetricCard label="Nontrivial relation (k₁, k₂, k₃)" accent={palette.warn}>
                    {fmtVec(depRel, 2)} · [v₁, v₂, v₃] = 0
                  </MetricCard>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <PresetBar
            activeId={wPreset}
            presets={[
              { id: "ex8", label: "Ex. 8: {x, sin x}" },
              { id: "ex9", label: "Ex. 9: {1, eˣ, e²ˣ}" },
              { id: "dep", label: "Dependent: {sin²x, cos²x, 1}" },
            ]}
            onSelect={(id) => setWPreset(id as WronskPreset)}
          />

          <Canvas2D
            range={4}
            draw={(api) => {
              api.drawGrid();
              // Vertical probe line at x0
              api.drawInfiniteLine([x0, 0], [0, 1], api.palette.r, { dashed: true, width: 1.5 });
              // Plot each function
              for (const f of wData.funcs) {
                api.ctx.save();
                api.ctx.strokeStyle = f.color;
                api.ctx.lineWidth = 2.4;
                api.ctx.beginPath();
                let started = false;
                for (let x = -4; x <= 4; x += 0.05) {
                  const y = f.fn(x);
                  if (!Number.isFinite(y) || Math.abs(y) > 8) {
                    started = false;
                    continue;
                  }
                  const [px, py] = api.toPx([x, y]);
                  if (!started) {
                    api.ctx.moveTo(px, py);
                    started = true;
                  } else {
                    api.ctx.lineTo(px, py);
                  }
                }
                api.ctx.stroke();
                api.ctx.restore();
                const y0 = f.fn(x0);
                if (Math.abs(y0) <= 4.5) api.drawPoint([x0, y0], f.color, { radius: 4.5, label: f.name });
              }
            }}
          />

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <Slider label="Evaluation point x₀" value={x0} min={-1.5} max={1.5} step={0.1} onChange={setX0} color={palette.r} />
            <div className="flex flex-wrap items-center gap-4">
              <MatrixDisplay label={`Wronskian Matrix at x₀ = ${fmt(x0, 1)}`} matrix={wData.mat} />
              <div className="flex-1 space-y-2">
                <MetricCard label="W(x₀) = det" accent={Math.abs(wData.val) > 1e-6 ? palette.good : palette.warn}>
                  {fmt(wData.val, 3)}
                </MetricCard>
                <div className="text-xs">
                  <D>{wData.note}</D>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
