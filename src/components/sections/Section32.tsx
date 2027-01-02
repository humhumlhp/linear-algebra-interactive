"use client";

import { useState } from "react";
import { CONCEPT_CHECKS, RN_PRESETS } from "@/data/chapter3";
import {
  angleBetween,
  classifyAngle,
  distance,
  dot,
  fmt,
  fmtVec,
  norm,
  normSquared,
  radToDeg,
  sqrtLatex,
  sub,
  type Vec2,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { Scene3D } from "@/components/three/Scene3D";
import { AngleArc3D, Arrow3D, Segment3D, WireCube3D } from "@/components/three/Primitives3D";
import { Inline, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Toggle, VecInput } from "@/components/ui/Controls";

export function useSection32() {
  const [lab, setLab] = useState<"norm-angle" | "rn" | "cube">("norm-angle");
  const [u2, setU2] = useState<Vec2>([4, 2]);
  const [v2, setV2] = useState<Vec2>([1, 3.5]);
  const [snap, setSnap] = useState(true);
  const [showPyth, setShowPyth] = useState(true);
  const [showDist, setShowDist] = useState(true);

  const [presetId, setPresetId] = useState<string>(RN_PRESETS[0].id);
  const [cubeAltDiag, setCubeAltDiag] = useState(false);

  const palette = usePalette();
  const activePreset = RN_PRESETS.find((p) => p.id === presetId) ?? RN_PRESETS[0];

  const dot2 = dot(u2, v2);
  const theta2 = angleBetween(u2, v2);
  const angleClass = classifyAngle(u2, v2, 1e-2);
  const dist2 = distance(u2, v2);

  // Cube challenge (Ex. 24): side k = 3 for clean 3D view
  const side = 3;
  const cubeD: Vec3 = [side, side, side];
  const cubeEdge: Vec3 = [side, 0, 0];
  const cubeFaceV: Vec3 = cubeAltDiag ? [side, -side, 0] : [side, side, 0];
  const cubeOriginV: Vec3 = cubeAltDiag ? [0, side, 0] : [0, 0, 0];
  const angleDEdge = radToDeg(angleBetween(cubeD, cubeEdge));
  const angleDFace = radToDeg(angleBetween(cubeD, cubeFaceV));

  const badgeStyle =
    angleClass === "acute"
      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
      : angleClass === "obtuse"
        ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
        : angleClass === "orthogonal"
          ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
          : "bg-slate-200 text-[#1A1A1A]/85 dark:bg-slate-800 dark:text-slate-300";

  const leftPane = (
    <div>
      <section id="t32-norm">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Norm of a Vector</h3>
        <Md>{`
By the Theorem of Pythagoras, the length â€” or **norm** â€” of $\\mathbf{v} = (v_1, v_2, \\dots, v_n)$ in $\\mathbb{R}^n$ is:
$$\\|\\mathbf{v}\\| = \\sqrt{v_1^2 + v_2^2 + \\cdots + v_n^2}$$
        `}</Md>
        <Callout kind="theorem" tag="Theorem 3.2.1" title="Properties of the Norm">
          <Md>{`
For any vector $\\mathbf{v} \\in \\mathbb{R}^n$ and scalar $k$:
1. $\\|\\mathbf{v}\\| \\ge 0$, and $\\|\\mathbf{v}\\| = 0 \\iff \\mathbf{v} = \\mathbf{0}$.
2. $\\|k\\mathbf{v}\\| = |k|\\,\\|\\mathbf{v}\\|$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 1"
          title="Calculating Norms in RÂ³ and Râ´"
          action={{
            label: "Load in Visualizer",
            onClick: () => {
              setLab("rn");
              setPresetId("ex1-r3");
            },
          }}
        >
          <Md>{`
- For $\\mathbf{v} = (-3, 2, 1) \\in \\mathbb{R}^3$: $\\|\\mathbf{v}\\| = \\sqrt{(-3)^2 + 2^2 + 1^2} = \\sqrt{14}$.
- For $\\mathbf{v} = (2, -1, 3, -5) \\in \\mathbb{R}^4$: $\\|\\mathbf{v}\\| = \\sqrt{4 + 1 + 9 + 25} = \\sqrt{39}$.
          `}</Md>
        </Callout>
      </section>

      <section id="t32-unit" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Unit Vectors &amp; Normalization</h3>
        <Md>{`
A vector of norm $1$ is a **unit vector**. Dividing any nonzero vector $\\mathbf{v}$ by its norm produces a unit vector in the same direction:
$$\\mathbf{u} = \\frac{1}{\\|\\mathbf{v}\\|}\\mathbf{v}$$
The **standard unit vectors** are $\\mathbf{i}=(1,0,0),\\ \\mathbf{j}=(0,1,0),\\ \\mathbf{k}=(0,0,1)$ in $\\mathbb{R}^3$, and $\\mathbf{e}_1, \\dots, \\mathbf{e}_n$ in $\\mathbb{R}^n$.
        `}</Md>
      </section>

      <section id="t32-distance" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Distance in <M>{String.raw`\mathbb{R}^n`}</M></h3>
        <Md>{`
The **Euclidean distance** between $\\mathbf{u}$ and $\\mathbf{v}$ in $\\mathbb{R}^n$ is the length of their difference:
$$d(\\mathbf{u}, \\mathbf{v}) = \\|\\mathbf{u} - \\mathbf{v}\\| = \\sqrt{(u_1-v_1)^2 + (u_2-v_2)^2 + \\cdots + (u_n-v_n)^2}$$
        `}</Md>
        <Callout
          kind="example"
          tag="Example 4"
          title="Distance in Râ´"
          action={{
            label: "Load Example 4",
            onClick: () => {
              setLab("rn");
              setPresetId("ex4-dist");
            },
          }}
        >
          For <M>{String.raw`\mathbf{u} = (1, 3, -2, 7)`}</M> and <M>{String.raw`\mathbf{v} = (0, 7, 2, 2)`}</M>:{" "}
          <M>{String.raw`d(\mathbf{u},\mathbf{v}) = \sqrt{(1-0)^2 + (3-7)^2 + (-2-2)^2 + (7-2)^2} = \sqrt{58}`}</M>.
        </Callout>
      </section>

      <section id="t32-dot" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Dot Product &amp; Angle</h3>
        <Callout kind="definition" title="Euclidean Dot Product">
          <Md>{`
For $\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^n$, the **dot product** (Euclidean inner product) is:
$$\\mathbf{u}\\cdot\\mathbf{v} = u_1v_1 + u_2v_2 + \\cdots + u_nv_n = \\|\\mathbf{u}\\|\\,\\|\\mathbf{v}\\|\\cos\\theta$$
where $\\theta \\in [0, \\pi]$ is the angle between nonzero $\\mathbf{u}$ and $\\mathbf{v}$. Hence:
- **Acute** ($0 \\le \\theta < \\pi/2$) $\\iff \\mathbf{u}\\cdot\\mathbf{v} > 0$
- **Orthogonal** ($\\theta = \\pi/2$) $\\iff \\mathbf{u}\\cdot\\mathbf{v} = 0$
- **Obtuse** ($\\pi/2 < \\theta \\le \\pi$) $\\iff \\mathbf{u}\\cdot\\mathbf{v} < 0$
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 5"
          title="Geometric Dot Product"
          action={{
            label: "Load Example 5 (3D)",
            onClick: () => {
              setLab("rn");
              setPresetId("ex5-dot");
            },
          }}
        >
          For <M>{String.raw`\mathbf{u} = (0, 0, 1)`}</M> and <M>{String.raw`\mathbf{v} = (0, 2, 2)`}</M>, the angle is{" "}
          <M>{String.raw`\theta = 45^\circ`}</M>, so{" "}
          <M>{String.raw`\mathbf{u}\cdot\mathbf{v} = (1)(2\sqrt{2})\cos 45^\circ = 2`}</M>.
        </Callout>
      </section>

      <section id="t32-properties" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Algebraic Properties</h3>
        <Callout kind="theorem" tag="Theorem 3.2.2" title="Properties of the Dot Product">
          <Md>{`
1. **Symmetry:** $\\mathbf{u}\\cdot\\mathbf{v} = \\mathbf{v}\\cdot\\mathbf{u}$
2. **Distributivity:** $\\mathbf{u}\\cdot(\\mathbf{v}+\\mathbf{w}) = \\mathbf{u}\\cdot\\mathbf{v} + \\mathbf{u}\\cdot\\mathbf{w}$
3. **Homogeneity:** $k(\\mathbf{u}\\cdot\\mathbf{v}) = (k\\mathbf{u})\\cdot\\mathbf{v} = \\mathbf{u}\\cdot(k\\mathbf{v})$
4. **Positivity:** $\\mathbf{v}\\cdot\\mathbf{v} = \\|\\mathbf{v}\\|^2 \\ge 0$, with equality iff $\\mathbf{v} = \\mathbf{0}$
          `}</Md>
        </Callout>
      </section>

      <section id="t32-cs" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Cauchyâ€“Schwarz &amp; Triangle Inequality</h3>
        <Callout kind="theorem" tag="Theorems 3.2.4 â€“ 3.2.6" title="Fundamental Inequalities">
          <Md>{`
- **Cauchyâ€“Schwarz:** $|\\mathbf{u}\\cdot\\mathbf{v}| \\le \\|\\mathbf{u}\\|\\,\\|\\mathbf{v}\\|$
- **Triangle Inequality:** $\\|\\mathbf{u}+\\mathbf{v}\\| \\le \\|\\mathbf{u}\\| + \\|\\mathbf{v}\\|$
- **Parallelogram Equation:** $\\|\\mathbf{u}+\\mathbf{v}\\|^2 + \\|\\mathbf{u}-\\mathbf{v}\\|^2 = 2(\\|\\mathbf{u}\\|^2 + \\|\\mathbf{v}\\|^2)$
          `}</Md>
        </Callout>
      </section>

      <section id="t32-cube" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Challenge: Cube Diagonals (Ex. 24)</h3>
        <Callout
          kind="example"
          tag="Exercise 24"
          title="Main Diagonal, Edge & Face Diagonal"
          action={{
            label: "Open 3D Cube Visualizer",
            onClick: () => setLab("cube"),
          }}
        >
          <Md>{`
Place a cube of side $k$ with one corner at the origin. The main diagonal is $\\mathbf{d} = (k, k, k)$, an edge is $\\mathbf{u} = (k, 0, 0)$, and a face diagonal is $\\mathbf{v} = (k, k, 0)$ (or the cross-face diagonal $(k, -k, 0)$).
$$\\cos\\theta_{\\mathbf{d},\\mathbf{u}} = \\frac{1}{\\sqrt{3}} \\implies \\theta \\approx 54.74^\\circ, \\qquad \\cos\\theta_{\\mathbf{d},\\mathbf{v}} = \\sqrt{\\frac{2}{3}} \\implies \\theta \\approx 35.26^\\circ$$
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t32-check" items={CONCEPT_CHECKS["3.2"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "norm-angle", label: "Norm, Distance & Angle", badge: "2D" },
          { id: "rn", label: "Textbook Examples", badge: "RÂ³/Râ´" },
          { id: "cube", label: "Cube Diagonals (Ex. 24)", badge: "3D" },
        ]}
      />

      {lab === "norm-angle" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-3">
              <Toggle label="Pythagorean legs (v)" checked={showPyth} onChange={setShowPyth} />
              <Toggle label="Distance d(u, v)" checked={showDist} onChange={setShowDist} />
              <Toggle label="Snap (0.5)" checked={snap} onChange={setSnap} />
            </div>
            <span className={`rounded-md px-2.5 py-0.5 font-sans text-xs font-bold capitalize ${badgeStyle}`}>
              {angleClass} {angleClass !== "undefined" && `(${fmt(radToDeg(theta2), 1)}Â°)`}
            </span>
          </div>

          <Canvas2D
            range={6}
            snap={snap}
            handles={[
              { id: "u", pos: u2, color: palette.u, label: "u" },
              { id: "v", pos: v2, color: palette.v, label: "v" },
            ]}
            onDrag={(id, pos) => {
              if (id === "u") setU2(pos);
              if (id === "v") setV2(pos);
            }}
            draw={(api) => {
              api.drawGrid();
              if (showPyth) {
                api.drawSegment([0, 0], [v2[0], 0], api.palette.v, { dashed: true, width: 1.5 });
                api.drawSegment([v2[0], 0], v2, api.palette.v, { dashed: true, width: 1.5 });
                if (Math.abs(v2[0]) > 0.3 && Math.abs(v2[1]) > 0.3) {
                  api.drawRightAngle([v2[0], 0], [-Math.sign(v2[0]), 0], [0, Math.sign(v2[1])], api.palette.v, 0.25);
                }
              }
              if (showDist) {
                api.drawSegment(u2, v2, api.palette.w, { dashed: true, width: 2.2 });
                api.drawLabel([(u2[0] + v2[0]) / 2, (u2[1] + v2[1]) / 2], `d = ${fmt(dist2, 2)}`, api.palette.w, [6, -8]);
              }
              if (angleClass === "orthogonal") {
                api.drawRightAngle([0, 0], u2, v2, api.palette.accent, 0.4);
              } else if (angleClass !== "undefined") {
                api.drawAngleArc([0, 0], u2, v2, api.palette.r, { radius: 0.95, label: `${fmt(radToDeg(theta2), 1)}Â°` });
              }
              api.drawArrow([0, 0], u2, api.palette.u, { width: 2.8, label: "u" });
              api.drawArrow([0, 0], v2, api.palette.v, { width: 2.8, label: "v" });
            }}
          />

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap gap-3">
              <VecInput label="u =" value={u2} onChange={setU2} color={palette.u} step={0.5} min={-5.5} max={5.5} />
              <VecInput label="v =" value={v2} onChange={setV2} color={palette.v} step={0.5} min={-5.5} max={5.5} />
            </div>

            <PresetBar
              presets={[
                { id: "acute", label: "Acute" },
                { id: "ortho", label: "Orthogonal (uÂ·v = 0)" },
                { id: "obtuse", label: "Obtuse (uÂ·v < 0)" },
              ]}
              onSelect={(id) => {
                if (id === "acute") {
                  setU2([4, 2]);
                  setV2([1, 3.5]);
                } else if (id === "ortho") {
                  setU2([3, 2]);
                  setV2([-2, 3]);
                } else {
                  setU2([4, 1]);
                  setV2([-3, 2]);
                }
              }}
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MetricCard label="||v|| (Pythagoras)" accent={palette.v}>
                {fmt(norm(v2), 3)}
              </MetricCard>
              <MetricCard label="d(u, v) = ||u âˆ’ v||" accent={palette.w}>
                {fmt(dist2, 3)}
              </MetricCard>
              <MetricCard label="u Â· v" accent={palette.r}>
                {fmt(dot2, 2)}
              </MetricCard>
              <MetricCard label="Angle Î¸" accent={palette.accent}>
                {Number.isNaN(theta2) ? "â€”" : `${fmt(radToDeg(theta2), 1)}Â°`}
              </MetricCard>
            </div>
            <div className="rounded-lg bg-stone-50 px-3 py-1.5 text-xs dark:bg-slate-950/60">
              <M>{String.raw`\|\mathbf{v}\| = \sqrt{(${fmt(v2[0])})^2 + (${fmt(v2[1])})^2} = \sqrt{${fmt(normSquared(v2), 2)}} \approx ${fmt(norm(v2), 3)}`}</M>
            </div>
          </div>
        </>
      )}

      {lab === "rn" && (
        <>
          <PresetBar
            presets={RN_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            activeId={presetId}
            onSelect={setPresetId}
          />

          {activePreset.u.length === 3 ? (
            <Scene3D extent={4} cameraPosition={[6, 5, 5]}>
              <Arrow3D to={activePreset.u as Vec3} color={palette.u} label={activePreset.focus === "norm" ? "v" : "u"} />
              {activePreset.focus !== "norm" && (
                <>
                  <Arrow3D to={activePreset.v as Vec3} color={palette.v} label="v" />
                  <AngleArc3D
                    u={activePreset.u as Vec3}
                    v={activePreset.v as Vec3}
                    color={palette.r}
                    label={`${fmt(radToDeg(angleBetween(activePreset.u, activePreset.v)), 1)}Â°`}
                  />
                </>
              )}
            </Scene3D>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 font-sans text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                4D Component Visualizer (<M>{String.raw`\mathbb{R}^4`}</M>)
              </div>
              <div className="space-y-2.5">
                {activePreset.u.map((ui, i) => {
                  const vi = activePreset.v[i] ?? 0;
                  const diff = ui - vi;
                  return (
                    <div key={i} className="grid grid-cols-12 items-center gap-2 font-mono text-xs">
                      <span className="col-span-2 text-slate-400">comp {i + 1}</span>
                      <div className="col-span-5 flex items-center gap-2">
                        <span className="w-10 text-right font-semibold" style={{ color: palette.u }}>
                          {ui}
                        </span>
                        <div className="h-3 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded"
                            style={{ width: `${Math.min(100, (Math.abs(ui) / 8) * 100)}%`, background: palette.u }}
                          />
                        </div>
                      </div>
                      {activePreset.focus === "distance" ? (
                        <div className="col-span-5 flex items-center gap-2">
                          <span className="w-10 text-right font-semibold" style={{ color: palette.v }}>
                            {vi}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            (Î” = {diff}, Î”Â² = {diff * diff})
                          </span>
                        </div>
                      ) : (
                        <div className="col-span-5 text-[11px] text-slate-500">
                          v_{i + 1}Â² = {ui * ui}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2.5 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="text-sm">
              <Inline>{activePreset.note}</Inline>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <MetricCard label={activePreset.focus === "norm" ? "v" : "u"} accent={palette.u}>
                {fmtVec(activePreset.u, 0)}
              </MetricCard>
              {activePreset.focus !== "norm" && (
                <MetricCard label="v" accent={palette.v}>
                  {fmtVec(activePreset.v, 0)}
                </MetricCard>
              )}
              {activePreset.focus === "norm" && (
                <MetricCard label="Exact ||v||" accent={palette.r}>
                  <M>{sqrtLatex(normSquared(activePreset.u))}</M> ({fmt(norm(activePreset.u), 3)})
                </MetricCard>
              )}
              {activePreset.focus === "distance" && (
                <MetricCard label="Exact d(u, v)" accent={palette.w}>
                  <M>{sqrtLatex(normSquared(sub(activePreset.u, activePreset.v)))}</M> ({fmt(distance(activePreset.u, activePreset.v), 3)})
                </MetricCard>
              )}
              {activePreset.focus === "dot" && (
                <MetricCard label="u Â· v" accent={palette.r}>
                  {fmt(dot(activePreset.u, activePreset.v), 2)} (Î¸ = {fmt(radToDeg(angleBetween(activePreset.u, activePreset.v)), 1)}Â°)
                </MetricCard>
              )}
            </div>
          </div>
        </>
      )}

      {lab === "cube" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-sans text-xs font-semibold text-[#1A1A1A]/75 dark:text-slate-300">
              Cube of side k: main diagonal d = (k, k, k), edge u = (k, 0, 0), face diagonal v
            </span>
            <Toggle label="Skew face diagonal (v âŸ‚ d)" checked={cubeAltDiag} onChange={setCubeAltDiag} />
          </div>

          <Scene3D extent={4} cameraPosition={[7.5, 5.5, 5.5]}>
            <WireCube3D side={side} />
            <Arrow3D to={cubeD} color={palette.r} label="d" />
            <Arrow3D to={cubeEdge} color={palette.u} label="u (edge)" />
            <Arrow3D
              from={cubeOriginV}
              to={[cubeOriginV[0] + cubeFaceV[0], cubeOriginV[1] + cubeFaceV[1], cubeOriginV[2] + cubeFaceV[2]]}
              color={palette.w}
              label="v (face diag)"
            />
            <AngleArc3D u={cubeD} v={cubeEdge} radius={1.2} color={palette.u} label={`${fmt(angleDEdge, 1)}Â°`} />
            {!cubeAltDiag && (
              <AngleArc3D u={cubeD} v={cubeFaceV} radius={1.65} color={palette.w} label={`${fmt(angleDFace, 1)}Â°`} />
            )}
            <Segment3D a={cubeEdge} b={cubeD} color={palette.muted} dashed lineWidth={1.2} />
          </Scene3D>

          <div className="grid grid-cols-1 gap-2 glass-tile rounded-2xl p-4 sm:p-5 sm:grid-cols-2">
            <MetricCard label="âˆ (d, edge u)" accent={palette.u}>
              arccos(1/âˆš3) â‰ˆ {fmt(angleDEdge, 2)}Â°
            </MetricCard>
            <MetricCard label="âˆ (d, face diagonal v)" accent={palette.w}>
              {cubeAltDiag ? "arccos(0) = 90Â° (orthogonal!)" : `arccos(âˆš(2/3)) â‰ˆ ${fmt(angleDFace, 2)}Â°`}
            </MetricCard>
          </div>
        </>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
