"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH6 } from "@/data/chapter6";
import { evalFourier, fmt, fourierCoefficients, l2ErrorOnInterval } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Canvas2D } from "@/components/canvas/Canvas2D";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PresetBar, Slider } from "@/components/ui/Controls";

type WavePreset = "ex1" | "square" | "triangle";

const WAVES: Record<WavePreset, { label: string; formula: string; fn: (x: number) => number }> = {
  ex1: {
    label: "Ex. 1: f(x) = x on [0, 2π]",
    formula: String.raw`f(x) = x \approx \pi - 2\sum_{k=1}^{n}\frac{\sin kx}{k}`,
    fn: (x) => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
  },
  square: {
    label: "Square Wave (Gibbs Phenomenon)",
    formula: String.raw`f(x) = \operatorname{sgn}(\sin x) \approx \frac{4}{\pi}\sum_{k\text{ odd}}\frac{\sin kx}{k}`,
    fn: (x) => {
      const m = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      return m < Math.PI ? 1.5 : -1.5;
    },
  },
  triangle: {
    label: "Triangle Wave",
    formula: String.raw`f(x) = |x - \pi| \text{ on } [0, 2\pi]`,
    fn: (x) => {
      const m = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      return Math.abs(m - Math.PI);
    },
  },
};

export function useSection66() {
  const [wave, setWave] = useState<WavePreset>("ex1");
  const [order, setOrder] = useState(5);

  const palette = usePalette();
  const active = WAVES[wave];

  const coeffs = useMemo(() => fourierCoefficients(active.fn, order, 400), [active, order]);
  const errL2 = useMemo(
    () => l2ErrorOnInterval(active.fn, (x) => evalFourier(coeffs, x), 300),
    [active, coeffs],
  );

  const leftPane = (
    <div>
      <section id="t66-best">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Best Approximation in <M>C[a, b]</M></h3>
        <Md>{`
In the inner product space $C[0, 2\\pi]$ with $\\langle f, g\\rangle = \\int_0^{2\\pi} f(x)g(x)\\,dx$, the **mean-square error** between $f$ and an approximation $g$ is $\\|f - g\\|^2 = \\int_0^{2\\pi} [f(x) - g(x)]^2\\,dx$. By the Best Approximation Theorem (6.4.1), the closest approximation in any finite-dimensional subspace $W$ is the orthogonal projection $\\operatorname{proj}_W f$.
        `}</Md>
      </section>

      <section id="t66-fourier" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1C1C1E] dark:text-white">Fourier Series on <M>[0, 2\pi]</M></h3>
        <Callout kind="theorem" tag="Theorem 6.6.1" title="n-th Order Fourier Approximation">
          <Md>{`
Because the trigonometric functions $\\{1, \\cos x, \\sin x, \\dots, \\cos nx, \\sin nx\\}$ are **mutually orthogonal** on $[0, 2\\pi]$, the best least-squares approximation to $f(x)$ by a trigonometric polynomial of order $\\le n$ is:
$$S_n(x) = \\frac{a_0}{2} + \\sum_{k=1}^{n} \\left(a_k\\cos kx + b_k\\sin kx\\right)$$
where $a_k = \\frac{1}{\\pi}\\int_0^{2\\pi} f(x)\\cos kx\\,dx$ and $b_k = \\frac{1}{\\pi}\\int_0^{2\\pi} f(x)\\sin kx\\,dx$.
          `}</Md>
        </Callout>

        <Callout
          kind="example"
          tag="Example 1"
          title="Fourier Series of f(x) = x on [0, 2π]"
          action={{
            label: "Load Example 1",
            onClick: () => {
              setWave("ex1");
              setOrder(5);
            },
          }}
        >
          Computing the integrals gives <M>{String.raw`a_0 = 2\pi`}</M>, <M>{String.raw`a_k = 0`}</M> (<M>{String.raw`k \ge 1`}</M>), and{" "}
          <M>{String.raw`b_k = -2/k`}</M>. Slide the order <M>n</M> up to watch <M>S_n(x)</M> converge and observe the **Gibbs overshoot** at jump discontinuities!
        </Callout>
      </section>

      <ConceptCheckList id="t66-check" items={CONCEPT_CHECKS_CH6["6.6"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PresetBar
        activeId={wave}
        presets={Object.entries(WAVES).map(([id, w]) => ({ id, label: w.label }))}
        onSelect={(id) => setWave(id as WavePreset)}
      />

      <Canvas2D
        range={4.2}
        draw={(api) => {
          api.drawGrid();
          // Map x ∈ [0, 2π] onto world X ∈ [-3.2, 3.2], y scaled cleanly into [-3.2, 3.2]
          const xToWorld = (x: number) => ((x - Math.PI) / Math.PI) * 3.4;
          const yToWorld = (y: number) => (wave === "ex1" ? (y - Math.PI) * 0.9 : wave === "triangle" ? (y - 1.5) * 1.4 : y * 1.5);

          // Target function f(x) (muted cobalt)
          api.ctx.save();
          api.ctx.strokeStyle = "#74747B";
          api.ctx.lineWidth = 2;
          api.ctx.setLineDash([6, 4]);
          api.ctx.beginPath();
          for (let i = 0; i <= 240; i++) {
            const x = (2 * Math.PI * i) / 240;
            const [px, py] = api.toPx([xToWorld(x), yToWorld(active.fn(x))]);
            if (i === 0) api.ctx.moveTo(px, py);
            else api.ctx.lineTo(px, py);
          }
          api.ctx.stroke();
          api.ctx.restore();

          // Fourier partial sum S_n(x) (hot vermilion!)
          api.ctx.save();
          api.ctx.strokeStyle = "#2563EB";
          api.ctx.lineWidth = 2.8;
          api.ctx.beginPath();
          for (let i = 0; i <= 300; i++) {
            const x = (2 * Math.PI * i) / 300;
            const [px, py] = api.toPx([xToWorld(x), yToWorld(evalFourier(coeffs, x))]);
            if (i === 0) api.ctx.moveTo(px, py);
            else api.ctx.lineTo(px, py);
          }
          api.ctx.stroke();
          api.ctx.restore();

          api.drawLabel([-3.4, 3.3], "Dashed: f(x)  |  Solid: Fourier Sₙ(x)", "#1C1C1E", [0, 0]);
        }}
      />

      <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
        <Slider
          label="Fourier Order n (harmonics)"
          value={order}
          min={1}
          max={25}
          step={1}
          onChange={setOrder}
          display={`n = ${order}`}
          color="#2563EB"
        />

        <D>{active.formula}</D>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <MetricCard label="L² Error ‖f − Sₙ‖" accent={palette.bad}>
            {fmt(errL2, 4)}
          </MetricCard>
          <MetricCard label="a₀ / 2 (DC offset)" accent={palette.u}>
            {fmt(coeffs.a0 / 2, 3)}
          </MetricCard>
          <MetricCard label="b₁, b₂, b₃" accent={palette.w}>
            {coeffs.b
              .slice(0, 3)
              .map((v) => fmt(v, 2))
              .join(", ")}
          </MetricCard>
        </div>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
