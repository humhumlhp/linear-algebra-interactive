"use client";

import { useState } from "react";
import {
  CONCEPT_CHECKS,
  OPERATOR_PRESET,
  PARALLEL_PLANES_PRESET,
  POINT_NORMAL_PRESETS,
  POINT_PLANE_PRESET,
} from "@/data/chapter3";
import {
  add,
  degToRad,
  distanceBetweenParallelPlanes,
  distancePointToHyperplane,
  dot,
  fmt,
  fmtVec,
  norm,
  normSquared,
  orthogonalComponent,
  pointOnPlane,
  projectOntoLine2D,
  projection,
  radToDeg,
  reflectAboutLine2D,
  scale,
  sub,
  type Vec2,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, PlanePatch3D, Point3D, Segment3D } from "@/components/three/Primitives3D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider, Toggle, VecInput } from "@/components/ui/Controls";

export function useSection33() {
  const [lab, setLab] = useState<"point-normal" | "projection" | "operators" | "planes">("point-normal");

  // Point-Normal Explorer state
  const [pnDim, setPnDim] = useState<2 | 3>(2);
  const [n2, setN2] = useState<Vec2>([6, 1]);
  const [p02, setP02] = useState<Vec2>([3, -7]);
  const [n3, setN3] = useState<Vec3>([4, 2, -5]);
  const [p03, setP03] = useState<Vec3>([3, 0, 7]);

  // Projection & Pythagoras state
  const [uProj, setUProj] = useState<Vec2>([3, 4]);
  const [aProj, setAProj] = useState<Vec2>([4, 1]);
  const [snap, setSnap] = useState(true);

  // Reflection & Projection Operators state
  const [thetaDeg, setThetaDeg] = useState(30); // π/6
  const [xOp, setXOp] = useState<Vec2>([OPERATOR_PRESET.x[0], OPERATOR_PRESET.x[1]]);

  // Distance to Planes state (Ex. 9 vs Ex. 10)
  const [planeMode, setPlaneMode] = useState<"parallel" | "point">("parallel");
  const [rhs2, setRhs2] = useState<number>(PARALLEL_PLANES_PRESET.plane2.rhs);
  const [ptEx9, setPtEx9] = useState<Vec3>(POINT_PLANE_PRESET.point);

  const palette = usePalette();

  // Derived projection values
  const aSafe: Vec2 = norm(aProj) < 1e-4 ? [1, 0] : aProj;
  const w1 = projection(uProj, aSafe);
  const w2 = orthogonalComponent(uProj, aSafe);

  // Derived operator values
  const theta = degToRad(thetaDeg);
  const pThetaX = projectOntoLine2D(theta, xOp);
  const hThetaX = reflectAboutLine2D(theta, xOp);

  // Derived parallel plane distance (Ex. 10)
  const p1 = PARALLEL_PLANES_PRESET.plane1;
  const p2 = { normal: PARALLEL_PLANES_PRESET.plane2.normal, rhs: rhs2 };
  const distParallel = distanceBetweenParallelPlanes(p1, p2);
  const foot1 = pointOnPlane(p1);
  const foot2 = pointOnPlane(p2);

  // Derived point-to-plane distance (Ex. 9)
  const plane9 = POINT_PLANE_PRESET.plane;
  const distPointPlane = distancePointToHyperplane(ptEx9, plane9.normal, -plane9.rhs);
  const tFoot = (plane9.rhs - dot(plane9.normal, ptEx9)) / normSquared(plane9.normal);
  const foot9 = add(ptEx9, scale(tFoot, plane9.normal));

  const formatPointNormal2D = () => {
    const c = -dot(n2, p02);
    return String.raw`${fmt(n2[0])}(x - (${fmt(p02[0])})) + ${fmt(n2[1])}(y - (${fmt(p02[1])})) = 0 \;\Longleftrightarrow\; ${fmt(n2[0])}x + ${fmt(n2[1])}y + (${fmt(c)}) = 0`;
  };
  const formatPointNormal3D = () => {
    const d = -dot(n3, p03);
    return String.raw`${fmt(n3[0])}(x - ${fmt(p03[0])}) + ${fmt(n3[1])}(y - ${fmt(p03[1])}) + ${fmt(n3[2])}(z - ${fmt(p03[2])}) = 0 \;\Longleftrightarrow\; ${fmt(n3[0])}x + ${fmt(n3[1])}y + ${fmt(n3[2])}z = ${fmt(-d)}`;
  };

  const leftPane = (
    <div>
      <section id="t33-orthogonal">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Orthogonal Vectors</h3>
        <Md>{`
Two vectors $\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^n$ are **orthogonal** (written $\\mathbf{u} \\perp \\mathbf{v}$) if $\\mathbf{u} \\cdot \\mathbf{v} = 0$. The zero vector is orthogonal to every vector.
        `}</Md>
      </section>

      <section id="t33-point-normal" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Point-Normal Equations</h3>
        <Md>{`
A line in $\\mathbb{R}^2$ or a plane in $\\mathbb{R}^3$ is uniquely determined by a point $P_0$ on it and a nonzero **normal vector** $\\mathbf{n}$ perpendicular to it:
$$\\mathbf{n} \\cdot \\overrightarrow{P_0P} = 0$$
        `}</Md>
        <Callout
          kind="example"
          tag="Example 2"
          title="Point-Normal Equations of a Line and a Plane"
          action={{
            label: "Load in Explorer",
            onClick: () => {
              setLab("point-normal");
              setPnDim(2);
              setN2([6, 1]);
              setP02([3, -7]);
            },
          }}
        >
          <Md>{`
- **Line in $\\mathbb{R}^2$** through $(3, -7)$ with normal $\\mathbf{n} = (6, 1)$: $6(x - 3) + (y + 7) = 0$.
- **Plane in $\\mathbb{R}^3$** through $(3, 0, 7)$ with normal $\\mathbf{n} = (4, 2, -5)$: $4(x - 3) + 2y - 5(z - 7) = 0$.
          `}</Md>
        </Callout>
      </section>

      <section id="t33-projection" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Orthogonal Projections</h3>
        <Callout kind="theorem" tag="Theorem 3.3.2" title="Projection Theorem">
          <Md>{`
If $\\mathbf{u}$ and $\\mathbf{a}$ are vectors in $\\mathbb{R}^n$ with $\\mathbf{a} \\ne \\mathbf{0}$, then $\\mathbf{u}$ can be expressed in **exactly one way** as $\\mathbf{u} = \\mathbf{w}_1 + \\mathbf{w}_2$, where $\\mathbf{w}_1$ is a scalar multiple of $\\mathbf{a}$ and $\\mathbf{w}_2 \\perp \\mathbf{a}$:
$$\\mathbf{w}_1 = \\operatorname{proj}_{\\mathbf{a}}\\mathbf{u} = \\frac{\\mathbf{u}\\cdot\\mathbf{a}}{\\|\\mathbf{a}\\|^2}\\mathbf{a}, \\qquad \\mathbf{w}_2 = \\mathbf{u} - \\operatorname{proj}_{\\mathbf{a}}\\mathbf{u}$$
          `}</Md>
        </Callout>
      </section>

      <section id="t33-operators" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Projection &amp; Reflection Operators</h3>
        <Md>{`
In $\\mathbb{R}^2$, let $L$ be the line through the origin making angle $\\theta$ with the positive $x$-axis. Orthogonal projection onto $L$ and reflection about $L$ are given by the $2\\times 2$ matrices:
$$P_\\theta = \\begin{bmatrix}\\cos^2\\theta & \\sin\\theta\\cos\\theta\\\\ \\sin\\theta\\cos\\theta & \\sin^2\\theta\\end{bmatrix}, \\qquad H_\\theta = 2P_\\theta - I = \\begin{bmatrix}\\cos 2\\theta & \\sin 2\\theta\\\\ \\sin 2\\theta & -\\cos 2\\theta\\end{bmatrix}$$
        `}</Md>
        <Callout
          kind="example"
          tag="Examples 6 & 7"
          title="Projection & Reflection at θ = π/6"
          action={{
            label: "Load θ = π/6, x = (1, 5)",
            onClick: () => {
              setLab("operators");
              setThetaDeg(30);
              setXOp([1, 5]);
            },
          }}
        >
          <Md>{`
For $\\theta = \\pi/6$ and $\\mathbf{x} = (1, 5)$:
$$P_{\\pi/6}(1, 5) = \\left(\\frac{3+5\\sqrt{3}}{4},\\ \\frac{\\sqrt{3}+5}{4}\\right) \\approx (2.91,\\ 1.68)$$
$$H_{\\pi/6}(1, 5) = \\left(\\frac{1+5\\sqrt{3}}{2},\\ \\frac{\\sqrt{3}-5}{2}\\right) \\approx (4.83,\\ -1.63)$$
          `}</Md>
        </Callout>
      </section>

      <section id="t33-pythagoras" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Theorem of Pythagoras in <M>{String.raw`\mathbb{R}^n`}</M></h3>
        <Callout
          kind="theorem"
          tag="Theorem 3.3.3"
          title="Theorem of Pythagoras"
          action={{
            label: "Verify in Projection Sandbox",
            onClick: () => setLab("projection"),
          }}
        >
          If <M>{String.raw`\mathbf{u}`}</M> and <M>{String.raw`\mathbf{v}`}</M> are orthogonal vectors in{" "}
          <M>{String.raw`\mathbb{R}^n`}</M>, then <M>{String.raw`\|\mathbf{u}+\mathbf{v}\|^2 = \|\mathbf{u}\|^2 + \|\mathbf{v}\|^2`}</M>.
          In particular, <M>{String.raw`\|\mathbf{u}\|^2 = \|\mathbf{w}_1\|^2 + \|\mathbf{w}_2\|^2`}</M> for the projection decomposition.
        </Callout>
      </section>

      <section id="t33-distance" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Distance Problems</h3>
        <Callout kind="theorem" tag="Theorem 3.3.4" title="Distance from a Point to a Line or Plane">
          <Md>{`
- Distance from $(x_0, y_0)$ to $ax + by + c = 0$: $D = \\dfrac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$.
- Distance from $(x_0, y_0, z_0)$ to $ax + by + cz + d = 0$: $D = \\dfrac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}$.
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 10"
          title="Distance Between Parallel Planes"
          action={{
            label: "Load Parallel Planes (3D)",
            onClick: () => {
              setLab("planes");
              setPlaneMode("parallel");
              setRhs2(7);
            },
          }}
        >
          <Md>{`
The planes $x + 2y - 2z = 3$ and $2x + 4y - 4z = 7$ have proportional normals, so they are parallel. Picking $P_0(3, 0, 0)$ on the first plane gives:
$$D = \\frac{|2(3) + 4(0) - 4(0) - 7|}{\\sqrt{2^2 + 4^2 + (-4)^2}} = \\frac{1}{6}$$
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t33-check" items={CONCEPT_CHECKS["3.3"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "point-normal", label: "Point-Normal", badge: "2D/3D" },
          { id: "projection", label: "Projection & Pythagoras", badge: "2D" },
          { id: "operators", label: "P_θ & H_θ", badge: "2D" },
          { id: "planes", label: "Parallel Planes", badge: "3D" },
        ]}
      />

      {lab === "point-normal" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PillTabs
              value={String(pnDim)}
              onChange={(v) => setPnDim(v === "3" ? 3 : 2)}
              options={[
                { id: "2", label: "2D Line" },
                { id: "3", label: "3D Plane" },
              ]}
            />
            <PresetBar
              presets={POINT_NORMAL_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
              onSelect={(id) => {
                const p = POINT_NORMAL_PRESETS.find((x) => x.id === id);
                if (!p) return;
                setPnDim(p.dim);
                if (p.dim === 2) {
                  setN2([p.n[0], p.n[1]]);
                  setP02([p.p0[0], p.p0[1]]);
                } else {
                  setN3([p.n[0], p.n[1], p.n[2]]);
                  setP03([p.p0[0], p.p0[1], p.p0[2]]);
                }
              }}
            />
          </div>

          {pnDim === 2 ? (
            <>
              <Canvas2D
                range={10}
                snap={snap}
                handles={[
                  { id: "p0", pos: p02, color: palette.u, label: "P₀" },
                  { id: "nTip", pos: add(p02, scale(0.5, n2)), color: palette.v, label: "n" },
                ]}
                onDrag={(id, pos) => {
                  if (id === "p0") setP02(pos);
                  if (id === "nTip") setN2(scale(2, sub(pos, p02)));
                }}
                draw={(api) => {
                  api.drawGrid();
                  const dir: Vec2 = [-n2[1], n2[0]];
                  api.drawInfiniteLine(p02, dir, api.palette.u, { width: 2.8 });
                  const nUnit = norm(n2) > 1e-6 ? scale(2.5 / norm(n2), n2) : ([0, 1] as Vec2);
                  api.drawArrow(p02, add(p02, nUnit), api.palette.v, { width: 2.5, label: "n" });
                  api.drawRightAngle(p02, dir, n2, api.palette.r, 0.5);
                  api.drawPoint(p02, api.palette.u, { label: `P₀${fmtVec(p02, 1)}` });
                }}
              />
              <div className="space-y-2.5 glass-tile rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap gap-3">
                  <VecInput label="n =" value={n2} onChange={setN2} color={palette.v} min={-9} max={9} />
                  <VecInput label="P₀ =" value={p02} onChange={setP02} color={palette.u} min={-9} max={9} />
                </div>
                <D>{formatPointNormal2D()}</D>
              </div>
            </>
          ) : (
            <>
              <Scene3D extent={8} cameraPosition={[12, 10, 11]}>
                <PlanePatch3D point={p03} normal={n3} color={palette.u} size={9} opacity={0.32} />
                <Point3D pos={p03} color={palette.u} label={`P₀${fmtVec(p03, 0)}`} />
                <Arrow3D
                  from={p03}
                  to={add(p03, norm(n3) > 1e-6 ? scale(3.2 / norm(n3), n3) : [0, 0, 1])}
                  color={palette.v}
                  label="n"
                />
              </Scene3D>
              <div className="space-y-2.5 glass-tile rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap gap-3">
                  <VecInput label="n =" value={n3} onChange={setN3} color={palette.v} min={-9} max={9} />
                  <VecInput label="P₀ =" value={p03} onChange={setP03} color={palette.u} min={-9} max={9} />
                </div>
                <D>{formatPointNormal3D()}</D>
              </div>
            </>
          )}
        </>
      )}

      {lab === "projection" && (
        <>
          <div className="flex items-center justify-between">
            <span className="font-sans text-xs text-[#1C1C1E]/75 dark:text-slate-300">
              Drag <strong>u</strong> and <strong>a</strong> to decompose <M>{String.raw`\mathbf{u} = \mathbf{w}_1 + \mathbf{w}_2`}</M>
            </span>
            <Toggle label="Snap (0.5)" checked={snap} onChange={setSnap} />
          </div>

          <Canvas2D
            range={6}
            snap={snap}
            handles={[
              { id: "u", pos: uProj, color: palette.u, label: "u" },
              { id: "a", pos: aProj, color: palette.v, label: "a" },
            ]}
            onDrag={(id, pos) => {
              if (id === "u") setUProj(pos);
              if (id === "a" && norm(pos) > 0.25) setAProj(pos);
            }}
            draw={(api) => {
              api.drawGrid();
              api.drawInfiniteLine([0, 0], aSafe, api.palette.gridMajor, { dashed: true, width: 1.4 });
              api.drawSegment(w1, uProj, api.palette.w, { dashed: true, width: 1.8 });
              if (norm(w1) > 0.15 && norm(w2) > 0.15) {
                api.drawRightAngle(w1, scale(-1, w1), w2, api.palette.r, 0.3);
              }
              api.drawArrow([0, 0], aSafe, api.palette.v, { width: 2.2, label: "a" });
              api.drawArrow([0, 0], w1, api.palette.r, { width: 3.2, label: "w₁ = proj_a(u)" });
              api.drawArrow([0, 0], w2, api.palette.w, { width: 2.5, label: "w₂ = u − w₁" });
              api.drawArrow([0, 0], uProj, api.palette.u, { width: 2.8, label: "u" });
            }}
          />

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap gap-3">
              <VecInput label="u =" value={uProj} onChange={setUProj} color={palette.u} step={0.5} min={-5.5} max={5.5} />
              <VecInput label="a =" value={aProj} onChange={setAProj} color={palette.v} step={0.5} min={-5.5} max={5.5} />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <MetricCard label="w₁ = proj_a(u)" accent={palette.r}>
                {fmtVec(w1, 2)}
              </MetricCard>
              <MetricCard label="w₂ = u − w₁" accent={palette.w}>
                {fmtVec(w2, 2)}
              </MetricCard>
              <MetricCard label="w₁ · w₂ (orthogonal)">{fmt(dot(w1, w2), 4)}</MetricCard>
            </div>
            <div className="rounded-lg bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
              <strong>Pythagoras Check:</strong>{" "}
              <M>{String.raw`\|\mathbf{w}_1\|^2 + \|\mathbf{w}_2\|^2 = ${fmt(normSquared(w1), 2)} + ${fmt(normSquared(w2), 2)} = ${fmt(normSquared(w1) + normSquared(w2), 2)} = \|\mathbf{u}\|^2`}</M>
            </div>
          </div>
        </>
      )}

      {lab === "operators" && (
        <>
          <Canvas2D
            range={6}
            snap={snap}
            handles={[{ id: "x", pos: xOp, color: palette.u, label: "x" }]}
            onDrag={(_id, pos) => setXOp(pos)}
            draw={(api) => {
              api.drawGrid();
              const dir: Vec2 = [Math.cos(theta), Math.sin(theta)];
              api.drawInfiniteLine([0, 0], dir, api.palette.accent, { width: 2.4 });
              api.drawLabel(scale(4.5, dir), `L (θ=${fmt(thetaDeg, 0)}°)`, api.palette.accent, [6, -10]);
              api.drawSegment(xOp, hThetaX, api.palette.muted, { dashed: true, width: 1.5 });
              api.drawRightAngle(pThetaX, dir, sub(xOp, pThetaX), api.palette.accent, 0.3);
              api.drawArrow([0, 0], xOp, api.palette.u, { width: 2.8, label: "x" });
              api.drawArrow([0, 0], pThetaX, api.palette.w, { width: 2.8, label: "P_θ(x)" });
              api.drawArrow([0, 0], hThetaX, api.palette.r, { width: 2.8, label: "H_θ(x)" });
            }}
          />

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <Slider
              label="Line angle θ"
              value={thetaDeg}
              min={0}
              max={180}
              step={1}
              onChange={setThetaDeg}
              display={`${thetaDeg}° (${fmt(theta, 2)} rad)`}
              color={palette.accent}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <VecInput label="x =" value={xOp} onChange={setXOp} color={palette.u} step={0.5} min={-5.5} max={5.5} />
              <PresetBar
                presets={[
                  { id: "ex67", label: "Ex. 6 & 7: θ=π/6, (1,5)" },
                  { id: "45", label: "θ=45°, (1,2)" },
                ]}
                onSelect={(id) => {
                  if (id === "ex67") {
                    setThetaDeg(30);
                    setXOp([1, 5]);
                  } else {
                    setThetaDeg(45);
                    setXOp([1, 2]);
                  }
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <MetricCard label="Projection P_θ(x)" accent={palette.w}>
                {fmtVec(pThetaX, 2)}
              </MetricCard>
              <MetricCard label="Reflection H_θ(x)" accent={palette.r}>
                {fmtVec(hThetaX, 2)}
              </MetricCard>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Verified: <M>{String.raw`H_\theta\mathbf{x} = 2P_\theta\mathbf{x} - \mathbf{x}`}</M>, and{" "}
              <M>{String.raw`\|H_\theta\mathbf{x}\| = \|\mathbf{x}\| = ${fmt(norm(xOp), 2)}`}</M> (θ = {fmt(radToDeg(theta), 0)}°).
            </div>
          </div>
        </>
      )}

      {lab === "planes" && (
        <>
          <PillTabs
            value={planeMode}
            onChange={setPlaneMode}
            options={[
              { id: "parallel", label: "Ex. 10: Parallel Planes" },
              { id: "point", label: "Ex. 9: Point to Plane" },
            ]}
          />

          {planeMode === "parallel" ? (
            <>
              <Scene3D extent={5} cameraPosition={[7, 6, 5]}>
                <PlanePatch3D point={foot1} normal={p1.normal} color={palette.u} size={7} opacity={0.3} />
                <PlanePatch3D point={foot2} normal={p2.normal} color={palette.v} size={7} opacity={0.3} />
                <Point3D pos={foot1} color={palette.u} label="P₁" />
                <Point3D pos={foot2} color={palette.v} label="P₂" />
                <Segment3D a={foot1} b={foot2} color={palette.r} lineWidth={3} />
              </Scene3D>
              <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
                <div className="text-xs text-[#1C1C1E]/75 dark:text-slate-300">
                  Plane 1: <M>x + 2y - 2z = 3</M> · Plane 2: <M>{String.raw`2x + 4y - 4z = ${fmt(rhs2, 1)}`}</M>
                </div>
                <Slider label="Plane 2 constant (default 7)" value={rhs2} min={-4} max={18} step={0.5} onChange={setRhs2} color={palette.v} />
                <div className="grid grid-cols-2 gap-2">
                  <MetricCard label="Distance D" accent={palette.r}>
                    {Math.abs(rhs2 - 7) < 1e-6 ? "1/6 ≈ 0.167" : fmt(distParallel, 3)}
                  </MetricCard>
                  <MetricCard label="Shared unit normal">{fmtVec(scale(1 / norm(p1.normal), p1.normal), 2)}</MetricCard>
                </div>
              </div>
            </>
          ) : (
            <>
              <Scene3D extent={6} cameraPosition={[8, 7, 6]}>
                <PlanePatch3D point={pointOnPlane(plane9)} normal={plane9.normal} color={palette.u} size={8} opacity={0.3} />
                <Point3D pos={ptEx9} color={palette.v} label={`P₀${fmtVec(ptEx9, 0)}`} />
                <Point3D pos={foot9} color={palette.w} label="foot" />
                <Segment3D a={ptEx9} b={foot9} color={palette.r} lineWidth={3} />
              </Scene3D>
              <div className="space-y-2.5 glass-tile rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <VecInput label="P₀ =" value={ptEx9} onChange={setPtEx9} color={palette.v} min={-6} max={6} />
                  <MetricCard label="Distance D" accent={palette.r}>
                    {fmt(distPointPlane, 3)} (Ex. 9: 3/7 ≈ 0.429)
                  </MetricCard>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
