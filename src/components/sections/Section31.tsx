"use client";

import { useState } from "react";
import { CONCEPT_CHECKS } from "@/data/chapter3";
import { add, fmt, fmtVec, negate, norm, scale, sub, type Vec2 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider, Toggle, VecInput } from "@/components/ui/Controls";

type Mode = "parallelogram" | "triangle" | "subtraction" | "scalar";

export function useSection31() {
  const [lab, setLab] = useState<"ops" | "points">("ops");
  const [mode, setMode] = useState<Mode>("parallelogram");
  const [w, setW] = useState<Vec2>([3, 2]);
  const [v, setV] = useState<Vec2>([-1, 3]);
  const [k, setK] = useState(1.5);
  const [snap, setSnap] = useState(true);

  const [p1, setP1] = useState<Vec2>([-2, 1]);
  const [p2, setP2] = useState<Vec2>([3, 4]);

  const palette = usePalette();
  const sum = add(w, v);
  const diff = sub(w, v);
  const negV = negate(v);
  const kv = scale(k, v);
  const p1p2 = sub(p2, p1);

  const leftPane = (
    <div>
      <section id="t31-geometric">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Geometric Vectors</h3>
        <Md>{`
Engineers and physicists represent quantities that have both *magnitude* and *direction* — such as velocity, force, and displacement — by directed line segments called **vectors**. A vector with initial point $A$ and terminal point $B$ is written $\\overrightarrow{AB}$.

Two vectors with the same length and direction are called **equivalent** (written $\\mathbf{v} = \\mathbf{w}$), regardless of where they are located in space. The **zero vector** $\\mathbf{0}$ has length $0$ and arbitrary direction.
        `}</Md>
      </section>

      <section id="t31-arithmetic" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Vector Addition &amp; Subtraction</h3>
        <Md>{`
Given vectors $\\mathbf{w}$ and $\\mathbf{v}$, their sum $\\mathbf{w} + \\mathbf{v}$ can be formed in two equivalent geometric ways:
- **Parallelogram Rule:** Place $\\mathbf{w}$ and $\\mathbf{v}$ with a common initial point; $\\mathbf{w} + \\mathbf{v}$ is the diagonal of the parallelogram they span.
- **Triangle Rule:** Translate $\\mathbf{v}$ so its initial point coincides with the terminal point of $\\mathbf{w}$; $\\mathbf{w} + \\mathbf{v}$ runs from the tail of $\\mathbf{w}$ to the tip of $\\mathbf{v}$.

The **negative** $-\\mathbf{v}$ has the same length as $\\mathbf{v}$ but opposite direction. **Vector subtraction** is defined by:
$$\\mathbf{w} - \\mathbf{v} = \\mathbf{w} + (-\\mathbf{v})$$
Geometrically, when $\\mathbf{w}$ and $\\mathbf{v}$ share an initial point, $\\mathbf{w} - \\mathbf{v}$ is the arrow from the terminal point of $\\mathbf{v}$ to the terminal point of $\\mathbf{w}$.
        `}</Md>
      </section>

      <section id="t31-scalar" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Scalar Multiplication</h3>
        <Md>{`
For a real scalar $k$ and nonzero vector $\\mathbf{v}$, the **scalar multiple** $k\\mathbf{v}$ has length $|k|\\,\\|\\mathbf{v}\\|$, pointing in the same direction as $\\mathbf{v}$ if $k > 0$ and the opposite direction if $k < 0$. If $k = 0$ or $\\mathbf{v} = \\mathbf{0}$, then $k\\mathbf{v} = \\mathbf{0}$. Vectors of the form $k\\mathbf{v}$ are **parallel** (or **collinear**) to $\\mathbf{v}$.
        `}</Md>
      </section>

      <section id="t31-coordinates" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Vectors in Coordinate Systems</h3>
        <Md>{`
Placing the initial point of $\\mathbf{v}$ at the origin of $\\mathbb{R}^2$ or $\\mathbb{R}^3$ identifies $\\mathbf{v}$ with its terminal coordinates $(v_1, v_2)$ or $(v_1, v_2, v_3)$, called the **components** of $\\mathbf{v}$. If a vector has initial point $P_1(x_1, y_1)$ and terminal point $P_2(x_2, y_2)$, then:
$$\\overrightarrow{P_1P_2} = (x_2 - x_1,\\ y_2 - y_1)$$
        `}</Md>
        <Callout
          kind="example"
          tag="Example 1"
          title="Finding the Components of a Vector"
          action={{
            label: "Explore in Visualizer",
            onClick: () => {
              setLab("points");
              setP1([-2, 1]);
              setP2([3, 4]);
            },
          }}
        >
          In <M>{String.raw`\mathbb{R}^3`}</M>, the vector from <M>P_1(2,-1,4)</M> to <M>P_2(7,5,-8)</M> is{" "}
          <M>{String.raw`\overrightarrow{P_1P_2} = (7-2,\ 5-(-1),\ -8-4) = (5, 6, -12)`}</M>.
        </Callout>
      </section>

      <section id="t31-rn" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Vectors in <M>{String.raw`\mathbb{R}^n`}</M></h3>
        <Callout kind="definition" title="Euclidean n-Space and Vector Operations">
          <Md>{`
$\\mathbb{R}^n$ is the set of all ordered $n$-tuples $\\mathbf{v} = (v_1, v_2, \\dots, v_n)$ of real numbers. Two vectors are equal iff all corresponding components are equal. Operations act componentwise:
$$\\mathbf{v} + \\mathbf{w} = (v_1+w_1, \\dots, v_n+w_n), \\qquad k\\mathbf{v} = (kv_1, \\dots, kv_n)$$
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 3"
          title="Algebraic Operations Using Components"
          action={{
            label: "Load 2D Analogy",
            onClick: () => {
              setLab("ops");
              setMode("subtraction");
              setW([4, 2]);
              setV([1, -3]);
            },
          }}
        >
          If <M>{String.raw`\mathbf{v}=(1,-3,2)`}</M> and <M>{String.raw`\mathbf{w}=(4,2,1)`}</M>, then{" "}
          <M>{String.raw`\mathbf{v}+\mathbf{w}=(5,-1,3)`}</M>, <M>{String.raw`2\mathbf{v}=(2,-6,4)`}</M>,{" "}
          <M>{String.raw`-\mathbf{w}=(-4,-2,-1)`}</M>, and <M>{String.raw`\mathbf{v}-\mathbf{w}=(-3,-5,1)`}</M>.
        </Callout>
      </section>

      <section id="t31-properties" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Properties &amp; Linear Combinations</h3>
        <Callout kind="theorem" tag="Theorem 3.1.1" title="Properties of Vector Operations">
          <Md>{`
For all $\\mathbf{u}, \\mathbf{v}, \\mathbf{w} \\in \\mathbb{R}^n$ and scalars $k, m$:
1. $\\mathbf{u} + \\mathbf{v} = \\mathbf{v} + \\mathbf{u}$ and $(\\mathbf{u} + \\mathbf{v}) + \\mathbf{w} = \\mathbf{u} + (\\mathbf{v} + \\mathbf{w})$
2. $\\mathbf{u} + \\mathbf{0} = \\mathbf{u}$ and $\\mathbf{u} + (-\\mathbf{u}) = \\mathbf{0}$
3. $k(\\mathbf{u} + \\mathbf{v}) = k\\mathbf{u} + k\\mathbf{v}$ and $(k + m)\\mathbf{u} = k\\mathbf{u} + m\\mathbf{u}$
4. $k(m\\mathbf{u}) = (km)\\mathbf{u}$ and $1\\mathbf{u} = \\mathbf{u}$
          `}</Md>
        </Callout>
        <Md>{`
A vector $\\mathbf{w}$ is a **linear combination** of $\\mathbf{v}_1, \\dots, \\mathbf{v}_r$ if it can be expressed as $\\mathbf{w} = k_1\\mathbf{v}_1 + k_2\\mathbf{v}_2 + \\cdots + k_r\\mathbf{v}_r$ for scalars $k_1, \\dots, k_r$.
        `}</Md>
      </section>

      <ConceptCheckList id="t31-check" items={CONCEPT_CHECKS["3.1"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PillTabs
          value={lab}
          onChange={setLab}
          options={[
            { id: "ops", label: "Vector Arithmetic", badge: "2D" },
            { id: "points", label: "Two-Point Vector", badge: "2D" },
          ]}
        />
        <Toggle label="Snap to grid (0.5)" checked={snap} onChange={setSnap} />
      </div>

      {lab === "ops" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PillTabs
              value={mode}
              onChange={setMode}
              options={[
                { id: "parallelogram", label: "Parallelogram" },
                { id: "triangle", label: "Triangle" },
                { id: "subtraction", label: "Subtraction (w − v)" },
                { id: "scalar", label: "Scalar (kv)" },
              ]}
            />
          </div>

          <Canvas2D
            range={7}
            snap={snap}
            handles={
              mode === "scalar"
                ? [{ id: "v", pos: v, color: palette.v, label: "v" }]
                : [
                    { id: "w", pos: w, color: palette.u, label: "w" },
                    { id: "v", pos: v, color: palette.v, label: "v" },
                  ]
            }
            onDrag={(id, pos) => {
              if (id === "w") setW(pos);
              if (id === "v") setV(pos);
            }}
            draw={(api) => {
              api.drawGrid();
              if (mode === "parallelogram") {
                api.drawPolygon([[0, 0], w, sum, v], api.palette.fill);
                api.drawSegment(w, sum, api.palette.v, { dashed: true, width: 1.5 });
                api.drawSegment(v, sum, api.palette.u, { dashed: true, width: 1.5 });
                api.drawArrow([0, 0], w, api.palette.u, { label: "w" });
                api.drawArrow([0, 0], v, api.palette.v, { label: "v" });
                api.drawArrow([0, 0], sum, api.palette.r, { width: 3, label: "w + v" });
              } else if (mode === "triangle") {
                api.drawArrow([0, 0], w, api.palette.u, { label: "w" });
                api.drawArrow(w, sum, api.palette.v, { label: "v (translated)" });
                api.drawArrow([0, 0], v, api.palette.v, { dashed: true, width: 1.4 });
                api.drawArrow([0, 0], sum, api.palette.r, { width: 3, label: "w + v" });
              } else if (mode === "subtraction") {
                // Parallelogram method: w + (-v)
                api.drawPolygon([[0, 0], w, diff, negV], "rgba(147, 51, 234, 0.08)");
                api.drawSegment(w, diff, api.palette.v, { dashed: true, width: 1.3 });
                api.drawSegment(negV, diff, api.palette.u, { dashed: true, width: 1.3 });
                api.drawArrow([0, 0], w, api.palette.u, { label: "w" });
                api.drawArrow([0, 0], v, api.palette.v, { label: "v" });
                api.drawArrow([0, 0], negV, api.palette.muted, { dashed: true, width: 2, label: "−v" });
                api.drawArrow([0, 0], diff, api.palette.r, { width: 3, label: "w + (−v)" });
                // Direct terminal-to-terminal arrow from v to w
                api.drawArrow(v, w, api.palette.w, { width: 2.8, label: "w − v (direct)" });
              } else {
                api.drawInfiniteLine([0, 0], v, api.palette.gridMajor, { dashed: true, width: 1.4 });
                api.drawArrow([0, 0], kv, api.palette.r, { width: 3.2, label: `${fmt(k, 2)}v` });
                api.drawArrow([0, 0], v, api.palette.v, { width: 2.2, label: "v" });
              }
            }}
          />

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {mode !== "scalar" && <VecInput label="w =" value={w} onChange={setW} color={palette.u} step={0.5} min={-6} max={6} />}
              <VecInput label="v =" value={v} onChange={setV} color={palette.v} step={0.5} min={-6} max={6} />
            </div>

            {mode === "scalar" && (
              <Slider
                label="Scalar k ∈ [−3, 3]"
                value={k}
                min={-3}
                max={3}
                step={0.1}
                onChange={setK}
                color={palette.r}
              />
            )}

            <PresetBar
              presets={[
                { id: "default", label: "Standard" },
                { id: "ortho", label: "Perpendicular" },
                { id: "opp", label: "Opposite (w = −v)" },
              ]}
              onSelect={(id) => {
                if (id === "default") {
                  setW([3, 2]);
                  setV([-1, 3]);
                  setK(1.5);
                } else if (id === "ortho") {
                  setW([3, 1]);
                  setV([-1, 3]);
                } else {
                  setW([3, 2]);
                  setV([-3, -2]);
                  setK(-1);
                }
              }}
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {mode === "scalar" ? (
                <>
                  <MetricCard label="k · v" accent={palette.r}>
                    {fmtVec(kv)}
                  </MetricCard>
                  <MetricCard label="||v||">{fmt(norm(v), 3)}</MetricCard>
                  <MetricCard label="||kv|| = |k| ||v||" accent={palette.r}>
                    {fmt(norm(kv), 3)}
                  </MetricCard>
                </>
              ) : mode === "subtraction" ? (
                <>
                  <MetricCard label="w − v = w + (−v)" accent={palette.r}>
                    {fmtVec(diff)}
                  </MetricCard>
                  <MetricCard label="−v">{fmtVec(negV)}</MetricCard>
                  <MetricCard label="||w − v||" accent={palette.w}>
                    {fmt(norm(diff), 3)}
                  </MetricCard>
                </>
              ) : (
                <>
                  <MetricCard label="w + v" accent={palette.r}>
                    {fmtVec(sum)}
                  </MetricCard>
                  <MetricCard label="||w|| / ||v||">
                    {fmt(norm(w), 2)} / {fmt(norm(v), 2)}
                  </MetricCard>
                  <MetricCard label="||w + v||" accent={palette.r}>
                    {fmt(norm(sum), 3)}
                  </MetricCard>
                </>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          <Canvas2D
            range={7}
            snap={snap}
            handles={[
              { id: "p1", pos: p1, color: palette.u, label: "P₁" },
              { id: "p2", pos: p2, color: palette.v, label: "P₂" },
            ]}
            onDrag={(id, pos) => {
              if (id === "p1") setP1(pos);
              if (id === "p2") setP2(pos);
            }}
            draw={(api) => {
              api.drawGrid();
              api.drawArrow([0, 0], p1, api.palette.muted, { dashed: true, width: 1.5 });
              api.drawArrow([0, 0], p2, api.palette.muted, { dashed: true, width: 1.5 });
              api.drawArrow(p1, p2, api.palette.r, { width: 3, label: "P₁P₂" });
              api.drawArrow([0, 0], p1p2, api.palette.w, { width: 2.5, dashed: true, label: "equivalent at origin" });
              api.drawPoint(p1, api.palette.u, { label: `P₁${fmtVec(p1, 1)}` });
              api.drawPoint(p2, api.palette.v, { label: `P₂${fmtVec(p2, 1)}` });
            }}
          />
          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap gap-3">
              <VecInput label="P₁ =" value={p1} onChange={setP1} color={palette.u} step={0.5} min={-6} max={6} />
              <VecInput label="P₂ =" value={p2} onChange={setP2} color={palette.v} step={0.5} min={-6} max={6} />
            </div>
            <D>{String.raw`\overrightarrow{P_1P_2} = (${fmt(p2[0])}-(${fmt(p1[0])}),\ ${fmt(p2[1])}-(${fmt(p1[1])})) = (${fmt(p1p2[0])},\ ${fmt(p1p2[1])})`}</D>
          </div>
        </>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
