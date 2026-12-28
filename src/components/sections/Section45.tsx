"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4, EX45_BASIS_3D } from "@/data/chapter4";
import {
  add,
  coordinatesInBasis,
  det,
  fmt,
  fmtVec,
  scale,
  transpose,
  type Vec2,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, Segment3D } from "@/components/three/Primitives3D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, VecInput } from "@/components/ui/Controls";

export function useSection45() {
  const [lab, setLab] = useState<"grid2d" | "basis3d">("grid2d");
  const [b1, setB1] = useState<Vec2>([2, 0.5]);
  const [b2, setB2] = useState<Vec2>([0.5, 2]);
  const [v2, setV2] = useState<Vec2>([3, 3]);

  const [b31, setB31] = useState<Vec3>(EX45_BASIS_3D.basis[0]);
  const [b32, setB32] = useState<Vec3>(EX45_BASIS_3D.basis[1]);
  const [b33, setB33] = useState<Vec3>(EX45_BASIS_3D.basis[2]);
  const [v3, setV3] = useState<Vec3>(EX45_BASIS_3D.v);

  const palette = usePalette();

  const coords2 = coordinatesInBasis(v2, [b1, b2]);
  const validBasis2 = Math.abs(det(transpose([b1, b2]))) > 1e-4;

  const coords3 = coordinatesInBasis(v3, [b31, b32, b33]);
  const validBasis3 = Math.abs(det(transpose([b31, b32, b33]))) > 1e-4;

  const leftPane = (
    <div>
      <section id="t45-basis">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Basis &amp; Standard Bases</h3>
        <Callout kind="definition" title="Basis for a Vector Space">
          <Md>{`
A finite set $S = \\{\\mathbf{v}_1, \\dots, \\mathbf{v}_n\\}$ is a **basis** for a vector space $V$ if:
1. $S$ is **linearly independent**, and
2. $S$ **spans** $V$.

Standard bases include $\\{\\mathbf{e}_1, \\dots, \\mathbf{e}_n\\}$ for $\\mathbb{R}^n$, $\\{1, x, x^2, \\dots, x^n\\}$ for $P_n$ (size $n+1$), and the $mn$ elementary matrices for $M_{mn}$. Spaces without a finite basis (such as $P_\\infty$ or $C(-\\infty, \\infty)$) are **infinite-dimensional**.
          `}</Md>
        </Callout>
      </section>

      <section id="t45-coords" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Uniqueness of Coordinate Vectors</h3>
        <Callout kind="theorem" tag="Theorem 4.5.1" title="Uniqueness of Basis Representation">
          <Md>{`
If $S = \\{\\mathbf{v}_1, \\dots, \\mathbf{v}_n\\}$ is a basis for $V$, then every $\\mathbf{v} \\in V$ can be written in **one and only one way** as:
$$\\mathbf{v} = c_1\\mathbf{v}_1 + c_2\\mathbf{v}_2 + \\cdots + c_n\\mathbf{v}_n$$
The scalars $(c_1, \\dots, c_n)$ are the **coordinates of $\\mathbf{v}$ relative to $S$**, written $[\\mathbf{v}]_S = (c_1, \\dots, c_n)^T$.
          `}</Md>
        </Callout>
      </section>

      <section id="t45-examples" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Nonstandard Basis Coordinates</h3>
        <Callout
          kind="example"
          tag="Examples 3 & 9"
          title="Coordinates Relative to a Basis in R³"
          action={{
            label: "Load in 3D Basis Lab",
            onClick: () => {
              setLab("basis3d");
              setB31(EX45_BASIS_3D.basis[0]);
              setB32(EX45_BASIS_3D.basis[1]);
              setB33(EX45_BASIS_3D.basis[2]);
              setV3(EX45_BASIS_3D.v);
            },
          }}
        >
          For the basis <M>{String.raw`S = \{(1,2,1), (2,9,0), (3,3,4)\}`}</M> of <M>{String.raw`\mathbb{R}^3`}</M>, the vector{" "}
          <M>{String.raw`\mathbf{v} = (5, -1, 9)`}</M> has unique coordinate vector{" "}
          <M>{String.raw`[\mathbf{v}]_S = (1, -1, 2)`}</M> since{" "}
          <M>{String.raw`1(1,2,1) - 1(2,9,0) + 2(3,3,4) = (5,-1,9)`}</M>.
        </Callout>
      </section>

      <ConceptCheckList id="t45-check" items={CONCEPT_CHECKS_CH4["4.5"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "grid2d", label: "2D Skew-Grid Basis", badge: "2D" },
          { id: "basis3d", label: "3D Basis (Ex. 3 & 9)", badge: "3D" },
        ]}
      />

      {lab === "grid2d" ? (
        <>
          <Canvas2D
            range={6}
            snap
            handles={[
              { id: "b1", pos: b1, color: palette.u, label: "b₁" },
              { id: "b2", pos: b2, color: palette.v, label: "b₂" },
              { id: "v", pos: v2, color: palette.r, label: "v" },
            ]}
            onDrag={(id, pos) => {
              if (id === "b1") setB1(pos);
              if (id === "b2") setB2(pos);
              if (id === "v") setV2(pos);
            }}
            draw={(api) => {
              api.drawGrid();
              if (validBasis2) {
                // Draw skewed coordinate grid for basis B = {b1, b2}
                for (let k = -5; k <= 5; k++) {
                  api.drawInfiniteLine(scale(k, b2), b1, "rgba(37, 99, 235, 0.22)", { width: 1 });
                  api.drawInfiniteLine(scale(k, b1), b2, "rgba(234, 88, 12, 0.22)", { width: 1 });
                }
              }
              if (coords2) {
                const p1 = scale(coords2[0], b1);
                api.drawSegment([0, 0], p1, api.palette.u, { dashed: true, width: 2 });
                api.drawSegment(p1, v2, api.palette.v, { dashed: true, width: 2 });
              }
              api.drawArrow([0, 0], b1, api.palette.u, { width: 2.8, label: "b₁" });
              api.drawArrow([0, 0], b2, api.palette.v, { width: 2.8, label: "b₂" });
              api.drawArrow([0, 0], v2, api.palette.r, { width: 3.2, label: "v" });
            }}
          />

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap gap-2">
              <VecInput label="b₁ =" value={b1} onChange={setB1} color={palette.u} step={0.5} min={-5} max={5} />
              <VecInput label="b₂ =" value={b2} onChange={setB2} color={palette.v} step={0.5} min={-5} max={5} />
              <VecInput label="v =" value={v2} onChange={setV2} color={palette.r} step={0.5} min={-5} max={5} />
            </div>

            <PresetBar
              presets={[
                { id: "skew", label: "Skew Basis" },
                { id: "std", label: "Standard {e₁, e₂}" },
                { id: "rot", label: "Rotated 45°" },
              ]}
              onSelect={(id) => {
                if (id === "skew") {
                  setB1([2, 0.5]);
                  setB2([0.5, 2]);
                  setV2([3, 3]);
                } else if (id === "std") {
                  setB1([1, 0]);
                  setB2([0, 1]);
                } else {
                  setB1([1.5, 1.5]);
                  setB2([-1.5, 1.5]);
                }
              }}
            />

            <div className="grid grid-cols-2 gap-2">
              <MetricCard label="Valid Basis for R²?" accent={validBasis2 ? palette.good : palette.bad}>
                {validBasis2 ? "Yes (det ≠ 0)" : "No — collinear!"}
              </MetricCard>
              <MetricCard label="Coordinates [v]_B" accent={palette.r}>
                {coords2 ? fmtVec(coords2, 2) : "Undefined"}
              </MetricCard>
            </div>
            {coords2 && (
              <D>{String.raw`\mathbf{v} = (${fmt(coords2[0], 2)})\mathbf{b}_1 + (${fmt(coords2[1], 2)})\mathbf{b}_2`}</D>
            )}
          </div>
        </>
      ) : (
        <>
          <Scene3D extent={9} cameraPosition={[13, 11, 11]}>
            <Arrow3D to={b31} color={palette.u} label="v₁" />
            <Arrow3D to={b32} color={palette.v} label="v₂" />
            <Arrow3D to={b33} color={palette.w} label="v₃" />
            <Arrow3D to={v3} color={palette.r} label="v" radius={0.07} />
            {coords3 && (
              <>
                <Segment3D a={[0, 0, 0]} b={scale(coords3[0], b31)} color={palette.u} dashed />
                <Segment3D a={scale(coords3[0], b31)} b={add(scale(coords3[0], b31), scale(coords3[1], b32))} color={palette.v} dashed />
                <Segment3D a={add(scale(coords3[0], b31), scale(coords3[1], b32))} b={v3} color={palette.w} dashed />
              </>
            )}
          </Scene3D>

          <div className="space-y-2.5 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="space-y-1.5">
              <VecInput label="v₁ =" value={b31} onChange={setB31} color={palette.u} min={-9} max={9} />
              <VecInput label="v₂ =" value={b32} onChange={setB32} color={palette.v} min={-9} max={9} />
              <VecInput label="v₃ =" value={b33} onChange={setB33} color={palette.w} min={-9} max={9} />
              <VecInput label="v =" value={v3} onChange={setV3} color={palette.r} min={-9} max={9} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <MetricCard label="Basis for R³?" accent={validBasis3 ? palette.good : palette.bad}>
                {validBasis3 ? "Yes (det ≠ 0)" : "No — dependent"}
              </MetricCard>
              <MetricCard label="Coordinate Vector [v]_S" accent={palette.r}>
                {coords3 ? fmtVec(coords3, 2) : "Undefined"}
              </MetricCard>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
