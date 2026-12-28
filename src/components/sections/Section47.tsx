"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4, EX47_BASIS_PRESETS } from "@/data/chapter4";
import { coordinatesInBasis, fmtVec, matVec, scale, transitionMatrix, type Vec2 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PresetBar, Toggle, VecInput } from "@/components/ui/Controls";
import { MatrixDisplay } from "@/components/ui/MatrixEditor";

export function useSection47() {
  const [b1, setB1] = useState<Vec2>(EX47_BASIS_PRESETS.ex1.B[0]);
  const [b2, setB2] = useState<Vec2>(EX47_BASIS_PRESETS.ex1.B[1]);
  const [bp1, setBp1] = useState<Vec2>(EX47_BASIS_PRESETS.ex1.Bp[0]);
  const [bp2, setBp2] = useState<Vec2>(EX47_BASIS_PRESETS.ex1.Bp[1]);
  const [v, setV] = useState<Vec2>(EX47_BASIS_PRESETS.ex1.v);
  const [showGridB, setShowGridB] = useState(true);
  const [showGridBp, setShowGridBp] = useState(true);

  const palette = usePalette();

  const pBpToB = transitionMatrix([bp1, bp2], [b1, b2]);
  const pBToBp = transitionMatrix([b1, b2], [bp1, bp2]);
  const coordsB = coordinatesInBasis(v, [b1, b2]);
  const coordsBp = coordinatesInBasis(v, [bp1, bp2]);
  const verifiedB = pBpToB && coordsBp ? matVec(pBpToB.matrix, coordsBp) : null;

  const leftPane = (
    <div>
      <section id="t47-trans">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Transition Matrices</h3>
        <Md>{`
Suppose $B = \\{\\mathbf{u}_1, \\dots, \\mathbf{u}_n\\}$ and $B' = \\{\\mathbf{u}'_1, \\dots, \\mathbf{u}'_n\\}$ are two bases for a vector space $V$. To convert coordinates from the **old** basis $B'$ to the **new** basis $B$, we multiply by the **transition matrix** $P_{B' \\to B}$ whose columns are the coordinate vectors of the $B'$-basis vectors relative to $B$:
$$P_{B' \\to B} = \\begin{bmatrix}[\\mathbf{u}'_1]_B & [\\mathbf{u}'_2]_B & \\cdots & [\\mathbf{u}'_n]_B\\end{bmatrix}, \\qquad [\\mathbf{v}]_B = P_{B' \\to B}[\\mathbf{v}]_{B'}$$
        `}</Md>
      </section>

      <section id="t47-inv" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Invertibility of Transition Matrices</h3>
        <Callout kind="theorem" tag="Theorems 4.7.1 & 4.7.2" title="Inverse Transition Matrix">
          <Md>{`
Every transition matrix $P_{B' \\to B}$ is **invertible**, and its inverse is the transition matrix in the opposite direction:
$$\\left(P_{B' \\to B}\\right)^{-1} = P_{B \\to B'}$$
          `}</Md>
        </Callout>
      </section>

      <section id="t47-gj" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Computing Transition Matrices via Gauss–Jordan</h3>
        <Md>{`
In $\\mathbb{R}^n$, form the augmented matrix $[B_{\\text{new}} \\mid B_{\\text{old}}]$ (with basis vectors as columns) and row-reduce to RREF:
$$\\begin{bmatrix}B_{\\text{new}} & \\mid & B_{\\text{old}}\\end{bmatrix} \\xrightarrow{\\text{RREF}} \\begin{bmatrix}I & \\mid & P_{\\text{old} \\to \\text{new}}\\end{bmatrix}$$
        `}</Md>
        <Callout
          kind="example"
          tag="Examples 1 – 3"
          title="Change of Basis in R²"
          action={{
            label: "Load Examples 1–3",
            onClick: () => {
              setB1(EX47_BASIS_PRESETS.ex1.B[0]);
              setB2(EX47_BASIS_PRESETS.ex1.B[1]);
              setBp1(EX47_BASIS_PRESETS.ex1.Bp[0]);
              setBp2(EX47_BASIS_PRESETS.ex1.Bp[1]);
              setV(EX47_BASIS_PRESETS.ex1.v);
            },
          }}
        >
          For <M>{String.raw`B = \{(1,0),(0,1)\}`}</M> and <M>{String.raw`B' = \{(1,1),(2,1)\}`}</M>:{" "}
          <M>{String.raw`P_{B'\to B} = \begin{bmatrix}1&2\\1&1\end{bmatrix}`}</M> and{" "}
          <M>{String.raw`P_{B\to B'} = \begin{bmatrix}-1&2\\1&-1\end{bmatrix}`}</M>.
        </Callout>
      </section>

      <ConceptCheckList id="t47-check" items={CONCEPT_CHECKS_CH4["4.7"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PresetBar
          presets={Object.entries(EX47_BASIS_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
          onSelect={(id) => {
            const p = EX47_BASIS_PRESETS[id as keyof typeof EX47_BASIS_PRESETS];
            setB1(p.B[0]);
            setB2(p.B[1]);
            setBp1(p.Bp[0]);
            setBp2(p.Bp[1]);
            setV(p.v);
          }}
        />
        <div className="flex gap-3">
          <Toggle label="Grid B" checked={showGridB} onChange={setShowGridB} />
          <Toggle label="Grid B'" checked={showGridBp} onChange={setShowGridBp} />
        </div>
      </div>

      <Canvas2D
        range={7}
        snap
        handles={[{ id: "v", pos: v, color: palette.r, label: "v" }]}
        onDrag={(_id, pos) => setV(pos)}
        draw={(api) => {
          api.drawGrid();
          if (showGridB && pBpToB) {
            for (let k = -5; k <= 5; k++) {
              api.drawInfiniteLine(scale(k, b2), b1, "rgba(37, 99, 235, 0.22)", { width: 1 });
              api.drawInfiniteLine(scale(k, b1), b2, "rgba(37, 99, 235, 0.22)", { width: 1 });
            }
          }
          if (showGridBp && pBToBp) {
            for (let k = -5; k <= 5; k++) {
              api.drawInfiniteLine(scale(k, bp2), bp1, "rgba(234, 88, 12, 0.24)", { width: 1, dashed: true });
              api.drawInfiniteLine(scale(k, bp1), bp2, "rgba(234, 88, 12, 0.24)", { width: 1, dashed: true });
            }
          }
          api.drawArrow([0, 0], b1, api.palette.u, { width: 2.5, label: "u₁" });
          api.drawArrow([0, 0], b2, api.palette.u, { width: 2.5, label: "u₂" });
          api.drawArrow([0, 0], bp1, api.palette.v, { width: 2.5, label: "u'₁" });
          api.drawArrow([0, 0], bp2, api.palette.v, { width: 2.5, label: "u'₂" });
          api.drawArrow([0, 0], v, api.palette.r, { width: 3.2, label: "v" });
        }}
      />

      <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="space-y-1">
            <VecInput label="u₁ =" value={b1} onChange={setB1} color={palette.u} step={0.5} min={-4} max={4} />
            <VecInput label="u₂ =" value={b2} onChange={setB2} color={palette.u} step={0.5} min={-4} max={4} />
          </div>
          <div className="space-y-1">
            <VecInput label="u'₁ =" value={bp1} onChange={setBp1} color={palette.v} step={0.5} min={-4} max={4} />
            <VecInput label="u'₂ =" value={bp2} onChange={setBp2} color={palette.v} step={0.5} min={-4} max={4} />
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-4">
          {pBpToB && <MatrixDisplay label="P_{B'→B}" matrix={pBpToB.matrix} />}
          {pBToBp && <MatrixDisplay label="P_{B→B'} = (P_{B'→B})⁻¹" matrix={pBToBp.matrix} />}
          {pBToBp && <MatrixDisplay label="RREF([B' | B])" matrix={pBToBp.augmentedRref} dividerCol={2} />}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <MetricCard label="[v]_B" accent={palette.u}>
            {coordsB ? fmtVec(coordsB, 2) : "Invalid B"}
          </MetricCard>
          <MetricCard label="[v]_{B'}" accent={palette.v}>
            {coordsBp ? fmtVec(coordsBp, 2) : "Invalid B'"}
          </MetricCard>
          <MetricCard label="Check: P_{B'→B}[v]_{B'}" accent={palette.good}>
            {verifiedB ? fmtVec(verifiedB, 2) : "—"}
          </MetricCard>
        </div>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
