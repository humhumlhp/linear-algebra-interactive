"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH6, EX65_LINE_POINTS, EX65_QUAD_POINTS } from "@/data/chapter6";
import { fmt, polyLeastSquares, type Vec2 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Toggle } from "@/components/ui/Controls";
import { MatrixDisplay } from "@/components/ui/MatrixEditor";

export function useSection65() {
  const [pts, setPts] = useState<Vec2[]>([...EX65_LINE_POINTS]);
  const [degree, setDegree] = useState<1 | 2 | 3>(1);
  const [showResiduals, setShowResiduals] = useState(true);

  const palette = usePalette();
  const fit = polyLeastSquares(pts, degree);

  const polyLatex = () => {
    const terms = fit.coeffs.map((c, i) => {
      const val = fmt(c, 3);
      if (i === 0) return val;
      if (i === 1) return `${c >= 0 ? "+" : ""}${val}x`;
      return `${c >= 0 ? "+" : ""}${val}x^${i}`;
    });
    return `y = ${terms.join(" ")}`;
  };

  const leftPane = (
    <div>
      <section id="t65-line">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Least Squares Straight Line Fit</h3>
        <Callout kind="theorem" tag="Theorem 6.5.1" title="Uniqueness of the Least Squares Line">
          <Md>{`
Given $n \\ge 2$ data points $(x_1, y_1), \\dots, (x_n, y_n)$ not all on a vertical line, the unique straight line $y = a^* + b^* x$ minimizing the sum of squared vertical residuals $\\sum (y_i - (a + bx_i))^2$ solves the normal system:
$$M^T M \\begin{bmatrix}a^*\\\\b^*\\end{bmatrix} = M^T \\mathbf{y}, \\qquad M = \\begin{bmatrix}1 & x_1\\\\ \\vdots & \\vdots\\\\ 1 & x_n\\end{bmatrix}$$
          `}</Md>
        </Callout>
        <Callout
          kind="example"
          tag="Example 1"
          title="Straight Line Fit to Four Points"
          action={{
            label: "Load Example 1",
            onClick: () => {
              setPts([...EX65_LINE_POINTS]);
              setDegree(1);
            },
          }}
        >
          For <M>(0,1), (1,3), (2,4), (3,4)</M>, the normal system gives <M>{String.raw`y = 1.5 + x`}</M> with{" "}
          <M>{String.raw`\text{SSE} = 0.5`}</M>.
        </Callout>
      </section>

      <section id="t65-poly" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Quadratic &amp; Polynomial Curve Fitting</h3>
        <Md>{`
Fitting a degree-$d$ polynomial $y = c_0 + c_1 x + \\cdots + c_d x^d$ simply adds columns $x_i^2, \\dots, x_i^d$ to the Vandermonde design matrix $M$. The normal system $M^T M \\mathbf{v} = M^T \\mathbf{y}$ remains **linear** in the unknown coefficients!
        `}</Md>
        <Callout
          kind="example"
          tag="Example 3"
          title="Fitting a Quadratic Curve (Free Fall)"
          action={{
            label: "Load Quadratic Preset",
            onClick: () => {
              setPts(EX65_QUAD_POINTS.map(([x, y]) => [x * 6, y * 3.5] as Vec2));
              setDegree(2);
            },
          }}
        >
          Newton&apos;s free-fall law <M>{String.raw`s = s_0 + v_0 t + \frac{1}{2}gt^2`}</M> is quadratic in time <M>t</M> but linear in the parameters <M>{String.raw`(s_0, v_0, \frac{1}{2}g)`}</M>.
        </Callout>
      </section>

      <ConceptCheckList id="t65-check" items={CONCEPT_CHECKS_CH6["6.5"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PillTabs
          value={String(degree)}
          onChange={(v) => setDegree(Number(v) as 1 | 2 | 3)}
          options={[
            { id: "1", label: "Degree 1 (Line)" },
            { id: "2", label: "Degree 2 (Quadratic)" },
            { id: "3", label: "Degree 3 (Cubic)" },
          ]}
        />
        <Toggle label="Show residuals eᵢ" checked={showResiduals} onChange={setShowResiduals} />
      </div>

      <PresetBar
        presets={[
          { id: "ex1", label: "Ex. 1: (0,1),(1,3),(2,4),(3,4)" },
          { id: "quad", label: "Parabolic data" },
          { id: "cubic", label: "S-curve data" },
        ]}
        onSelect={(id) => {
          if (id === "ex1") {
            setPts([...EX65_LINE_POINTS]);
            setDegree(1);
          } else if (id === "quad") {
            setPts([
              [-3, 3.5],
              [-1, 0.5],
              [1, 0.5],
              [3, 3.8],
            ]);
            setDegree(2);
          } else {
            setPts([
              [-3, -2.5],
              [-1, 1.5],
              [1, -0.8],
              [3, 3.0],
            ]);
            setDegree(3);
          }
        }}
      />

      <Canvas2D
        range={5.5}
        snap
        handles={pts.map((p, i) => ({ id: String(i), pos: p, color: palette.v, label: `P${i + 1}` }))}
        onDrag={(id, pos) => {
          const idx = Number(id);
          setPts((prev) => prev.map((p, i) => (i === idx ? pos : p)));
        }}
        draw={(api) => {
          api.drawGrid();
          // Plot fitted polynomial curve
          api.ctx.save();
          api.ctx.strokeStyle = api.palette.u;
          api.ctx.lineWidth = 2.8;
          api.ctx.beginPath();
          let started = false;
          for (let x = -5.5; x <= 5.5; x += 0.08) {
            const y = fit.predict(x);
            if (!Number.isFinite(y) || Math.abs(y) > 9) {
              started = false;
              continue;
            }
            const [px, py] = api.toPx([x, y]);
            if (!started) {
              api.ctx.moveTo(px, py);
              started = true;
            } else {
              api.ctx.lineTo(px, py);
            }
          }
          api.ctx.stroke();
          api.ctx.restore();

          // Draw vertical residual segments
          if (showResiduals) {
            pts.forEach(([x, y]) => {
              const yhat = fit.predict(x);
              api.drawSegment([x, y], [x, yhat], "#2563EB", { dashed: true, width: 2 });
            });
          }
          pts.forEach((p, i) => api.drawPoint(p, api.palette.v, { radius: 5.5, label: `P${i + 1}` }));
        }}
      />

      <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
        <D>{polyLatex()}</D>
        <div className="grid grid-cols-2 gap-2">
          <MetricCard label="Sum of Squared Errors (SSE)" accent={palette.bad}>
            {fmt(fit.sse, 4)}
          </MetricCard>
          <MetricCard label="RMS Error √(SSE/n)" accent={palette.u}>
            {fmt(Math.sqrt(fit.sse / pts.length), 4)}
          </MetricCard>
        </div>
        <div className="flex flex-wrap items-start gap-4">
          <MatrixDisplay label="MᵀM" matrix={fit.normalA} />
          <MatrixDisplay label="Mᵀy" matrix={fit.normalB.map((y) => [y])} />
        </div>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
