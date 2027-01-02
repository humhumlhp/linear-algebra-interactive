"use client";

import { useMemo, useState } from "react";
import { Inline, Tex } from "@/components/math/Tex";
import { evaluateEquivalenceStatements, fmt, matLatex } from "@/lib/linalg";

const PRESETS: Record<
  string,
  { readonly label: string; readonly n: 2 | 3 | 4; readonly matrix: number[][] }
> = {
  inv3: {
    label: "Invertible 3×3",
    n: 3,
    matrix: [
      [2, 1, 0],
      [1, 3, 1],
      [0, 1, 2],
    ],
  },
  sing3: {
    label: "Singular 3×3 (R2 = 2·R1)",
    n: 3,
    matrix: [
      [1, 2, 3],
      [2, 4, 6],
      [1, 0, -1],
    ],
  },
  triZero: {
    label: "Triangular (λ = 0 on diag)",
    n: 3,
    matrix: [
      [2, 4, -1],
      [0, 0, 3],
      [0, 0, -5],
    ],
  },
  inv2: {
    label: "Invertible 2×2",
    n: 2,
    matrix: [
      [3, 1],
      [2, 5],
    ],
  },
  sing2: {
    label: "Singular 2×2",
    n: 2,
    matrix: [
      [2, -4],
      [-1, 2],
    ],
  },
  inv4: {
    label: "Invertible 4×4",
    n: 4,
    matrix: [
      [2, 1, 0, 0],
      [1, 2, 1, 0],
      [0, 1, 2, 1],
      [0, 0, 1, 2],
    ],
  },
};

export function EquivalenceTracker({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [matrix, setMatrix] = useState<number[][]>(PRESETS.inv3.matrix.map((r) => [...r]));

  const evalResult = useMemo(() => evaluateEquivalenceStatements(matrix), [matrix]);

  if (!open) return null;

  const setSize = (n: 2 | 3 | 4) => {
    const preset = n === 2 ? PRESETS.inv2 : n === 3 ? PRESETS.inv3 : PRESETS.inv4;
    setMatrix(preset.matrix.map((r) => [...r]));
  };

  const updateCell = (r: number, c: number, raw: string) => {
    const val = raw === "" || raw === "-" ? 0 : Number(raw);
    if (!Number.isFinite(val)) return;
    setMatrix((prev) => prev.map((row, i) => (i === r ? row.map((x, j) => (j === c ? val : x)) : row)));
  };

  const makeSingularFromCurrent = () => {
    setMatrix((prev) => {
      if (prev.length < 2) return prev;
      return prev.map((row, i) => (i === prev.length - 1 ? [...prev[0]] : [...row]));
    });
  };

  const statusBannerCls = evalResult.allHold
    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
    : "border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-200";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111113]/50"
      role="dialog"
      aria-modal="true"
      aria-label="Global Equivalence Theorem Tracker"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-[#E5E5E7] bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#111113]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E5E7] bg-white px-6 py-5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  evalResult.allHold ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
              <h2 className="font-display text-lg font-bold tracking-tight text-[#1A1A1A] dark:text-white">
                Global Equivalence Theorem Tracker
              </h2>
            </div>
            <p className="mt-1 font-sans text-xs text-[#555555] dark:text-[#A1A1AA]">
              Theorems 1.5.3 → 1.6.4 → 2.3.8 → 4.9.8 → 5.1.5 → 6.4.5 · Edit <Inline>{"$A$"}</Inline> to watch every condition flip together.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Equivalence Tracker"
            className="rounded-lg border border-[#E5E5E7] bg-white p-2 text-[#555555] transition-all duration-200 hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="thin-scroll flex-1 space-y-6 overflow-y-auto p-6">
          {/* Interactive Matrix Editor + Presets */}
          <div className="glass-panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase text-[#555555] dark:text-[#A1A1AA]">Size:</span>
                {([2, 3, 4] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={`rounded-lg px-3 py-1 font-mono text-xs font-semibold transition-all duration-200 ${
                      matrix.length === sz
                        ? "bg-[#2563EB] text-white"
                        : "border border-[#E5E5E7] bg-[#FAFAF8] text-[#555555] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#111113]"
                    }`}
                  >
                    {sz}×{sz}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={makeSingularFromCurrent}
                className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 font-sans text-xs font-semibold text-rose-700 transition-all duration-200 hover:bg-rose-500/20 dark:text-rose-300"
              >
                Break Invertibility (Copy Row 1 → Last)
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(PRESETS).map(([key, p]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMatrix(p.matrix.map((r) => [...r]))}
                  className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#555555]">
                  Test Matrix A (click any cell to edit)
                </div>
                <div
                  className="inline-grid gap-1.5 rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] p-2.5 dark:border-[#2A2A2E] dark:bg-[#111113]"
                  style={{ gridTemplateColumns: `repeat(${matrix.length}, minmax(0, 1fr))` }}
                >
                  {matrix.map((row, r) =>
                    row.map((val, c) => (
                      <input
                        key={`${r}-${c}`}
                        type="number"
                        step="any"
                        aria-label={`A[${r + 1},${c + 1}]`}
                        value={val}
                        onChange={(e) => updateCell(r, c, e.target.value)}
                        className="num w-14 rounded border border-[#E5E5E7] bg-white px-2 py-1 text-center font-mono text-xs font-semibold text-[#1A1A1A] focus:border-[#2563EB] focus:outline-none dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white"
                      />
                    )),
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#555555]">
                  Live Invariants &amp; RREF(A)
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                  <div className="rounded border border-[#E5E5E7] bg-[#FAFAF8] px-2 py-1.5 dark:border-[#2A2A2E] dark:bg-[#111113]">
                    <div className="text-[10px] text-[#555555]">det(A)</div>
                    <div className="font-bold text-[#1A1A1A] dark:text-white">{fmt(evalResult.detA, 2)}</div>
                  </div>
                  <div className="rounded border border-[#E5E5E7] bg-[#FAFAF8] px-2 py-1.5 dark:border-[#2A2A2E] dark:bg-[#111113]">
                    <div className="text-[10px] text-[#555555]">rank(A)</div>
                    <div className="font-bold text-[#1A1A1A] dark:text-white">
                      {evalResult.rankA}/{evalResult.n}
                    </div>
                  </div>
                  <div className="rounded border border-[#E5E5E7] bg-[#FAFAF8] px-2 py-1.5 dark:border-[#2A2A2E] dark:bg-[#111113]">
                    <div className="text-[10px] text-[#555555]">det(AᵀA)</div>
                    <div className="font-bold text-[#1A1A1A] dark:text-white">{fmt(evalResult.detAtA, 2)}</div>
                  </div>
                </div>
                <Tex display className="my-1! py-2! text-xs">
                  {String.raw`\operatorname{RREF}(A) = ${matLatex(evalResult.rrefA, 2)}`}
                </Tex>
              </div>
            </div>
          </div>

          {/* All-or-Nothing Status Banner */}
          <div className={`rounded-lg border px-4 py-3 font-sans text-xs font-semibold ${statusBannerCls}`}>
            {evalResult.allHold
              ? `ALL ${evalResult.items.length} EQUIVALENT STATEMENTS HOLD SIMULTANEOUSLY (A is invertible).`
              : `ALL ${evalResult.items.length} EQUIVALENT STATEMENTS FAIL SIMULTANEOUSLY (A is singular).`}
          </div>

          {/* Growing Chain of Theorems */}
          <div className="space-y-2">
            {evalResult.items.map((item) => (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 transition ${
                  item.holds
                    ? "border-emerald-500/35 bg-emerald-500/[0.06] dark:border-emerald-400/25 dark:bg-emerald-500/10"
                    : "border-rose-500/35 bg-rose-500/[0.06] dark:border-rose-400/25 dark:bg-rose-500/10"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white ${
                        item.holds ? "bg-emerald-600" : "bg-rose-600"
                      }`}
                    >
                      {item.holds ? "✓" : "✗"}
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1A1A1A] dark:bg-white/10 dark:text-white">
                      Chapter {item.chapter} · {item.theorem} {item.letter}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-xs leading-relaxed text-[#1A1A1A] dark:text-[#F4F4F5]">
                    <Inline>{item.statement}</Inline>
                  </p>
                </div>

                <div className="shrink-0 rounded border border-[#E5E5E7] bg-white px-2 py-1 font-mono text-[10px] text-[#555555] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8]">
                  <Inline>{item.witness}</Inline>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
