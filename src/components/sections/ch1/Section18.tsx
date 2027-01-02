"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH1 } from "@/data/chapter1";
import { degToRad, det, fmt, matMul, matVec, type Vec2 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

type Preset18 = "rot" | "refx" | "refy" | "refo" | "scale" | "shear";

export function useSection18() {
  const [mode, setMode] = useState<"single" | "compose">("single");
  const [preset, setPreset] = useState<Preset18>("rot");
  const [thetaDeg, setThetaDeg] = useState(45);
  const [A, setA] = useState<number[][]>([
    [Math.cos(Math.PI / 4), -Math.sin(Math.PI / 4)],
    [Math.sin(Math.PI / 4), Math.cos(Math.PI / 4)],
  ]);

  // Composition mode: T1 (Reflection across x-axis) and T2 (Rotation by theta)
  const [order, setOrder] = useState<"A1A2" | "A2A1">("A1A2");
  const A1 = useMemo(
    () => [
      [1, 0],
      [0, -1],
    ],
    [],
  );
  const A2 = useMemo(() => {
    const r = degToRad(thetaDeg);
    return [
      [Math.cos(r), -Math.sin(r)],
      [Math.sin(r), Math.cos(r)],
    ];
  }, [thetaDeg]);

  const A1A2 = useMemo(() => matMul(A1, A2), [A1, A2]);
  const A2A1 = useMemo(() => matMul(A2, A1), [A1, A2]);

  const activeMatrix = mode === "single" ? A : order === "A1A2" ? A1A2 : A2A1;
  const detVal = useMemo(() => det(activeMatrix), [activeMatrix]);
  const palette = usePalette();

  const applyPreset = (p: Preset18, deg = thetaDeg) => {
    setPreset(p);
    const r = degToRad(deg);
    if (p === "rot") {
      setA([
        [Number(Math.cos(r).toFixed(3)), Number((-Math.sin(r)).toFixed(3))],
        [Number(Math.sin(r).toFixed(3)), Number(Math.cos(r).toFixed(3))],
      ]);
    } else if (p === "refx") {
      setA([
        [1, 0],
        [0, -1],
      ]);
    } else if (p === "refy") {
      setA([
        [-1, 0],
        [0, 1],
      ]);
    } else if (p === "refo") {
      setA([
        [-1, 0],
        [0, -1],
      ]);
    } else if (p === "scale") {
      setA([
        [2, 0],
        [0, 0.5],
      ]);
    } else {
      setA([
        [1, 1.2],
        [0, 1],
      ]);
    }
  };

  const leftPane = (
    <div>
      <section id="t18-ops">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Matrix Transformations &amp; Standard Operators
        </h3>
        <Callout kind="theorem" tag="Theorem 1.8.3" title="Standard Matrix of a Linear Transformation">
          <Md>{`
Every linear transformation $T:\\mathbb{R}^2 \\to \\mathbb{R}^2$ is a matrix transformation $T(\\mathbf{x}) = A\\mathbf{x}$ whose columns are the images of the standard basis vectors:
$$A = \\begin{bmatrix}T(\\mathbf{e}_1) & T(\\mathbf{e}_2)\\end{bmatrix}$$
The unit square maps to the parallelogram spanned by $T(\\mathbf{e}_1)$ and $T(\\mathbf{e}_2)$, with signed area $\\det(A)$.
          `}</Md>
        </Callout>
      </section>

      <section id="t18-comp" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Composition of Matrix Operators
        </h3>
        <Callout
          kind="definition"
          title="Composition Tâ‚ âˆ˜ Tâ‚‚ and Order Dependence"
          action={{
            label: "Compare Aâ‚Aâ‚‚ vs Aâ‚‚Aâ‚",
            onClick: () => setMode("compose"),
          }}
        >
          <Md>{`
Applying $T_2$ first and then $T_1$ yields $(T_1 \\circ T_2)(\\mathbf{x}) = A_1(A_2\\mathbf{x}) = (A_1A_2)\\mathbf{x}$. Because matrix multiplication is non-commutative, reflecting then rotating ($A_2 A_1$) generally differs from rotating then reflecting ($A_1 A_2$).
          `}</Md>
        </Callout>
      </section>

      <section id="t18-check" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Concept Check</h3>
        <ConceptCheckList items={CONCEPT_CHECKS_CH1["1.8"]} />
      </section>
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-4">
      <PillTabs
        value={mode}
        onChange={setMode}
        options={[
          { id: "single", label: "Single Operator T(x) = Ax", badge: "1.8" },
          { id: "compose", label: "Composition Tâ‚ âˆ˜ Tâ‚‚", badge: "1.9" },
        ]}
      />

      <div className="glass-tile flex flex-col gap-3 rounded-2xl p-4">
        {mode === "single" ? (
          <>
            <PresetBar
              activeId={preset}
              onSelect={(id) => applyPreset(id as Preset18)}
              presets={[
                { id: "rot", label: "Rotation R_Î¸" },
                { id: "refx", label: "Reflect x-axis" },
                { id: "refy", label: "Reflect y-axis" },
                { id: "refo", label: "Reflect origin" },
                { id: "scale", label: "Scaling" },
                { id: "shear", label: "Horizontal Shear" },
              ]}
            />
            {preset === "rot" && (
              <Slider
                label="Rotation angle Î¸"
                value={thetaDeg}
                min={-180}
                max={180}
                step={5}
                display={`${thetaDeg}Â°`}
                onChange={(deg) => {
                  setThetaDeg(deg);
                  applyPreset("rot", deg);
                }}
              />
            )}
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1A1A1A] dark:text-white">
                <M>{String.raw`A_1`}</M> = Reflect across x-axis, <M>{String.raw`A_2`}</M> = Rotate by {thetaDeg}Â°
              </span>
              <PillTabs
                value={order}
                onChange={setOrder}
                options={[
                  { id: "A1A2", label: "Aâ‚Aâ‚‚ (Rotate â†’ Reflect)" },
                  { id: "A2A1", label: "Aâ‚‚Aâ‚ (Reflect â†’ Rotate)" },
                ]}
              />
            </div>
            <Slider
              label="Rotation angle Î¸ for Aâ‚‚"
              value={thetaDeg}
              min={-180}
              max={180}
              step={5}
              display={`${thetaDeg}Â°`}
              onChange={setThetaDeg}
            />
          </div>
        )}

        <div className="h-[320px] w-full overflow-hidden rounded-xl border border-[#E5E5E7] dark:border-[#2A2A2E]">
          <Canvas2D
            range={3.5}
            className="h-[320px] w-full"
            draw={(api) => {
              api.drawGrid();
              const sq: Vec2[] = [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ];
              // Original unit square (dashed outline)
              for (let i = 0; i < 4; i++) {
                api.drawSegment(sq[i], sq[(i + 1) % 4], "rgba(100,116,139,0.55)", { width: 1.5, dashed: true });
              }

              // Transformed unit square
              const tSq: Vec2[] = sq.map((p) => {
                const v = matVec(activeMatrix, p);
                return [v[0], v[1]] as Vec2;
              });
              api.drawPolygon(
                tSq,
                detVal < 0 ? "rgba(220,38,38,0.18)" : "rgba(37,99,235,0.18)",
                detVal < 0 ? "#DC2626" : palette.u,
              );

              // Transformed basis vectors T(e1), T(e2)
              api.drawArrow([0, 0], tSq[1], palette.u, { label: "T(eâ‚)" });
              api.drawArrow([0, 0], tSq[3], palette.v, { label: "T(eâ‚‚)" });
            }}
          />
        </div>

        <div className="flex flex-wrap items-start gap-4">
          {mode === "single" ? (
            <MatrixGridInput label="Standard Matrix A" matrix={A} onChange={setA} step={0.1} />
          ) : (
            <>
              <MatrixDisplay label="Aâ‚Aâ‚‚ (Rotate then Reflect)" matrix={A1A2} />
              <MatrixDisplay label="Aâ‚‚Aâ‚ (Reflect then Rotate)" matrix={A2A1} />
            </>
          )}
          <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
            <MetricCard label="Area Scale |det(A)|" accent={palette.u}>
              {fmt(Math.abs(detVal), 2)} (det = {fmt(detVal, 2)})
            </MetricCard>
            <MetricCard label="Orientation" accent={detVal < 0 ? "#DC2626" : "#059669"}>
              {detVal < -1e-6 ? "Reversed (reflection)" : detVal > 1e-6 ? "Preserved" : "Collapsed (singular)"}
            </MetricCard>
          </div>
        </div>

        {mode === "compose" && (
          <D>{String.raw`A_1A_2 \ne A_2A_1 \quad\text{whenever }\sin\theta \ne 0`}</D>
        )}
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
