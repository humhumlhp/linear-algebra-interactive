"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4 } from "@/data/chapter4";
import {
  add,
  det,
  fmt,
  fmtVec,
  norm,
  rref,
  scale,
  solveLinearSystem,
  transpose,
  type Vec2,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

const EX5_MAT = [
  [1, 1, 2],
  [1, 0, 1],
  [2, 1, 3],
];

const EX6_P2 = [
  [1, -1, 2],
  [1, -1, 2],
  [1, 0, 1],
];

const EX5_SPAN = [
  [1, 2, 3],
  [2, 9, 3],
  [1, 0, 4],
];

export function useSection43() {
  const [lab, setLab] = useState<"geom" | "rref">("geom");
  const [v1, setV1] = useState<Vec2>([2, 1]);
  const [v2, setV2] = useState<Vec2>([-1, 2]);
  const [b, setB] = useState<Vec2>([3, 4]);
  const [c1, setC1] = useState(1.5);
  const [c2, setC2] = useState(0.5);

  const [testMat, setTestMat] = useState<number[][]>(EX5_SPAN.map((r) => [...r]));

  const palette = usePalette();

  const combo = add(scale(c1, v1), scale(c2, v2));
  const sol2 = solveLinearSystem(transpose([v1, v2]), b);
  const collinear = Math.abs(det(transpose([v1, v2]))) < 1e-4;

  const { R, pivots } = rref(testMat);
  const spansR3 = pivots.length === testMat.length;

  const leftPane = (
    <div>
      <section id="t43-span">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Spanning Sets</h3>
        <Callout kind="theorem" tag="Theorem 4.3.1" title="Span Is the Smallest Subspace Containing S">
          <Md>{`
If $S = \\{\\mathbf{v}_1, \\mathbf{v}_2, \\dots, \\mathbf{v}_r\\}$ is a nonempty set of vectors in a vector space $V$, then the set $W = \\operatorname{span}(S)$ of all linear combinations $k_1\\mathbf{v}_1 + \\cdots + k_r\\mathbf{v}_r$ is a **subspace** of $V$, and it is the **smallest** subspace of $V$ containing $S$.
          `}</Md>
        </Callout>
      </section>

      <section id="t43-geom" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Geometry of Spanning</h3>
        <Md>{`
- In $\\mathbb{R}^2$, two noncollinear vectors span the entire plane $\\mathbb{R}^2$; two collinear nonzero vectors span only a line through the origin.
- In $\\mathbb{R}^3$, two noncollinear vectors span a **plane through the origin**; three noncoplanar vectors span all of $\\mathbb{R}^3$.
        `}</Md>
      </section>

      <section id="t43-test" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Testing for Spanning</h3>
        <Md>{`
To test whether $S = \\{\\mathbf{v}_1, \\dots, \\mathbf{v}_r\\}$ spans $\\mathbb{R}^n$, form the matrix $A = [\\mathbf{v}_1\\ \\cdots\\ \\mathbf{v}_r]$ and row-reduce: $S$ spans $\\mathbb{R}^n$ iff $A$ has a **pivot in every row** (when $r = n$, equivalently $\\det(A) \\ne 0$).
        `}</Md>
        <Callout
          kind="example"
          tag="Examples 5 & 6"
          title="Testing for Spanning in R³ and P₂"
          action={{
            label: "Load in RREF Tester",
            onClick: () => {
              setLab("rref");
              setTestMat(EX5_SPAN.map((r) => [...r]));
            },
          }}
        >
          <Md>{`
- **Ex. 5 ($\mathbb{R}^3$):** $\{(1,1,2), (1,0,1), (2,1,3)\}$ has $\det(A) = 0$, so it **does not span** $\mathbb{R}^3$.
- **Ex. 6(a) ($P_2$):** $\{1+x+x^2,\ -1-x,\ 2+2x+x^2\}$ has coefficient matrix with $\det = 0$, so it **does not span** $P_2$.
          `}</Md>
        </Callout>
        <Callout kind="theorem" tag="Theorem 4.3.2" title="Equivalent Spanning Sets">
          If <M>S</M> and <M>{String.raw`S'`}</M> are nonempty subsets of <M>V</M>, then{" "}
          <M>{String.raw`\operatorname{span}(S) = \operatorname{span}(S')`}</M> iff every vector in <M>S</M> is a linear
          combination of vectors in <M>{String.raw`S'`}</M>, and vice versa.
        </Callout>
      </section>

      <ConceptCheckList id="t43-check" items={CONCEPT_CHECKS_CH4["4.3"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "geom", label: "2D Span Explorer", badge: "2D" },
          { id: "rref", label: "Spanning Test (RREF)", badge: "R³/P₂" },
        ]}
      />

      {lab === "geom" ? (
        <>
          <Canvas2D
            range={6}
            snap
            handles={[
              { id: "v1", pos: v1, color: palette.u, label: "v₁" },
              { id: "v2", pos: v2, color: palette.v, label: "v₂" },
              { id: "b", pos: b, color: palette.w, label: "b" },
            ]}
            onDrag={(id, pos) => {
              if (id === "v1") setV1(pos);
              if (id === "v2") setV2(pos);
              if (id === "b") setB(pos);
            }}
            draw={(api) => {
              api.drawGrid();
              if (collinear) {
                const dir = norm(v1) > 1e-4 ? v1 : v2;
                api.drawInfiniteLine([0, 0], dir, api.palette.warn, { width: 3 });
              } else {
                api.drawPolygon([[-7, -7], [7, -7], [7, 7], [-7, 7]], "rgba(99,102,241,0.06)");
              }
              const s1 = scale(c1, v1);
              api.drawArrow([0, 0], s1, api.palette.u, { dashed: true, width: 2, label: `${fmt(c1, 1)}v₁` });
              api.drawArrow(s1, combo, api.palette.v, { dashed: true, width: 2, label: `${fmt(c2, 1)}v₂` });
              api.drawArrow([0, 0], v1, api.palette.u, { width: 2.8, label: "v₁" });
              api.drawArrow([0, 0], v2, api.palette.v, { width: 2.8, label: "v₂" });
              api.drawArrow([0, 0], combo, api.palette.r, { width: 3, label: "c₁v₁+c₂v₂" });
              api.drawPoint(b, api.palette.w, { radius: 6, label: `target b${fmtVec(b, 1)}` });
            }}
          />

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-3">
              <Slider label="c₁" value={c1} min={-4} max={4} step={0.1} onChange={setC1} color={palette.u} />
              <Slider label="c₂" value={c2} min={-4} max={4} step={0.1} onChange={setC2} color={palette.v} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <PresetBar
                presets={[
                  { id: "span", label: "Spans R²" },
                  { id: "collapse", label: "Collinear (Line only)" },
                ]}
                onSelect={(id) => {
                  if (id === "span") {
                    setV1([2, 1]);
                    setV2([-1, 2]);
                  } else {
                    setV1([2, 1]);
                    setV2([4, 2]);
                  }
                }}
              />
              {sol2.consistent && sol2.particular && (
                <button
                  type="button"
                  onClick={() => {
                    setC1(Number(sol2.particular![0].toFixed(2)));
                    setC2(Number(sol2.particular![1].toFixed(2)));
                  }}
                  className="rounded-md bg-indigo-600 px-2.5 py-1 font-sans text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Auto-Solve c₁, c₂ → b
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <MetricCard label="span{v₁, v₂}" accent={collinear ? palette.warn : palette.good}>
                {collinear ? "1D Line (collapsed)" : "All of R²"}
              </MetricCard>
              <MetricCard label="b ∈ span{v₁, v₂}?" accent={sol2.consistent ? palette.good : palette.bad}>
                {sol2.consistent ? "Yes ✓" : "No ✗"}
              </MetricCard>
              <MetricCard label="c₁v₁ + c₂v₂" accent={palette.r}>
                {fmtVec(combo, 2)}
              </MetricCard>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
          <PresetBar
            presets={[
              { id: "ex5-yes", label: "Spans R³ (det ≠ 0)" },
              { id: "ex5-no", label: "Ex. 5: Does NOT span R³" },
              { id: "ex6-p2", label: "Ex. 6: P₂ test (det = 0)" },
            ]}
            onSelect={(id) => {
              if (id === "ex5-yes") setTestMat(EX5_SPAN.map((r) => [...r]));
              else if (id === "ex5-no") setTestMat(EX5_MAT.map((r) => [...r]));
              else setTestMat(EX6_P2.map((r) => [...r]));
            }}
          />

          <div className="flex flex-wrap items-start gap-6">
            <MatrixGridInput label="Columns = vectors in S" matrix={testMat} onChange={setTestMat} />
            <MatrixDisplay label="RREF(A)" matrix={R} pivotCols={pivots} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <MetricCard label="det(A)">{fmt(det(testMat), 2)}</MetricCard>
            <MetricCard label="Spans R³ / P₂?" accent={spansR3 ? palette.good : palette.bad}>
              {spansR3 ? "YES — pivot in every row" : `NO — only ${pivots.length} of 3 pivots`}
            </MetricCard>
          </div>
          <D>{String.raw`\operatorname{rank}(A) = ${pivots.length} ${spansR3 ? "=" : "<"} 3`}</D>
          <VecInput
            label="Col 1 ="
            value={[testMat[0][0], testMat[1][0], testMat[2][0]]}
            onChange={(v) => {
              const next = testMat.map((r) => [...r]);
              next[0][0] = v[0];
              next[1][0] = v[1];
              next[2][0] = v[2];
              setTestMat(next);
            }}
            color={palette.u}
          />
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
