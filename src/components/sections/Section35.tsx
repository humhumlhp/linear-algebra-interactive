"use client";

import { useState } from "react";
import { CONCEPT_CHECKS, CROSS_PRESETS, TRIANGLE_PRESET, TRIPLE_PRESETS } from "@/data/chapter3";
import {
  areCoplanar,
  cross,
  dot,
  fmt,
  fmtVec,
  lagrangeIdentity,
  norm,
  parallelepipedVolume,
  parallelogramArea,
  scalarTripleProduct,
  sub,
  triangleArea,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, Parallelepiped3D, Parallelogram3D, Point3D, Triangle3D } from "@/components/three/Primitives3D";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, VecInput } from "@/components/ui/Controls";

function CyclicDiagram() {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-stone-50/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
      <svg viewBox="0 0 110 96" className="h-20 w-24 shrink-0" aria-label="Cyclic unit vector cross product diagram">
        <defs>
          <marker id="cyc-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="currentColor" className="text-indigo-500" />
          </marker>
        </defs>
        <path
          d="M 55 18 A 30 30 0 0 1 83 58"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-indigo-500"
          markerEnd="url(#cyc-arrow)"
        />
        <path
          d="M 75 72 A 30 30 0 0 1 35 72"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-indigo-500"
          markerEnd="url(#cyc-arrow)"
        />
        <path
          d="M 27 58 A 30 30 0 0 1 48 19"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-indigo-500"
          markerEnd="url(#cyc-arrow)"
        />
        <text x="55" y="14" textAnchor="middle" className="fill-rose-500 font-serif text-sm font-bold">
          i
        </text>
        <text x="92" y="74" textAnchor="middle" className="fill-emerald-500 font-serif text-sm font-bold">
          j
        </text>
        <text x="18" y="74" textAnchor="middle" className="fill-blue-500 font-serif text-sm font-bold">
          k
        </text>
      </svg>
      <div className="space-y-1 font-sans text-xs">
        <div className="font-bold text-[#1C1C1E] dark:text-slate-200">Cyclic Unit Vectors (Right-Hand Rule)</div>
        <div className="text-[#1C1C1E]/75 dark:text-slate-400">
          <M>{String.raw`\mathbf{i}\times\mathbf{j}=\mathbf{k},\quad \mathbf{j}\times\mathbf{k}=\mathbf{i},\quad \mathbf{k}\times\mathbf{i}=\mathbf{j}`}</M>
        </div>
        <div className="text-[11px] text-slate-500">Reversing order negates the result (e.g. <M>{String.raw`\mathbf{j}\times\mathbf{i}=-\mathbf{k}`}</M>).</div>
      </div>
    </div>
  );
}

export function useSection35() {
  const [lab, setLab] = useState<"cross" | "triangle" | "triple">("cross");

  // Cross product sandbox (Example 1 & 2 default)
  const [u, setU] = useState<Vec3>(CROSS_PRESETS.ex1.u);
  const [v, setV] = useState<Vec3>(CROSS_PRESETS.ex1.v);

  // Triangle area (Example 4 default)
  const [p1, setP1] = useState<Vec3>(TRIANGLE_PRESET.p1);
  const [p2, setP2] = useState<Vec3>(TRIANGLE_PRESET.p2);
  const [p3, setP3] = useState<Vec3>(TRIANGLE_PRESET.p3);

  // Scalar triple product (Example 5 default)
  const [tu, setTu] = useState<Vec3>(TRIPLE_PRESETS.ex5.u);
  const [tv, setTv] = useState<Vec3>(TRIPLE_PRESETS.ex5.v);
  const [tw, setTw] = useState<Vec3>(TRIPLE_PRESETS.ex5.w);

  const palette = usePalette();

  // Derived cross product values
  const uv = cross(u, v);
  const areaParallelogram = parallelogramArea(u, v);
  const lagrange = lagrangeIdentity(u, v);

  // Derived triangle values
  const e1 = sub(p2, p1);
  const e2 = sub(p3, p1);
  const triCross = cross(e1, e2);
  const triArea = triangleArea(p1, p2, p3);

  // Derived triple product values
  const stp = scalarTripleProduct(tu, tv, tw);
  const vol = parallelepipedVolume(tu, tv, tw);
  const coplanar = areCoplanar(tu, tv, tw, 1e-6);

  const leftPane = (
    <div>
      <section id="t35-definition">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Definition of the Cross Product</h3>
        <Md>{`
For $\\mathbf{u} = (u_1, u_2, u_3)$ and $\\mathbf{v} = (v_1, v_2, v_3)$ in $\\mathbb{R}^3$, the **cross product** $\\mathbf{u} \\times \\mathbf{v}$ is the vector defined symbolically by the $3\\times 3$ determinant:
$$\\mathbf{u} \\times \\mathbf{v} = \\begin{vmatrix}\\mathbf{i} & \\mathbf{j} & \\mathbf{k}\\\\ u_1 & u_2 & u_3\\\\ v_1 & v_2 & v_3\\end{vmatrix} = (u_2v_3 - u_3v_2,\\; u_3v_1 - u_1v_3,\\; u_1v_2 - u_2v_1)$$
        `}</Md>
        <Callout
          kind="example"
          tag="Examples 1 & 2"
          title="Computing u × v and Checking Orthogonality"
          action={{
            label: "Load in 3D Sandbox",
            onClick: () => {
              setLab("cross");
              setU(CROSS_PRESETS.ex1.u);
              setV(CROSS_PRESETS.ex1.v);
            },
          }}
        >
          <Md>{`
For $\\mathbf{u} = (1, 2, -2)$ and $\\mathbf{v} = (3, 0, 1)$, we get $\\mathbf{u} \\times \\mathbf{v} = (2, -7, -6)$. Checking orthogonality:
$$\\mathbf{u}\\cdot(\\mathbf{u}\\times\\mathbf{v}) = 2 - 14 + 12 = 0, \\qquad \\mathbf{v}\\cdot(\\mathbf{u}\\times\\mathbf{v}) = 6 + 0 - 6 = 0$$
          `}</Md>
        </Callout>
      </section>

      <section id="t35-properties" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Relationships &amp; Properties</h3>
        <Callout kind="theorem" tag="Theorems 3.5.1 & 3.5.2" title="Orthogonality, Lagrange's Identity & Anticommutativity">
          <Md>{`
- $\\mathbf{u} \\cdot (\\mathbf{u} \\times \\mathbf{v}) = 0$ and $\\mathbf{v} \\cdot (\\mathbf{u} \\times \\mathbf{v}) = 0$.
- **Lagrange's Identity:** $\\|\\mathbf{u} \\times \\mathbf{v}\\|^2 = \\|\\mathbf{u}\\|^2\\|\\mathbf{v}\\|^2 - (\\mathbf{u}\\cdot\\mathbf{v})^2$.
- **Anticommutativity:** $\\mathbf{u} \\times \\mathbf{v} = -(\\mathbf{v} \\times \\mathbf{u})$, and $\\mathbf{u} \\times \\mathbf{u} = \\mathbf{0}$.
          `}</Md>
        </Callout>
      </section>

      <section id="t35-unit" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Standard Unit Vectors</h3>
        <Md>{`
The standard basis vectors satisfy the cyclic right-hand rule $\\mathbf{i}\\times\\mathbf{j}=\\mathbf{k}$, $\\mathbf{j}\\times\\mathbf{k}=\\mathbf{i}$, $\\mathbf{k}\\times\\mathbf{i}=\\mathbf{j}$. Note that the cross product is **not associative**: $\\mathbf{i}\\times(\\mathbf{j}\\times\\mathbf{j}) = \\mathbf{0} \\ne (\\mathbf{i}\\times\\mathbf{j})\\times\\mathbf{j} = -\\mathbf{i}$.
        `}</Md>
      </section>

      <section id="t35-geometry" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Geometric Interpretation &amp; Area</h3>
        <Callout kind="theorem" tag="Theorem 3.5.3" title="Area of a Parallelogram">
          <Md>{`
If $\\mathbf{u}$ and $\\mathbf{v}$ are vectors in $\\mathbb{R}^3$ with angle $\\theta$, then $\\|\\mathbf{u}\\times\\mathbf{v}\\| = \\|\\mathbf{u}\\|\\|\\mathbf{v}\\|\\sin\\theta$, which equals the **area of the parallelogram** determined by $\\mathbf{u}$ and $\\mathbf{v}$. The direction of $\\mathbf{u}\\times\\mathbf{v}$ follows the **right-hand rule** (curling fingers from $\\mathbf{u}$ toward $\\mathbf{v}$).
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 4"
          title="Area of a Triangle in R³"
          action={{
            label: "Open Triangle Area Lab",
            onClick: () => {
              setLab("triangle");
              setP1(TRIANGLE_PRESET.p1);
              setP2(TRIANGLE_PRESET.p2);
              setP3(TRIANGLE_PRESET.p3);
            },
          }}
        >
          For <M>P_1(2, 2, 0)</M>, <M>P_2(-1, 0, 2)</M>, <M>P_3(0, 4, 3)</M>:{" "}
          <M>{String.raw`\overrightarrow{P_1P_2}=(-3,-2,2)`}</M> and{" "}
          <M>{String.raw`\overrightarrow{P_1P_3}=(-2,2,3)`}</M>, so{" "}
          <M>{String.raw`\text{Area} = \tfrac12\|(-10,5,-10)\| = \tfrac{15}{2}`}</M>.
        </Callout>
      </section>

      <section id="t35-triple" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Scalar Triple Product &amp; Coplanarity</h3>
        <Callout kind="theorem" tag="Theorems 3.5.4 & 3.5.5" title="Parallelepiped Volume & Coplanarity">
          <Md>{`
The **scalar triple product** is the scalar $\\mathbf{u}\\cdot(\\mathbf{v}\\times\\mathbf{w}) = \\det\\begin{bmatrix}u_1&u_2&u_3\\\\v_1&v_2&v_3\\\\w_1&w_2&w_3\\end{bmatrix}$.
- Its absolute value $|\\mathbf{u}\\cdot(\\mathbf{v}\\times\\mathbf{w})|$ is the **volume of the parallelepiped** determined by $\\mathbf{u}, \\mathbf{v}, \\mathbf{w}$.
- $\\mathbf{u}, \\mathbf{v}, \\mathbf{w}$ are **coplanar** if and only if $\\mathbf{u}\\cdot(\\mathbf{v}\\times\\mathbf{w}) = 0$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 5"
          title="Calculating a Scalar Triple Product"
          action={{
            label: "Load Example 5 (3D)",
            onClick: () => {
              setLab("triple");
              setTu(TRIPLE_PRESETS.ex5.u);
              setTv(TRIPLE_PRESETS.ex5.v);
              setTw(TRIPLE_PRESETS.ex5.w);
            },
          }}
        >
          For <M>{String.raw`\mathbf{u}=(3,-2,-5)`}</M>, <M>{String.raw`\mathbf{v}=(1,4,-4)`}</M>,{" "}
          <M>{String.raw`\mathbf{w}=(0,3,2)`}</M>: <M>{String.raw`\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = 49`}</M>.
        </Callout>
      </section>

      <ConceptCheckList id="t35-check" items={CONCEPT_CHECKS["3.5"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "cross", label: "Cross Product", badge: "3D" },
          { id: "triangle", label: "Triangle Area (Ex. 4)", badge: "3D" },
          { id: "triple", label: "Triple Product & Volume", badge: "3D" },
        ]}
      />

      {lab === "cross" && (
        <>
          <Scene3D extent={8} cameraPosition={[11, 9, 9]}>
            <Parallelogram3D u={u} v={v} color={palette.accent} opacity={0.32} />
            <Arrow3D to={u} color={palette.u} label="u" />
            <Arrow3D to={v} color={palette.v} label="v" />
            <Arrow3D to={uv} color={palette.r} label="u × v (RHR)" radius={0.06} />
          </Scene3D>

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap gap-3">
              <VecInput label="u =" value={u} onChange={setU} color={palette.u} min={-6} max={6} />
              <VecInput label="v =" value={v} onChange={setV} color={palette.v} min={-6} max={6} />
            </div>

            <PresetBar
              presets={Object.entries(CROSS_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
              onSelect={(id) => {
                const p = CROSS_PRESETS[id as keyof typeof CROSS_PRESETS];
                setU(p.u);
                setV(p.v);
              }}
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <MetricCard label="u × v" accent={palette.r}>
                {fmtVec(uv, 2)}
              </MetricCard>
              <MetricCard label="Area = ||u × v||" accent={palette.accent}>
                {fmt(areaParallelogram, 3)}
              </MetricCard>
              <MetricCard label="u·(u×v) / v·(u×v)" accent={palette.w}>
                {fmt(dot(u, uv), 2)} / {fmt(dot(v, uv), 2)}
              </MetricCard>
            </div>

            <div className="rounded-lg bg-indigo-50/70 px-3 py-2 text-xs text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-200">
              <strong>Lagrange&apos;s Identity:</strong>{" "}
              <M>{String.raw`\|\mathbf{u}\times\mathbf{v}\|^2 = ${fmt(lagrange.lhs, 2)} = \|\mathbf{u}\|^2\|\mathbf{v}\|^2 - (\mathbf{u}\cdot\mathbf{v})^2 = ${fmt(lagrange.rhs, 2)}`}</M>
            </div>

            <CyclicDiagram />
          </div>
        </>
      )}

      {lab === "triangle" && (
        <>
          <Scene3D extent={5} cameraPosition={[8, 7, 6]}>
            <Triangle3D p1={p1} p2={p2} p3={p3} color={palette.w} opacity={0.38} />
            <Point3D pos={p1} color={palette.u} label={`P₁${fmtVec(p1, 0)}`} />
            <Point3D pos={p2} color={palette.v} label={`P₂${fmtVec(p2, 0)}`} />
            <Point3D pos={p3} color={palette.r} label={`P₃${fmtVec(p3, 0)}`} />
            <Arrow3D from={p1} to={p2} color={palette.u} label="P₁P₂" />
            <Arrow3D from={p1} to={p3} color={palette.v} label="P₁P₃" />
          </Scene3D>

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="space-y-1.5">
              <VecInput label="P₁ =" value={p1} onChange={setP1} color={palette.u} min={-5} max={5} />
              <VecInput label="P₂ =" value={p2} onChange={setP2} color={palette.v} min={-5} max={5} />
              <VecInput label="P₃ =" value={p3} onChange={setP3} color={palette.r} min={-5} max={5} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <MetricCard label="P₁P₂ × P₁P₃" accent={palette.accent}>
                {fmtVec(triCross, 1)} (norm {fmt(norm(triCross), 2)})
              </MetricCard>
              <MetricCard label="Triangle Area = ½||P₁P₂ × P₁P₃||" accent={palette.w}>
                {Math.abs(triArea - 7.5) < 1e-6 ? "15/2 = 7.5" : fmt(triArea, 3)}
              </MetricCard>
            </div>
          </div>
        </>
      )}

      {lab === "triple" && (
        <>
          <Scene3D extent={7} cameraPosition={[11, 9, 8]}>
            <Parallelepiped3D u={tu} v={tv} w={tw} color={coplanar ? palette.warn : palette.accent} opacity={coplanar ? 0.35 : 0.2} />
            <Arrow3D to={tu} color={palette.u} label="u" />
            <Arrow3D to={tv} color={palette.v} label="v" />
            <Arrow3D to={tw} color={palette.w} label="w" />
          </Scene3D>

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="space-y-1.5">
              <VecInput label="u =" value={tu} onChange={setTu} color={palette.u} min={-6} max={6} />
              <VecInput label="v =" value={tv} onChange={setTv} color={palette.v} min={-6} max={6} />
              <VecInput label="w =" value={tw} onChange={setTw} color={palette.w} min={-6} max={6} />
            </div>

            <PresetBar
              presets={Object.entries(TRIPLE_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
              onSelect={(id) => {
                const p = TRIPLE_PRESETS[id as keyof typeof TRIPLE_PRESETS];
                setTu(p.u);
                setTv(p.v);
                setTw(p.w);
              }}
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <MetricCard label="u · (v × w) = det" accent={coplanar ? palette.warn : palette.r}>
                {fmt(stp, 2)}
              </MetricCard>
              <MetricCard label="Volume = |det|" accent={palette.accent}>
                {fmt(vol, 2)}
              </MetricCard>
              <MetricCard label="Coplanar?" accent={coplanar ? palette.warn : palette.w}>
                {coplanar ? "YES (det = 0)" : "No (3D volume)"}
              </MetricCard>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
