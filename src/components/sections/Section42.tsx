"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4 } from "@/data/chapter4";
import { add, fmtVec, scale, type Vec2 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, InfiniteLine3D, PlanePatch3D, Point3D } from "@/components/three/Primitives3D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, Slider } from "@/components/ui/Controls";

type Subset2D = "line-origin" | "line-shifted" | "quadrant" | "axes-union";

export function useSection42() {
  const [lab, setLab] = useState<"geom2d" | "geom3d" | "alg">("geom2d");
  const [subset, setSubset] = useState<Subset2D>("line-origin");
  const [tU, setTU] = useState(2);
  const [tV, setTV] = useState(-1);
  const [k, setK] = useState(-1.5);
  const [sub3d, setSub3d] = useState<"plane" | "line">("plane");

  const palette = usePalette();

  // Compute sample vectors u, v inside the candidate subset W
  const getSamples = (): { u: Vec2; v: Vec2; inW: (p: Vec2) => boolean; desc: string } => {
    switch (subset) {
      case "line-origin":
        return {
          u: [tU, 0.5 * tU],
          v: [tV, 0.5 * tV],
          inW: (p) => Math.abs(p[1] - 0.5 * p[0]) < 1e-6,
          desc: "Line y = 0.5x through the origin",
        };
      case "line-shifted":
        return {
          u: [tU, 0.5 * tU + 2],
          v: [tV, 0.5 * tV + 2],
          inW: (p) => Math.abs(p[1] - (0.5 * p[0] + 2)) < 1e-6,
          desc: "Shifted line y = 0.5x + 2 (misses origin)",
        };
      case "quadrant":
        return {
          u: [Math.abs(tU) + 0.5, 2],
          v: [1.5, Math.abs(tV) + 0.5],
          inW: (p) => p[0] >= -1e-6 && p[1] >= -1e-6,
          desc: "First quadrant { (x, y) : x â‰¥ 0, y â‰¥ 0 }",
        };
      case "axes-union":
        return {
          u: [tU === 0 ? 2 : tU, 0],
          v: [0, tV === 0 ? 2 : tV],
          inW: (p) => Math.abs(p[0]) < 1e-6 || Math.abs(p[1]) < 1e-6,
          desc: "Union of x-axis and y-axis (xy = 0)",
        };
    }
  };

  const { u, v, inW, desc } = getSamples();
  const sum = add(u, v);
  const ku = scale(k, u);
  const hasZero = inW([0, 0]);
  const closedAdd = inW(sum);
  const closedMul = inW(ku);
  const isSubspace = subset === "line-origin";

  const leftPane = (
    <div>
      <section id="t42-test">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Subspaces &amp; The Subspace Test</h3>
        <Callout kind="theorem" tag="Theorem 4.2.1" title="The Subspace Test">
          <Md>{`
A nonempty subset $W$ of a vector space $V$ is a **subspace** of $V$ if and only if it is closed under the two vector space operations:
1. If $\\mathbf{u}, \\mathbf{v} \\in W$, then $\\mathbf{u} + \\mathbf{v} \\in W$.
2. If $k \\in \\mathbb{R}$ and $\\mathbf{u} \\in W$, then $k\\mathbf{u} \\in W$.

In particular, every subspace must contain the zero vector $\\mathbf{0}$ (take $k = 0$).
          `}</Md>
        </Callout>
      </section>

      <section id="t42-geom" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Subspaces of <M>{String.raw`\mathbb{R}^2`}</M> and <M>{String.raw`\mathbb{R}^3`}</M></h3>
        <Md>{`
- The only subspaces of $\\mathbb{R}^2$ are $\\{\\mathbf{0}\\}$, lines through the origin, and all of $\\mathbb{R}^2$.
- The only subspaces of $\\mathbb{R}^3$ are $\\{\\mathbf{0}\\}$, lines through the origin, planes through the origin, and all of $\\mathbb{R}^3$.
        `}</Md>
        <Callout kind="theorem" tag="Theorem 4.2.2" title="Intersections of Subspaces">
          The **intersection** of any collection of subspaces of $V$ is also a subspace of $V$. (By contrast, the *union* of two subspaces is rarely a subspace â€” try the union of the $x$- and $y$-axes in the sandbox!)
        </Callout>
      </section>

      <section id="t42-alg" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Subspaces of Matrices, Polynomials &amp; Solution Spaces</h3>
        <Callout
          kind="example"
          tag="Examples 11 & 12"
          title="Subspace Test in Mâ‚‚â‚‚ and Pâ‚‚"
          action={{ label: "Inspect Algebraic Examples", onClick: () => setLab("alg") }}
        >
          <Md>{`
- Matrices of the form $\\begin{bmatrix}x & 0\\\\ 2x & y\\end{bmatrix}$ form a **subspace** of $M_{22}$ (closed under $+$ and scalar multiplication).
- Matrices $A$ with $A\\begin{bmatrix}1\\\\2\\end{bmatrix} = \\begin{bmatrix}1\\\\-1\\end{bmatrix}$ are **not** a subspace (fails $\\mathbf{0} \\in W$).
- Polynomials $1 + ax - ax^2 \\in P_2$ are **not** a subspace (not closed under addition), whereas polynomials $p \\in P_2$ with $p(2) = 0$ **do** form a subspace of $P_2$.
          `}</Md>
        </Callout>

        <Callout
          kind="theorem"
          tag="Theorem 4.2.3"
          title="Solution Spaces of Homogeneous Systems"
          action={{
            label: "View 3D Solution Space",
            onClick: () => {
              setLab("geom3d");
              setSub3d("plane");
            },
          }}
        >
          The solution set of a homogeneous linear system <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M> of $m$ equations in $n$ unknowns is always a **subspace** of <M>{String.raw`\mathbb{R}^n`}</M>.
        </Callout>
      </section>

      <ConceptCheckList id="t42-check" items={CONCEPT_CHECKS_CH4["4.2"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "geom2d", label: "2D Closure Sandbox", badge: "2D" },
          { id: "geom3d", label: "3D Subspaces (Ex. 13)", badge: "3D" },
          { id: "alg", label: "Mâ‚‚â‚‚ & Pâ‚‚ Examples", badge: "Alg" },
        ]}
      />

      {lab === "geom2d" && (
        <>
          <PillTabs
            value={subset}
            onChange={setSubset}
            options={[
              { id: "line-origin", label: "y = Â½x (Subspace)" },
              { id: "line-shifted", label: "y = Â½x + 2" },
              { id: "quadrant", label: "First Quadrant" },
              { id: "axes-union", label: "x-axis âˆª y-axis" },
            ]}
          />

          <Canvas2D
            range={6}
            draw={(api) => {
              api.drawGrid();
              // Draw candidate set W
              if (subset === "line-origin") {
                api.drawInfiniteLine([0, 0], [2, 1], api.palette.accent, { width: 3 });
              } else if (subset === "line-shifted") {
                api.drawInfiniteLine([0, 2], [2, 1], api.palette.accent, { width: 3 });
              } else if (subset === "quadrant") {
                api.drawPolygon([[0, 0], [7, 0], [7, 7], [0, 7]], "rgba(99,102,241,0.14)");
              } else {
                api.drawInfiniteLine([0, 0], [1, 0], api.palette.accent, { width: 3 });
                api.drawInfiniteLine([0, 0], [0, 1], api.palette.accent, { width: 3 });
              }

              api.drawArrow([0, 0], u, api.palette.u, { width: 2.6, label: "u âˆˆ W" });
              api.drawArrow([0, 0], v, api.palette.v, { width: 2.6, label: "v âˆˆ W" });
              api.drawArrow([0, 0], sum, closedAdd ? api.palette.good : api.palette.bad, {
                width: 3,
                dashed: !closedAdd,
                label: closedAdd ? "u+v âˆˆ W" : "u+v âˆ‰ W!",
              });
              api.drawArrow([0, 0], ku, closedMul ? api.palette.w : api.palette.bad, {
                width: 2.5,
                dashed: !closedMul,
                label: closedMul ? "ku âˆˆ W" : "ku âˆ‰ W!",
              });
            }}
          />

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#1A1A1A]/85 dark:text-slate-300">{desc}</span>
              <span
                className={`rounded-md px-2.5 py-0.5 font-bold ${
                  isSubspace
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                }`}
              >
                {isSubspace ? "Subspace of RÂ²" : "NOT a Subspace"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Slider label="u position" value={tU} min={-3} max={3} step={0.5} onChange={setTU} color={palette.u} />
              <Slider label="v position" value={tV} min={-3} max={3} step={0.5} onChange={setTV} color={palette.v} />
              <Slider label="Scalar k" value={k} min={-2.5} max={2.5} step={0.5} onChange={setK} color={palette.r} />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <MetricCard label="0 âˆˆ W?" accent={hasZero ? palette.good : palette.bad}>
                {hasZero ? "Yes" : "No (fails)"}
              </MetricCard>
              <MetricCard label={`u+v = ${fmtVec(sum, 1)}`} accent={closedAdd ? palette.good : palette.bad}>
                {closedAdd ? "In W âœ“" : "Outside W âœ—"}
              </MetricCard>
              <MetricCard label={`ku = ${fmtVec(ku, 1)}`} accent={closedMul ? palette.good : palette.bad}>
                {closedMul ? "In W âœ“" : "Outside W âœ—"}
              </MetricCard>
            </div>
          </div>
        </>
      )}

      {lab === "geom3d" && (
        <>
          <PillTabs
            value={sub3d}
            onChange={setSub3d}
            options={[
              { id: "plane", label: "Plane through origin (x + 2y âˆ’ z = 0)" },
              { id: "line", label: "Line through origin (intersection of 2 planes)" },
            ]}
          />
          <Scene3D extent={5} cameraPosition={[8, 6.5, 6]}>
            {sub3d === "plane" ? (
              <>
                <PlanePatch3D point={[0, 0, 0]} normal={[1, 2, -1]} color={palette.u} size={7} opacity={0.34} />
                <Arrow3D to={[1, 0, 1]} color={palette.v} label="u" />
                <Arrow3D to={[0, 1, 2]} color={palette.w} label="v" />
                <Arrow3D to={[1, 1, 3]} color={palette.r} label="u + v" />
              </>
            ) : (
              <>
                <PlanePatch3D point={[0, 0, 0]} normal={[1, 1, 1]} color={palette.u} size={6} opacity={0.18} />
                <PlanePatch3D point={[0, 0, 0]} normal={[1, -1, 0]} color={palette.v} size={6} opacity={0.18} />
                <InfiniteLine3D point={[0, 0, 0]} dir={[1, 1, -2]} color={palette.r} span={6} lineWidth={3.5} />
                <Point3D pos={[0, 0, 0]} color={palette.r} label="0" />
              </>
            )}
          </Scene3D>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-[#1A1A1A]/75 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {sub3d === "plane"
              ? "Every homogeneous equation ax + by + cz = 0 defines a plane through the origin â€” closed under addition and scaling."
              : "By Theorem 4.2.2, the intersection of two planes through the origin is a line through the origin, which is also a subspace."}
          </div>
        </>
      )}

      {lab === "alg" && (
        <div className="space-y-3">
          <div className="glass-tile rounded-2xl p-4 sm:p-5">
            <div className="font-sans text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Example 11(a) â€” Subspace of Mâ‚‚â‚‚ (Passes)
            </div>
            <D>{String.raw`U = \left\{\begin{bmatrix}x & 0\\ 2x & y\end{bmatrix} : x, y \in \mathbb{R}\right\}`}</D>
            <p className="font-sans text-xs text-[#1A1A1A]/75 dark:text-slate-400">
              Sum of two matrices in <M>U</M> has top-right <M>0</M> and bottom-left <M>2(a+c)</M>; scalar multiples preserve both relations.
            </p>
          </div>
          <div className="glass-tile rounded-2xl p-4 sm:p-5">
            <div className="font-sans text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Example 11(b) â€” Non-Subspace of Mâ‚‚â‚‚ (Fails)
            </div>
            <D>{String.raw`W = \left\{A \in M_{22} : A\begin{bmatrix}1\\2\end{bmatrix} = \begin{bmatrix}1\\-1\end{bmatrix}\right\}`}</D>
            <p className="font-sans text-xs text-[#1A1A1A]/75 dark:text-slate-400">
              The zero matrix gives <M>{String.raw`\mathbf{0}(1,2)^T = (0,0)^T \ne (1,-1)^T`}</M>, so <M>{String.raw`\mathbf{0} \notin W`}</M>.
            </p>
          </div>
          <div className="glass-tile rounded-2xl p-4 sm:p-5">
            <div className="font-sans text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Example 12 â€” Subspace Test in Pâ‚‚
            </div>
            <D>{String.raw`U = \{1 + ax - ax^2\}\text{ (fails)},\qquad W = \{p \in P_2 : p(2) = 0\}\text{ (passes)}`}</D>
            <p className="font-sans text-xs text-[#1A1A1A]/75 dark:text-slate-400">
              In <M>U</M>, <M>(1+x-x^2)+(1+2x-2x^2) = 2+3x-3x^2 \notin U</M>. In <M>W</M>, <M>p(2)=0, q(2)=0 \implies (p+q)(2)=0</M> and <M>(kp)(2)=0</M>.
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
