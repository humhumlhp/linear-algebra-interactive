"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4, EX49_MATRIX_4X6 } from "@/data/chapter4";
import {
  colSpaceBasis,
  cross,
  dot,
  fmt,
  fmtVec,
  leftNullSpaceBasis,
  nullSpaceBasis,
  nullity,
  rank,
  rowSpaceBasis,
  rref,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, InfiniteLine3D, PlanePatch3D } from "@/components/three/Primitives3D";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

const ORTHO_3X3_PLANE = [
  [1, 2, -1],
  [2, 4, -2],
  [-1, -2, 1],
];

const ORTHO_3X3_LINE = [
  [1, 0, 1],
  [0, 1, -1],
  [1, 1, 0],
];

export function useSection49() {
  const [lab, setLab] = useState<"ortho3d" | "rank4x6">("ortho3d");
  const [mat3, setMat3] = useState<number[][]>(ORTHO_3X3_PLANE.map((r) => [...r]));
  const [sideView, setSideView] = useState<"domain" | "codomain">("domain");
  const [mat46, setMat46] = useState<number[][]>(EX49_MATRIX_4X6.map((r) => [...r]));

  const palette = usePalette();

  // 3x3 Orthogonal complements data
  const toVec3List = (list: number[][]): Vec3[] => list.map((v) => [v[0] ?? 0, v[1] ?? 0, v[2] ?? 0] as Vec3);
  const row3 = toVec3List(rowSpaceBasis(mat3));
  const null3 = toVec3List(nullSpaceBasis(mat3));
  const col3 = toVec3List(colSpaceBasis(mat3).basis);
  const lnull3 = toVec3List(leftNullSpaceBasis(mat3));

  const primarySpace = sideView === "domain" ? row3 : col3;
  const compSpace = sideView === "domain" ? null3 : lnull3;
  const dotCheck =
    primarySpace.length > 0 && compSpace.length > 0 ? dot(primarySpace[0], compSpace[0]) : 0;

  // 4x6 Rank-Nullity data (Ex. 1 & Ex. 5)
  const { R: R46, pivots: piv46 } = rref(mat46);
  const r46 = rank(mat46);
  const n46 = nullity(mat46);
  const cols46 = mat46[0].length;
  const rows46 = mat46.length;
  const rowB46 = rowSpaceBasis(mat46);
  const colB46 = colSpaceBasis(mat46);
  const nullB46 = nullSpaceBasis(mat46);
  const lnullB46 = leftNullSpaceBasis(mat46);

  const leftPane = (
    <div>
      <section id="t49-rn">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Rank, Nullity &amp; The Dimension Theorem</h3>
        <Callout kind="theorem" tag="Theorems 4.9.1 & 4.9.2" title="Rank-Nullity (Dimension) Theorem">
          <Md>{`
The row space and column space of any $m \\times n$ matrix $A$ have the **same dimension**, called $\\operatorname{rank}(A)$. Together with $\\operatorname{nullity}(A) = \\dim(\\operatorname{null}(A))$:
$$\\operatorname{rank}(A) + \\operatorname{nullity}(A) = n$$
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Examples 1 & 5"
          title="Fundamental Spaces of a 4 × 6 Matrix"
          action={{
            label: "Open 4×6 Workbench",
            onClick: () => setLab("rank4x6"),
          }}
        >
          For the $4\\times 6$ matrix in Examples 1 &amp; 5, RREF has $2$ leading $1$s, so{" "}
          <M>{String.raw`\operatorname{rank}(A) = 2`}</M>, <M>{String.raw`\operatorname{nullity}(A) = 6 - 2 = 4`}</M>, and{" "}
          <M>{String.raw`\operatorname{nullity}(A^T) = 4 - 2 = 2`}</M>.
        </Callout>
      </section>

      <section id="t49-ortho" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">The Four Fundamental Spaces &amp; Orthogonal Complements</h3>
        <Callout
          kind="theorem"
          tag="Theorem 4.9.7"
          title="Fundamental Orthogonal Complements"
          action={{
            label: "Explore in 3D",
            onClick: () => setLab("ortho3d"),
          }}
        >
          <Md>{`
For any $m \\times n$ matrix $A$:
- In $\\mathbb{R}^n$: $\\operatorname{row}(A)^\\perp = \\operatorname{null}(A)$ and $\\operatorname{null}(A)^\\perp = \\operatorname{row}(A)$.
- In $\\mathbb{R}^m$: $\\operatorname{col}(A)^\\perp = \\operatorname{null}(A^T)$ and $\\operatorname{null}(A^T)^\\perp = \\operatorname{col}(A)$.
          `}</Md>
        </Callout>
      </section>

      <section id="t49-equiv" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Equivalent Statements &amp; Consistency</h3>
        <Callout kind="theorem" tag="Theorems 4.9.8 & 4.9.9" title="Invertibility & Consistency">
          <Md>{`
For an $n\\times n$ matrix $A$, the following are equivalent to **$A$ is invertible**:
- $\\operatorname{rank}(A) = n$ and $\\operatorname{nullity}(A) = 0$
- The rows of $A$ form a basis for $\\mathbb{R}^n$, and the columns of $A$ form a basis for $\\mathbb{R}^n$
- $\\operatorname{row}(A)^\\perp = \\{\\mathbf{0}\\}$ and $\\operatorname{col}(A)^\\perp = \\{\\mathbf{0}\\}$.

For general $m\\times n$ systems, $A\\mathbf{x}=\\mathbf{b}$ is consistent iff $\\operatorname{rank}(A) = \\operatorname{rank}([A\\mid\\mathbf{b}])$.
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t49-check" items={CONCEPT_CHECKS_CH4["4.9"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "ortho3d", label: "Orthogonal Complements (3D)", badge: "Thm 4.9.7" },
          { id: "rank4x6", label: "Rank-Nullity & 4×6 (Ex. 1 & 5)", badge: "R⁶" },
        ]}
      />

      {lab === "ortho3d" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PillTabs
              value={sideView}
              onChange={setSideView}
              options={[
                { id: "domain", label: "Domain R³: row(A) ⟂ null(A)" },
                { id: "codomain", label: "Codomain R³: col(A) ⟂ null(Aᵀ)" },
              ]}
            />
            <PresetBar
              presets={[
                { id: "rank1", label: "Rank 1 (Line ⟂ Plane)" },
                { id: "rank2", label: "Rank 2 (Plane ⟂ Line)" },
              ]}
              onSelect={(id) =>
                setMat3((id === "rank1" ? ORTHO_3X3_PLANE : ORTHO_3X3_LINE).map((r) => [...r]))
              }
            />
          </div>

          <Scene3D extent={5} cameraPosition={[8, 6.5, 6]}>
            {/* Primary subspace (blue) */}
            {primarySpace.length === 1 && (
              <>
                <InfiniteLine3D point={[0, 0, 0]} dir={primarySpace[0]} color={palette.u} span={7} lineWidth={3.2} />
                <Arrow3D to={primarySpace[0]} color={palette.u} label={sideView === "domain" ? "row(A)" : "col(A)"} />
              </>
            )}
            {primarySpace.length === 2 && (
              <>
                <PlanePatch3D
                  point={[0, 0, 0]}
                  normal={cross(primarySpace[0], primarySpace[1])}
                  color={palette.u}
                  size={8}
                  opacity={0.32}
                />
                <Arrow3D to={primarySpace[0]} color={palette.u} label="b₁" />
                <Arrow3D to={primarySpace[1]} color={palette.u} label="b₂" />
              </>
            )}

            {/* Orthogonal complement (orange) */}
            {compSpace.length === 1 && (
              <>
                <InfiniteLine3D point={[0, 0, 0]} dir={compSpace[0]} color={palette.v} span={7} lineWidth={3.2} />
                <Arrow3D to={compSpace[0]} color={palette.v} label={sideView === "domain" ? "null(A)" : "null(Aᵀ)"} />
              </>
            )}
            {compSpace.length === 2 && (
              <>
                <PlanePatch3D
                  point={[0, 0, 0]}
                  normal={cross(compSpace[0], compSpace[1])}
                  color={palette.v}
                  size={8}
                  opacity={0.32}
                />
                <Arrow3D to={compSpace[0]} color={palette.v} label="n₁" />
                <Arrow3D to={compSpace[1]} color={palette.v} label="n₂" />
              </>
            )}
          </Scene3D>

          <div className="flex flex-wrap items-center gap-4 glass-tile rounded-2xl p-4 sm:p-5">
            <MatrixGridInput label="3×3 Matrix A" matrix={mat3} onChange={setMat3} />
            <div className="flex-1 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <MetricCard label={sideView === "domain" ? "dim row(A)" : "dim col(A)"} accent={palette.u}>
                  {primarySpace.length}
                </MetricCard>
                <MetricCard label={sideView === "domain" ? "dim null(A)" : "dim null(Aᵀ)"} accent={palette.v}>
                  {compSpace.length}
                </MetricCard>
              </div>
              <MetricCard label="Orthogonality check (u · v)" accent={palette.good}>
                {fmt(dotCheck, 4)} (dim sum = {primarySpace.length + compSpace.length} = 3)
              </MetricCard>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
          <div className="overflow-x-auto">
            <MatrixGridInput label={`Example 1 & 5 Matrix A (${rows46}×${cols46})`} matrix={mat46} onChange={setMat46} />
          </div>
          <div className="overflow-x-auto">
            <MatrixDisplay label="RREF(A)" matrix={R46} pivotCols={piv46} />
          </div>

          {/* Visual Rank-Nullity Bar */}
          <div className="space-y-1">
            <div className="flex justify-between font-sans text-xs font-semibold">
              <span style={{ color: palette.u }}>rank(A) = {r46}</span>
              <span className="text-slate-500">rank + nullity = {r46} + {n46} = {cols46} (n)</span>
              <span style={{ color: palette.v }}>nullity(A) = {n46}</span>
            </div>
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div style={{ width: `${(r46 / cols46) * 100}%`, background: palette.u }} />
              <div style={{ width: `${(n46 / cols46) * 100}%`, background: palette.v }} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <MetricCard label="dim row(A)" accent={palette.u}>
              {rowB46.length} (in R^{cols46})
            </MetricCard>
            <MetricCard label="dim null(A)" accent={palette.v}>
              {nullB46.length} (in R^{cols46})
            </MetricCard>
            <MetricCard label="dim col(A)" accent={palette.w}>
              {colB46.basis.length} (in R^{rows46})
            </MetricCard>
            <MetricCard label="dim null(Aᵀ)" accent={palette.r}>
              {lnullB46.length} (in R^{rows46})
            </MetricCard>
          </div>

          <div className="rounded-lg bg-stone-50 p-2.5 font-mono text-[11px] dark:bg-slate-950/60">
            <div className="font-sans font-bold text-[#1C1C1E]/75 dark:text-slate-300">Null Space Basis (dim {nullB46.length}):</div>
            {nullB46.map((v, i) => (
              <div key={i}>n_{i + 1} = {fmtVec(v, 1)}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
