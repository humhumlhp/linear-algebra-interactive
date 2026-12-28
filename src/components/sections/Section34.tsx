"use client";

import { useState } from "react";
import { CONCEPT_CHECKS, HOMOGENEOUS_PRESETS, LINE_PRESETS, PLANE_PRESETS, R4_PRESET } from "@/data/chapter3";
import {
  add,
  cross,
  dot,
  fmt,
  fmtVec,
  nullSpaceBasis,
  scale,
  sub,
  type Vec3,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Scene3D } from "@/components/three/Scene3D";
import { Arrow3D, InfiniteLine3D, Parallelogram3D, PlanePatch3D, Point3D, Segment3D } from "@/components/three/Primitives3D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider, VecInput } from "@/components/ui/Controls";

export function useSection34() {
  const [lab, setLab] = useState<"line" | "plane" | "r4" | "homog">("line");

  // Parametric line state
  const [lineMode, setLineMode] = useState<"point-dir" | "two-point">("point-dir");
  const [x0Line, setX0Line] = useState<Vec3>(LINE_PRESETS.ex1b.x0);
  const [vLine, setVLine] = useState<Vec3>(LINE_PRESETS.ex1b.v);
  const [x1Line, setX1Line] = useState<Vec3>(LINE_PRESETS.ex5.x1);
  const [tLine, setTLine] = useState(0.5);

  // Parametric plane state (Example 2 preset)
  const [x0Plane, setX0Plane] = useState<Vec3>(PLANE_PRESETS.ex2.x0);
  const [v1Plane, setV1Plane] = useState<Vec3>(PLANE_PRESETS.ex2.v1);
  const [v2Plane, setV2Plane] = useState<Vec3>(PLANE_PRESETS.ex2.v2);
  const [t1, setT1] = useState(1);
  const [t2, setT2] = useState(1);

  // R4 readout state (Example 3 preset)
  const [tR4, setTR4] = useState(1);
  const [t1R4, setT1R4] = useState(1);
  const [t2R4, setT2R4] = useState(-1);

  // Homogeneous system orthogonality state (Theorem 3.4.3)
  const [homogId, setHomogId] = useState<keyof typeof HOMOGENEOUS_PRESETS>("line");
  const [rows, setRows] = useState<[Vec3, Vec3, Vec3]>([
    [...HOMOGENEOUS_PRESETS.line.A[0]] as Vec3,
    [...HOMOGENEOUS_PRESETS.line.A[1]] as Vec3,
    [...HOMOGENEOUS_PRESETS.line.A[2]] as Vec3,
  ]);

  const palette = usePalette();

  // Derived line point
  const lineDir: Vec3 = lineMode === "point-dir" ? vLine : sub(x1Line, x0Line);
  const linePt: Vec3 =
    lineMode === "point-dir"
      ? add(x0Line, scale(tLine, vLine))
      : add(scale(1 - tLine, x0Line), scale(tLine, x1Line));

  // Derived plane point & normal
  const planePt: Vec3 = add(add(x0Plane, scale(t1, v1Plane)), scale(t2, v2Plane));
  const planeNormal = cross(v1Plane, v2Plane);

  // Derived R4 points
  const r4LinePt = scale(tR4, R4_PRESET.line.v);
  const r4PlanePt = add(add(R4_PRESET.plane.x0, scale(t1R4, R4_PRESET.plane.v1)), scale(t2R4, R4_PRESET.plane.v2));

  // Derived null space of 3x3 matrix A
  const basis: Vec3[] = nullSpaceBasis(rows).map((v) => [v[0] ?? 0, v[1] ?? 0, v[2] ?? 0] as Vec3);
  const solDim = basis.length;
  const solPlaneNormal = solDim === 2 ? cross(basis[0], basis[1]) : ([0, 0, 1] as Vec3);

  const leftPane = (
    <div>
      <section id="t34-lines-planes">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Vector Equations of Lines &amp; Planes</h3>
        <Callout kind="theorem" tag="Theorems 3.4.1 & 3.4.2" title="Lines and Planes in Vector Form">
          <Md>{`
- **Line** through $\\mathbf{x}_0$ parallel to nonzero $\\mathbf{v}$:
$$\\mathbf{x} = \\mathbf{x}_0 + t\\mathbf{v} \\qquad (-\\infty < t < \\infty)$$
- **Plane** through $\\mathbf{x}_0$ parallel to noncollinear $\\mathbf{v}_1, \\mathbf{v}_2$:
$$\\mathbf{x} = \\mathbf{x}_0 + t_1\\mathbf{v}_1 + t_2\\mathbf{v}_2 \\qquad (-\\infty < t_1, t_2 < \\infty)$$
          `}</Md>
        </Callout>
      </section>

      <section id="t34-examples" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Parametric Equations</h3>
        <Callout
          kind="example"
          tag="Example 2"
          title="Plane x − y + 2z = 5 in Vector Form"
          action={{
            label: "Load in 3D Plane Builder",
            onClick: () => {
              setLab("plane");
              setX0Plane(PLANE_PRESETS.ex2.x0);
              setV1Plane(PLANE_PRESETS.ex2.v1);
              setV2Plane(PLANE_PRESETS.ex2.v2);
              setT1(1);
              setT2(1);
            },
          }}
        >
          Setting <M>y = t_1</M> and <M>z = t_2</M> yields <M>x = 5 + t_1 - 2t_2</M>, which in vector form is:
          <D>{String.raw`(x, y, z) = (5, 0, 0) + t_1(1, 1, 0) + t_2(-2, 0, 1)`}</D>
        </Callout>

        <Callout
          kind="example"
          tag="Example 3"
          title="Lines and Planes in R⁴"
          action={{
            label: "Open R⁴ Readout",
            onClick: () => setLab("r4"),
          }}
        >
          <Md>{`
- Line through the origin parallel to $(5, -3, 6, 1)$: $\\mathbf{x} = t(5, -3, 6, 1)$.
- Plane through $(2, -1, 0, 3)$ parallel to $(1, 5, 2, -4)$ and $(0, 7, -8, 6)$:
$$\\mathbf{x} = (2, -1, 0, 3) + t_1(1, 5, 2, -4) + t_2(0, 7, -8, 6)$$
          `}</Md>
        </Callout>
      </section>

      <section id="t34-segments" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Lines &amp; Segments Through Two Points</h3>
        <Md>{`
The line through $\\mathbf{x}_0$ and $\\mathbf{x}_1$ has direction $\\mathbf{v} = \\mathbf{x}_1 - \\mathbf{x}_0$, giving the symmetric form:
$$\\mathbf{x} = (1 - t)\\mathbf{x}_0 + t\\mathbf{x}_1$$
Restricting to $0 \\le t \\le 1$ traces the **line segment** from $\\mathbf{x}_0$ to $\\mathbf{x}_1$.
        `}</Md>
      </section>

      <section id="t34-dot-form" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Dot-Product Form of Linear Systems</h3>
        <Callout
          kind="theorem"
          tag="Theorem 3.4.3"
          title="Orthogonality of Rows and Homogeneous Solutions"
          action={{
            label: "Inspect in 3D",
            onClick: () => setLab("homog"),
          }}
        >
          <Md>{`
If $A$ is an $m \\times n$ matrix with row vectors $\\mathbf{r}_1, \\dots, \\mathbf{r}_m$, then $A\\mathbf{x} = \\mathbf{0}$ is equivalent to $\\mathbf{r}_i \\cdot \\mathbf{x} = 0$ for every $i$. Thus the **solution set of $A\\mathbf{x} = \\mathbf{0}$ consists of all vectors in $\\mathbb{R}^n$ orthogonal to every row vector of $A$**.
          `}</Md>
        </Callout>
      </section>

      <section id="t34-nonhomog" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">
          <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M> versus <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M>
        </h3>
        <Md>{`
If $\\mathbf{x}_1$ and $\\mathbf{x}_2$ are any two solutions of $A\\mathbf{x} = \\mathbf{b}$, then $A(\\mathbf{x}_1 - \\mathbf{x}_2) = \\mathbf{b} - \\mathbf{b} = \\mathbf{0}$. Consequently, the solution set of a consistent system $A\\mathbf{x} = \\mathbf{b}$ is a **translation** of the homogeneous solution space by any particular solution $\\mathbf{x}_0$:
$$\\mathbf{x} = \\mathbf{x}_0 + \\mathbf{x}_h$$
        `}</Md>
      </section>

      <ConceptCheckList id="t34-check" items={CONCEPT_CHECKS["3.4"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "line", label: "Line Builder", badge: "3D" },
          { id: "plane", label: "Plane Builder", badge: "3D" },
          { id: "r4", label: "R⁴ Readout", badge: "Ex. 3" },
          { id: "homog", label: "Rows ⟂ Null Space", badge: "Thm 3.4.3" },
        ]}
      />

      {lab === "line" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PillTabs
              value={lineMode}
              onChange={(m) => {
                setLineMode(m);
                if (m === "two-point") {
                  setX0Line(LINE_PRESETS.ex5.x0);
                  setX1Line(LINE_PRESETS.ex5.x1);
                  setTLine(0.5);
                } else {
                  setX0Line(LINE_PRESETS.ex1b.x0);
                  setVLine(LINE_PRESETS.ex1b.v);
                  setTLine(0.5);
                }
              }}
              options={[
                { id: "point-dir", label: "x = x₀ + tv" },
                { id: "two-point", label: "Segment (1−t)x₀ + tx₁" },
              ]}
            />
          </div>

          <Scene3D extent={6} cameraPosition={[10, 8, 8]}>
            <InfiniteLine3D point={x0Line} dir={lineDir} color={palette.u} span={12} dashed={lineMode === "two-point"} />
            {lineMode === "two-point" && (
              <>
                <Segment3D a={x0Line} b={x1Line} color={palette.w} lineWidth={3.5} />
                <Point3D pos={x1Line} color={palette.v} label={`x₁${fmtVec(x1Line, 0)}`} />
              </>
            )}
            <Point3D pos={x0Line} color={palette.u} label={`x₀${fmtVec(x0Line, 0)}`} />
            <Arrow3D from={x0Line} to={add(x0Line, lineDir)} color={palette.v} label="v" />
            <Point3D pos={linePt} color={palette.r} radius={0.18} label={`x(t)${fmtVec(linePt, 1)}`} />
            <Arrow3D to={linePt} color={palette.r} radius={0.03} />
          </Scene3D>

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <Slider
              label={lineMode === "two-point" ? "Parameter t ∈ [−2, 3] (segment: 0 ≤ t ≤ 1)" : "Parameter t ∈ [−5, 5]"}
              value={tLine}
              min={lineMode === "two-point" ? -2 : -5}
              max={lineMode === "two-point" ? 3 : 5}
              step={0.1}
              onChange={setTLine}
              color={palette.r}
            />
            <div className="flex flex-wrap gap-3">
              <VecInput label="x₀ =" value={x0Line} onChange={setX0Line} color={palette.u} min={-6} max={6} />
              {lineMode === "point-dir" ? (
                <VecInput label="v =" value={vLine} onChange={setVLine} color={palette.v} min={-6} max={6} />
              ) : (
                <VecInput label="x₁ =" value={x1Line} onChange={setX1Line} color={palette.v} min={-6} max={6} />
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <MetricCard label="Current Point x(t)" accent={palette.r}>
                {fmtVec(linePt, 2)}
              </MetricCard>
              <MetricCard label={lineMode === "two-point" ? "On segment [0, 1]?" : "Direction v"}>
                {lineMode === "two-point" ? (tLine >= 0 && tLine <= 1 ? "Yes (0 ≤ t ≤ 1)" : "Outside segment") : fmtVec(vLine, 1)}
              </MetricCard>
            </div>
          </div>
        </>
      )}

      {lab === "plane" && (
        <>
          <Scene3D extent={7} cameraPosition={[11, 9, 9]}>
            <PlanePatch3D point={x0Plane} normal={planeNormal} color={palette.u} size={10} opacity={0.28} />
            <Parallelogram3D origin={x0Plane} u={scale(t1, v1Plane)} v={scale(t2, v2Plane)} color={palette.r} opacity={0.25} />
            <Point3D pos={x0Plane} color={palette.u} label={`x₀${fmtVec(x0Plane, 0)}`} />
            <Arrow3D from={x0Plane} to={add(x0Plane, v1Plane)} color={palette.v} label="v₁" />
            <Arrow3D from={x0Plane} to={add(x0Plane, v2Plane)} color={palette.w} label="v₂" />
            <Point3D pos={planePt} color={palette.r} radius={0.18} label={`x(t₁,t₂)${fmtVec(planePt, 1)}`} />
          </Scene3D>

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="t₁ ∈ [−4, 4]" value={t1} min={-4} max={4} step={0.2} onChange={setT1} color={palette.v} />
              <Slider label="t₂ ∈ [−4, 4]" value={t2} min={-4} max={4} step={0.2} onChange={setT2} color={palette.w} />
            </div>
            <div className="flex flex-wrap gap-2">
              <VecInput label="x₀ =" value={x0Plane} onChange={setX0Plane} color={palette.u} min={-6} max={6} />
              <VecInput label="v₁ =" value={v1Plane} onChange={setV1Plane} color={palette.v} min={-5} max={5} />
              <VecInput label="v₂ =" value={v2Plane} onChange={setV2Plane} color={palette.w} min={-5} max={5} />
            </div>
            <PresetBar
              presets={[{ id: "ex2", label: PLANE_PRESETS.ex2.label }]}
              onSelect={() => {
                setX0Plane(PLANE_PRESETS.ex2.x0);
                setV1Plane(PLANE_PRESETS.ex2.v1);
                setV2Plane(PLANE_PRESETS.ex2.v2);
                setT1(1);
                setT2(1);
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <MetricCard label="Point x(t₁, t₂)" accent={palette.r}>
                {fmtVec(planePt, 2)}
              </MetricCard>
              <MetricCard label="Plane check (x − y + 2z)" accent={palette.w}>
                {fmt(planePt[0] - planePt[1] + 2 * planePt[2], 2)}
              </MetricCard>
            </div>
          </div>
        </>
      )}

      {lab === "r4" && (
        <div className="space-y-4">
          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="font-sans text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Example 3(a) — Line in R⁴
            </div>
            <D>{String.raw`\mathbf{x} = t(5, -3, 6, 1)`}</D>
            <Slider label="Parameter t" value={tR4} min={-5} max={5} step={0.25} onChange={setTR4} color={palette.u} />
            <div className="grid grid-cols-4 gap-2">
              {r4LinePt.map((val, i) => (
                <MetricCard key={i} label={`x_${i + 1}`} accent={palette.u}>
                  {fmt(val, 2)}
                </MetricCard>
              ))}
            </div>
          </div>

          <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="font-sans text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Example 3(b) — Plane in R⁴
            </div>
            <D>{String.raw`\mathbf{x} = (2, -1, 0, 3) + t_1(1, 5, 2, -4) + t_2(0, 7, -8, 6)`}</D>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="t₁" value={t1R4} min={-4} max={4} step={0.25} onChange={setT1R4} color={palette.v} />
              <Slider label="t₂" value={t2R4} min={-4} max={4} step={0.25} onChange={setT2R4} color={palette.w} />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {r4PlanePt.map((val, i) => (
                <MetricCard key={i} label={`x_${i + 1}`} accent={palette.r}>
                  {fmt(val, 2)}
                </MetricCard>
              ))}
            </div>
          </div>
        </div>
      )}

      {lab === "homog" && (
        <>
          <PresetBar
            activeId={homogId}
            presets={Object.entries(HOMOGENEOUS_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
            onSelect={(id) => {
              const key = id as keyof typeof HOMOGENEOUS_PRESETS;
              setHomogId(key);
              const A = HOMOGENEOUS_PRESETS[key].A;
              setRows([[...A[0]] as Vec3, [...A[1]] as Vec3, [...A[2]] as Vec3]);
            }}
          />

          <Scene3D extent={5} cameraPosition={[8, 6.5, 6]}>
            {/* Row vectors of A */}
            <Arrow3D to={rows[0]} color={palette.v} label="r₁" />
            <Arrow3D to={rows[1]} color={palette.x} label="r₂" />
            <Arrow3D to={rows[2]} color={palette.warn} label="r₃" />

            {/* Solution space of Ax = 0 */}
            {solDim === 0 && <Point3D pos={[0, 0, 0]} color={palette.u} radius={0.2} label="Only x = 0" />}
            {solDim === 1 && (
              <>
                <InfiniteLine3D point={[0, 0, 0]} dir={basis[0]} color={palette.u} span={7} lineWidth={3.2} />
                <Arrow3D to={scale(2.5, basis[0])} color={palette.u} label="x (solution)" />
              </>
            )}
            {solDim === 2 && (
              <>
                <PlanePatch3D point={[0, 0, 0]} normal={solPlaneNormal} color={palette.u} size={8} opacity={0.34} />
                <Arrow3D to={scale(2, basis[0])} color={palette.u} label="x₁" />
                <Arrow3D to={scale(2, basis[1])} color={palette.w} label="x₂" />
              </>
            )}
          </Scene3D>

          <div className="space-y-2.5 glass-tile rounded-2xl p-4 sm:p-5">
            <div className="space-y-1.5">
              {rows.map((r, i) => (
                <VecInput
                  key={i}
                  label={`r${i + 1} =`}
                  value={r}
                  color={i === 0 ? palette.v : i === 1 ? palette.x : palette.warn}
                  min={-6}
                  max={6}
                  onChange={(next) => {
                    const copy = [...rows] as [Vec3, Vec3, Vec3];
                    copy[i] = next;
                    setRows(copy);
                  }}
                />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <MetricCard label="Solution space of Ax = 0" accent={palette.u}>
                {solDim === 0
                  ? "Trivial {0} (rank 3)"
                  : solDim === 1
                    ? `Line: t${fmtVec(basis[0], 2)}`
                    : `Plane spanned by ${fmtVec(basis[0], 2)}, ${fmtVec(basis[1], 2)}`}
              </MetricCard>
              <MetricCard label="Dot product check (rᵢ · x)" accent={palette.w}>
                {basis.length === 0
                  ? "rᵢ · 0 = 0"
                  : rows.map((r, i) => `r${i + 1}·x=${fmt(dot(r, basis[0]), 2)}`).join(" · ")}
              </MetricCard>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
