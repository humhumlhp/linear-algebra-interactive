"use client";

import { useEffect, useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH5, EX55_MARKOV_PRESETS } from "@/data/chapter5";
import {
  fmt,
  isRegularStochastic,
  markovSteadyState,
  markovTrajectory,
  matPowDirect,
} from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { Inline, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PresetBar, Slider } from "@/components/ui/Controls";
import { MatrixDisplay } from "@/components/ui/MatrixEditor";

type PresetKey = keyof typeof EX55_MARKOV_PRESETS;

function TransitionDiagram({
  P,
  states,
  probs,
  colors,
}: {
  P: readonly (readonly number[])[];
  states: readonly string[];
  probs: readonly number[];
  colors: readonly string[];
}) {
  const n = states.length;
  const nodes =
    n === 2
      ? [
          { x: 95, y: 78 },
          { x: 255, y: 78 },
        ]
      : [
          { x: 175, y: 36 },
          { x: 80, y: 124 },
          { x: 270, y: 124 },
        ];

  return (
    <svg viewBox="0 0 350 160" className="h-40 w-full rounded-xl border border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-white/5" aria-label="Markov state transition diagram">
      <defs>
        <marker id="mk-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="currentColor" className="text-slate-500" />
        </marker>
      </defs>

      {/* Directed edges from state j -> state i with probability P[i][j] */}
      {nodes.map((from, j) =>
        nodes.map((to, i) => {
          const w = P[i][j];
          if (w < 1e-4) return null;
          if (i === j) {
            // Self-loop badge above or beside node
            const lx = j === 0 && n === 2 ? from.x - 42 : j === 1 && n === 2 ? from.x + 42 : from.x;
            const ly = n === 3 && j === 0 ? from.y - 24 : n === 3 ? from.y + 28 : from.y - 34;
            return (
              <g key={`${i}-${j}`}>
                <text x={lx} y={ly} textAnchor="middle" className="fill-slate-500 font-mono text-[10px] font-bold">
                  â†» {fmt(w, 2)}
                </text>
              </g>
            );
          }
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const len = Math.hypot(dx, dy);
          const nx = -dy / len;
          const ny = dx / len;
          const bend = 22;
          const mx = (from.x + to.x) / 2 + nx * bend;
          const my = (from.y + to.y) / 2 + ny * bend;
          const sx = from.x + (dx / len) * 24;
          const sy = from.y + (dy / len) * 24;
          const ex = to.x - (dx / len) * 26;
          const ey = to.y - (dy / len) * 26;
          return (
            <g key={`${i}-${j}`}>
              <path
                d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="text-slate-400"
                markerEnd="url(#mk-arr)"
              />
              <text x={mx} y={my + 3} textAnchor="middle" className="fill-slate-700 font-mono text-[10px] font-bold dark:fill-slate-200">
                {fmt(w, 2)}
              </text>
            </g>
          );
        }),
      )}

      {/* State Nodes */}
      {nodes.map((nd, i) => (
        <g key={i}>
          <circle cx={nd.x} cy={nd.y} r="23" fill={colors[i]} fillOpacity="0.16" stroke={colors[i]} strokeWidth="2.4" />
          <text x={nd.x} y={nd.y - 2} textAnchor="middle" className="fill-slate-900 font-sans text-[10px] font-bold dark:fill-white">
            {states[i].replace("Company ", "").replace("Region ", "R").replace("State ", "S")}
          </text>
          <text x={nd.x} y={nd.y + 11} textAnchor="middle" className="font-mono text-[10px] font-bold" fill={colors[i]}>
            {fmt((probs[i] ?? 0) * 100, 1)}%
          </text>
        </g>
      ))}
    </svg>
  );
}

export function useSection55() {
  const [presetKey, setPresetKey] = useState<PresetKey>("ex8");
  const [rawInit, setRawInit] = useState<number[]>([...EX55_MARKOV_PRESETS.ex8.x0]);
  const [kStep, setKStep] = useState(10);
  const [playing, setPlaying] = useState(false);

  const palette = usePalette();
  const preset = EX55_MARKOV_PRESETS[presetKey];
  const P = preset.P;
  const n = P.length;
  const stateColors = [palette.u, palette.v, palette.w];

  // Normalize initial distribution to sum to 1
  const x0 = useMemo(() => {
    const slice = Array.from({ length: n }, (_, i) => Math.max(0, rawInit[i] ?? 0));
    const s = slice.reduce((a, b) => a + b, 0);
    return s > 1e-6 ? slice.map((x) => x / s) : Array.from({ length: n }, () => 1 / n);
  }, [rawInit, n]);

  const regular = useMemo(() => isRegularStochastic(P), [P]);
  const steady = useMemo(() => markovSteadyState(P), [P]);
  const trajectory = useMemo(() => markovTrajectory(P, x0, 30), [P, x0]);
  const Pk = useMemo(() => matPowDirect(P, kStep), [P, kStep]);
  const currentState = trajectory[kStep] ?? x0;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setKStep((k) => (k >= 30 ? 0 : k + 1));
    }, 220);
    return () => window.clearInterval(id);
  }, [playing]);

  const selectPreset = (key: PresetKey) => {
    setPresetKey(key);
    setRawInit([...EX55_MARKOV_PRESETS[key].x0]);
    setKStep(10);
    setPlaying(false);
  };

  const leftPane = (
    <div>
      <section id="t55-markov">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Markov Chains &amp; Stochastic Matrices</h3>
        <Md>{`
A **Markov chain** models a system that transitions probabilistically among $n$ states at discrete steps $k = 0, 1, 2, \\dots$. The state probabilities form a **probability vector** $\\mathbf{x}^{(k)}$ (nonnegative entries summing to $1$), governed by a column-stochastic **transition matrix** $P$:
$$\\mathbf{x}^{(k+1)} = P\\mathbf{x}^{(k)} = P^{k+1}\\mathbf{x}^{(0)}$$
        `}</Md>
      </section>

      <section id="t55-regular" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Regular Chains &amp; Steady-State Convergence</h3>
        <Callout kind="theorem" tag="Theorem 5.5.1" title="Convergence of Regular Markov Chains">
          <Md>{`
A stochastic matrix $P$ is **regular** if some positive integer power $P^m$ has all **strictly positive** entries. If $P$ is regular, then:
1. $P^k$ approaches a matrix $Q = [\\mathbf{q}\\ \\mathbf{q}\\ \\cdots\\ \\mathbf{q}]$ whose columns are all equal to a unique probability vector $\\mathbf{q}$ with strictly positive entries.
2. For **any** initial probability vector $\\mathbf{x}^{(0)}$, $P^k\\mathbf{x}^{(0)} \\to \\mathbf{q}$ as $k \\to \\infty$.
3. The **steady-state vector** $\\mathbf{q}$ is the unique probability eigenvector for $\\lambda = 1$: $(I - P)\\mathbf{q} = \\mathbf{0}$.
          `}</Md>
        </Callout>
      </section>

      <section id="t55-examples" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Textbook Applications &amp; Non-Regular Contrast</h3>
        <Callout
          kind="example"
          tag="Example 8"
          title="2-State Market Share"
          action={{ label: "Load Example 8", onClick: () => selectPreset("ex8") }}
        >
          With <M>{String.raw`P = \begin{bmatrix}0.8 & 0.1\\ 0.2 & 0.9\end{bmatrix}`}</M>, solving{" "}
          <M>{String.raw`(I-P)\mathbf{q} = \mathbf{0}`}</M> gives <M>{String.raw`\mathbf{q} = (1/3,\ 2/3)^T`}</M> regardless of initial market share!
        </Callout>
        <Callout
          kind="example"
          tag="Example 9"
          title="3-State Wildlife Migration"
          action={{ label: "Load Example 9", onClick: () => selectPreset("ex9") }}
        >
          A 3-region transition matrix with all positive entries converges to a unique equilibrium distribution across all three regions.
        </Callout>
        <Callout
          kind="example"
          tag="Examples 6 & 7"
          title="Non-Regular Periodic Chain"
          action={{ label: "Load Periodic Chain", onClick: () => selectPreset("ex7") }}
        >
          <M>{String.raw`P = \begin{bmatrix}0 & 1\\ 1 & 0\end{bmatrix}`}</M> satisfies <M>P^2 = I</M>, so it is **not regular** and oscillates endlessly without stabilizing.
        </Callout>
      </section>

      <ConceptCheckList id="t55-check" items={CONCEPT_CHECKS_CH5["5.5"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <PresetBar
        activeId={presetKey}
        presets={Object.entries(EX55_MARKOV_PRESETS).map(([id, p]) => ({ id, label: p.label }))}
        onSelect={(id) => selectPreset(id as PresetKey)}
      />

      {/* State-transition diagram */}
      <TransitionDiagram P={P} states={preset.states} probs={currentState} colors={stateColors} />

      {/* Stacked Probability Bar Chart over k = 0 .. 30 */}
      <div className="glass-tile space-y-3 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-sans text-xs font-bold text-slate-700 dark:text-slate-200">
            State Evolution x(k) for k = 0 â€¦ 30
          </span>
          <span
            className={`rounded-md px-2.5 py-0.5 font-mono text-[10px] font-bold ${
              regular
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
            }`}
          >
            {regular ? "Regular Chain (Converges âœ“)" : "Non-Regular (Periodic âœ—)"}
          </span>
        </div>

        <div className="flex h-32 items-end gap-[3px] rounded-xl border border-slate-200/70 bg-white/70 p-2 dark:border-white/10 dark:bg-white/5">
          {trajectory.map((vec, stepIdx) => {
            const isActive = stepIdx === kStep;
            return (
              <button
                key={stepIdx}
                type="button"
                onClick={() => setKStep(stepIdx)}
                title={`k = ${stepIdx}: (${vec.map((v) => fmt(v, 2)).join(", ")})`}
                className={`flex h-full flex-1 flex-col-reverse overflow-hidden rounded-sm transition ${
                  isActive ? "ring-2 ring-[#1A1A1A] dark:ring-white" : "opacity-80 hover:opacity-100"
                }`}
              >
                {vec.map((p, sIdx) => (
                  <div
                    key={sIdx}
                    style={{ height: `${Math.max(0, p * 100)}%`, backgroundColor: stateColors[sIdx] }}
                  />
                ))}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="rounded-xl bg-[#1A1A1A] px-3.5 py-1.5 font-sans text-xs font-semibold text-white transition hover:bg-[#2563EB]"
          >
            {playing ? "Pause" : "Play k = 0â†’30"}
          </button>
          <div className="min-w-[180px] flex-1">
            <Slider
              label="Time step k"
              value={kStep}
              min={0}
              max={30}
              step={1}
              onChange={setKStep}
              display={`k = ${kStep}`}
              color={palette.u}
            />
          </div>
        </div>

        {/* Adjustable initial distribution x0 */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {preset.states.map((st, idx) => (
            <Slider
              key={st}
              label={`Initial ${st}`}
              value={x0[idx]}
              min={0}
              max={1}
              step={0.05}
              display={`${fmt(x0[idx] * 100, 0)}%`}
              color={stateColors[idx]}
              onChange={(val) => {
                const next = [...x0];
                next[idx] = val;
                setRawInit(next);
              }}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <MetricCard label={`x(${kStep}) = P^${kStep} xâ‚€`} accent={palette.u}>
            ({currentState.map((v) => fmt(v, 3)).join(", ")})
          </MetricCard>
          <MetricCard label="Steady-State q: (I âˆ’ P)q = 0" accent={regular ? palette.good : palette.bad}>
            {regular && steady ? `(${steady.map((v) => fmt(v, 3)).join(", ")})` : "No convergence (oscillates)"}
          </MetricCard>
        </div>

        <div className="flex flex-wrap items-start gap-4 border-t border-slate-200/70 pt-3 dark:border-white/10">
          <MatrixDisplay label="Transition Matrix P" matrix={P} />
          <MatrixDisplay label={`P^${kStep} (converges to Q)`} matrix={Pk} digits={3} />
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-300">
          <Inline>{preset.note}</Inline>
        </div>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
