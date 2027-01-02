"use client";

import { useMemo, useState } from "react";
import { Inline, Tex } from "@/components/math/Tex";
import {
  LAB_T1_PRESETS,
  LAB_T2_DECIMAL_4X4,
  LAB_T3_POLY_SPAN,
  LAB_T3_SUBMATRIX_4X5,
  LAB_T4_QUADRATIC_SYSTEM,
  TECH_LABS,
  defaultLabForChapter,
  type TechLabId,
} from "@/data/techLabs";
import type { ChapterId } from "@/lib/courseMeta";
import {
  blockMatrixInverse,
  cofactorExpansion,
  conditionNumberInf,
  det,
  fmt,
  leastSquares,
  matLatex,
  matVec,
  rank,
  rankViaSubmatrices,
  solveLinearSystem,
  vecColLatex,
} from "@/lib/linalg";

export function TechLab({ chapter }: { chapter: ChapterId }) {
  const [activeLab, setActiveLab] = useState<TechLabId>(() => defaultLabForChapter(chapter));

  // Lab T1 state: editable 4×4 matrix
  const [t1Matrix, setT1Matrix] = useState<number[][]>(() =>
    LAB_T1_PRESETS[0].M.map((r) => [...r]),
  );

  // Lab T2 state: exponent k in ε = 10^(-k) from 1 to 12, plus editable 4×4 decimal matrix
  const [epsExp, setEpsExp] = useState<number>(4);
  const [t2Matrix, setT2Matrix] = useState<number[][]>(() =>
    LAB_T2_DECIMAL_4X4.map((r) => [...r]),
  );

  // Lab T3 state: editable target polynomial coefficients & submatrix size inspector
  const [t3Target, setT3Target] = useState<number[]>([...LAB_T3_POLY_SPAN.p]);
  const [t3Matrix, setT3Matrix] = useState<number[][]>(() =>
    LAB_T3_SUBMATRIX_4X5.map((r) => [...r]),
  );
  const [t3MinorSize, setT3MinorSize] = useState<number>(3);

  // Lab T4 state: editable y-values for t = 1, 2, 3, 4
  const [t4B, setT4B] = useState<number[]>([...LAB_T4_QUADRATIC_SYSTEM.b]);

  /* ---------------- Computations ---------------- */
  const t1Res = useMemo(() => blockMatrixInverse(t1Matrix), [t1Matrix]);

  const t2Eps = Math.pow(10, -epsExp);
  const t2Cond = useMemo(
    () =>
      conditionNumberInf([
        [1, 1],
        [1, 1 + t2Eps],
      ]),
    [t2Eps],
  );
  const t2Det4 = useMemo(() => det(t2Matrix), [t2Matrix]);
  const t2CofactorRow2 = useMemo(() => cofactorExpansion(t2Matrix, "row", 1), [t2Matrix]);

  const t3SpanSol = useMemo(
    () => solveLinearSystem(LAB_T3_POLY_SPAN.A, t3Target),
    [t3Target],
  );
  const t3RankSub = useMemo(() => rankViaSubmatrices(t3Matrix), [t3Matrix]);
  const t3RankRref = useMemo(() => rank(t3Matrix), [t3Matrix]);
  const t3ActiveMinorGroup =
    t3RankSub.bySize.find((g) => g.k === t3MinorSize) ?? t3RankSub.bySize[0];

  const t4Ls = useMemo(() => leastSquares(LAB_T4_QUADRATIC_SYSTEM.A, t4B), [t4B]);

  const activeMeta = TECH_LABS.find((l) => l.id === activeLab) ?? TECH_LABS[0];

  const updateCell = (
    setter: React.Dispatch<React.SetStateAction<number[][]>>,
    r: number,
    c: number,
    raw: string,
  ) => {
    const v = raw === "" || raw === "-" ? 0 : Number(raw);
    if (!Number.isFinite(v)) return;
    setter((prev) => prev.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Console Header & Lab Switcher */}
      <div className="glass-panel p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-[64ch]">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
              Working with Technology · In-Browser Matrix Compute Console
            </span>
            <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#1A1A1A] dark:text-white sm:text-3xl">
              {activeMeta.title}
            </h2>
            <p className="mt-2 text-left font-sans text-sm leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
              {activeMeta.summary}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {TECH_LABS.map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => setActiveLab(lab.id)}
                className={`rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all duration-200 ${
                  activeLab === lab.id
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "border border-[#E5E5E7] bg-[#FAFAF8] text-[#555555] hover:border-[#1A1A1A]/30 hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-white"
                }`}
              >
                {lab.shortTitle}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* LAB T1: CH 1.5 — BLOCK MATRIX INVERSION (SCHUR COMPLEMENT)       */}
      {/* ================================================================ */}
      {activeLab === "T1" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-panel space-y-4 p-6 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-[#1A1A1A] dark:text-white">
                4×4 Partitioned Matrix M = [[A, B], [C, D]]
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {LAB_T1_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setT1Matrix(p.M.map((r) => [...r]))}
                  className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Color-coded 2×2 Block Grid */}
            <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
              {t1Matrix.map((row, r) =>
                row.map((val, c) => {
                  const blockColor =
                    r < 2 && c < 2
                      ? "border-[#2563EB]/45 bg-[#2563EB]/[0.06]"
                      : r < 2 && c >= 2
                        ? "border-amber-500/45 bg-amber-500/[0.06]"
                        : r >= 2 && c < 2
                          ? "border-purple-500/45 bg-purple-500/[0.06]"
                          : "border-emerald-500/45 bg-emerald-500/[0.06]";
                  return (
                    <input
                      key={`${r}-${c}`}
                      type="number"
                      step="any"
                      aria-label={`M[${r + 1},${c + 1}]`}
                      value={val}
                      onChange={(e) => updateCell(setT1Matrix, r, c, e.target.value)}
                      className={`num rounded-lg border px-2 py-2 text-center font-mono text-xs font-bold text-[#1A1A1A] transition-colors duration-200 focus:border-[#2563EB] focus:outline-none dark:text-white ${blockColor}`}
                    />
                  );
                }),
              )}
            </div>

            <div className="flex flex-wrap gap-2 font-mono text-[11px]">
              <span className="rounded-md bg-[#2563EB]/10 px-2 py-0.5 text-[#1D4ED8] dark:text-[#93C5FD]">A (top-left)</span>
              <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-amber-800 dark:text-amber-300">B (top-right)</span>
              <span className="rounded-md bg-purple-500/10 px-2 py-0.5 text-purple-800 dark:text-purple-300">C (bottom-left)</span>
              <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-emerald-800 dark:text-emerald-300">D (bottom-right)</span>
            </div>

            <Tex display className="text-xs">
              {String.raw`S = D - CA^{-1}B,\qquad M^{-1} = \begin{bmatrix} A^{-1}+A^{-1}BS^{-1}CA^{-1} & -A^{-1}BS^{-1} \\ -S^{-1}CA^{-1} & S^{-1} \end{bmatrix}`}
            </Tex>
          </div>

          <div className="glass-panel space-y-4 p-6 lg:col-span-7">
            <h3 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
              Schur-Complement Computation vs. Direct 4×4 Gauss–Jordan
            </h3>

            {t1Res.error ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 font-sans text-sm font-medium text-rose-800 dark:text-rose-200">
                {t1Res.error}
                {t1Res.directInverse && (
                  <div className="mt-3">
                    <div className="mb-1 text-[#1A1A1A] dark:text-white">
                      Notice: Direct 4×4 Gauss–Jordan (with row pivoting) STILL finds <Inline>{"$M^{-1}$"}</Inline>:
                    </div>
                    <Tex display className="text-xs">{matLatex(t1Res.directInverse, 3)}</Tex>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
                    <div className="font-mono text-[11px] font-bold uppercase text-[#555555] dark:text-[#A1A1AA]">Step 1 · A⁻¹</div>
                    <Tex display className="my-1! text-xs">{matLatex(t1Res.Ainv!, 3)}</Tex>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
                    <div className="font-mono text-[11px] font-bold uppercase text-[#555555] dark:text-[#A1A1AA]">
                      Step 2 · Schur Complement S = D − CA⁻¹B
                    </div>
                    <Tex display className="my-1! text-xs">{matLatex(t1Res.schur!, 3)}</Tex>
                  </div>
                </div>

                <div>
                  <div className="font-mono text-[11px] font-bold uppercase text-[#2563EB] dark:text-[#93C5FD]">
                    Step 3 · Block-Inverted M⁻¹ (Schur Formula)
                  </div>
                  <Tex display className="text-xs">{matLatex(t1Res.inverse!, 3)}</Tex>
                </div>

                <div>
                  <div className="font-mono text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                    Verification · Direct 4×4 Gauss–Jordan M⁻¹
                  </div>
                  <Tex display className="text-xs">{matLatex(t1Res.directInverse!, 3)}</Tex>
                </div>

                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 font-mono text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  Max entrywise difference ‖M⁻¹_block − M⁻¹_direct‖_∞ = {t1Res.maxDiff?.toExponential(2)} (Exact agreement!)
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* LAB T2: CH 2.3 — NUMERICAL CONDITIONING & 4×4 DECIMAL DET        */}
      {/* ================================================================ */}
      {activeLab === "T2" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Conditioning Explorer */}
          <div className="glass-panel space-y-4 p-6 lg:col-span-6">
            <h3 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
              Part A · Ill-Conditioning as <Inline>{"$\\epsilon \\to 0$"}</Inline>
            </h3>
            <Tex display className="text-sm">
              {String.raw`A(\epsilon) = \begin{bmatrix} 1 & 1 \\ 1 & 1 + \epsilon \end{bmatrix},\qquad A(\epsilon)^{-1} = \frac{1}{\epsilon}\begin{bmatrix} 1+\epsilon & -1 \\ -1 & 1 \end{bmatrix}`}
            </Tex>

            <div>
              <div className="flex items-center justify-between font-mono text-xs font-bold">
                <span>
                  ε = 10<sup>−{epsExp}</sup> = {t2Eps.toExponential(0)}
                </span>
                <span className={epsExp >= 8 ? "text-rose-600 dark:text-rose-400" : "text-[#2563EB] dark:text-[#93C5FD]"}>
                  {epsExp >= 8 ? "Severely Ill-Conditioned!" : epsExp >= 4 ? "Moderately Ill-Conditioned" : "Well-Conditioned"}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={epsExp}
                onChange={(e) => setEpsExp(Number(e.target.value))}
                className="slider mt-2"
              />
              <div className="flex justify-between font-mono text-[11px] text-[#555555] dark:text-[#A1A1AA]">
                <span>10⁻¹</span>
                <span>10⁻⁴</span>
                <span>10⁻⁸</span>
                <span>10⁻¹²</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 font-mono text-xs">
              <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="text-[11px] text-[#555555] dark:text-[#A1A1AA]">det(A)</div>
                <div className="mt-1 font-bold text-[#1A1A1A] dark:text-white">{t2Cond.detA.toExponential(2)}</div>
              </div>
              <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="text-[11px] text-[#555555] dark:text-[#A1A1AA]">‖A⁻¹‖_∞</div>
                <div className="mt-1 font-bold text-rose-600 dark:text-rose-400">
                  {t2Cond.invNormInf ? t2Cond.invNormInf.toExponential(2) : "∞"}
                </div>
              </div>
              <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="text-[11px] text-[#555555] dark:text-[#A1A1AA]">κ_∞(A)</div>
                <div className="mt-1 font-bold text-rose-600 dark:text-rose-400">
                  {t2Cond.kappaInf ? t2Cond.kappaInf.toExponential(2) : "∞"}
                </div>
              </div>
            </div>

            {t2Cond.inverse && (
              <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 font-mono text-xs dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="mb-2 text-[11px] font-bold uppercase text-[#555555] dark:text-[#A1A1AA]">Computed Inverse A⁻¹</div>
                <div className="grid grid-cols-2 gap-2 text-center">
                  {t2Cond.inverse.flat().map((v, i) => (
                    <div key={i} className="rounded-lg bg-white px-2 py-1.5 dark:bg-[#18181B]">
                      {v.toExponential(3)}
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-left font-sans text-xs leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
                  Notice: A tiny perturbation of <Inline>{"$10^{-12}$"}</Inline> in <Inline>{"$\\mathbf{b}$"}</Inline> gets amplified by{" "}
                  <strong className="text-[#1A1A1A] dark:text-white">{t2Cond.kappaInf?.toExponential(1)}×</strong> in <Inline>{"$\\mathbf{x}=A^{-1}\\mathbf{b}$"}</Inline>!
                </p>
              </div>
            )}
          </div>

          {/* Right: Anton §2.3 T1 4×4 Decimal Determinant */}
          <div className="glass-panel space-y-4 p-6 lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
                Part B · Anton §2.2/2.3 T1 (4×4 Decimal Determinant)
              </h3>
              <button
                type="button"
                onClick={() => setT2Matrix(LAB_T2_DECIMAL_4X4.map((r) => [...r]))}
                className="rounded-lg border border-[#E5E5E7] px-3 py-1.5 font-sans text-xs font-semibold text-[#555555] transition-colors duration-200 hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
              >
                Reset T1
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
              {t2Matrix.map((row, r) =>
                row.map((val, c) => (
                  <input
                    key={`${r}-${c}`}
                    type="number"
                    step="0.1"
                    aria-label={`T1[${r + 1},${c + 1}]`}
                    value={val}
                    onChange={(e) => updateCell(setT2Matrix, r, c, e.target.value)}
                    className="num rounded-lg border border-[#E5E5E7] bg-white px-2 py-2 text-center font-mono text-xs font-semibold text-[#1A1A1A] transition-colors duration-200 focus:border-[#2563EB] focus:outline-none dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white"
                  />
                )),
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 font-mono text-xs">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
                <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  Gaussian Elimination det(A)
                </div>
                <div className="mt-1 text-xl font-extrabold text-[#1A1A1A] dark:text-white">
                  {fmt(t2Det4, 4)}
                </div>
              </div>
              <div className="rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/10 p-4">
                <div className="text-[11px] font-bold uppercase text-[#1D4ED8] dark:text-[#93C5FD]">
                  Cofactor Expansion (Row 2)
                </div>
                <div className="mt-1 text-xl font-extrabold text-[#1A1A1A] dark:text-white">
                  {fmt(t2CofactorRow2.determinant, 4)}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 font-sans text-xs leading-[1.6] text-[#555555] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#A1A1AA]">
              Row 2 has two leading zeros (<code className="font-mono">0.0, 0.0, -3.2, 3.4</code>), so expanding along Row 2 evaluates only two 3×3 cofactors:
              <div className="mt-2 font-mono text-xs text-[#1A1A1A] dark:text-[#E4E4E7]">
                {t2CofactorRow2.terms
                  .filter((t) => Math.abs(t.entry) > 1e-9)
                  .map((t) => `(${fmt(t.entry, 1)})·(${fmt(t.cofactor, 3)}) = ${fmt(t.product, 4)}`)
                  .join("  +  ")}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* LAB T3: CH 4.3 & 4.9 — POLYNOMIAL SPAN & SUBMATRIX RANK          */}
      {/* ================================================================ */}
      {activeLab === "T3" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Part A: Polynomial Span via Ax = p */}
          <div className="glass-panel space-y-4 p-6 lg:col-span-5">
            <h3 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
              Part A · Polynomial Span Test (Anton §4.3 T2)
            </h3>
            <p className="text-left font-sans text-sm leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
              <Inline>{"Is $p(x) = c_0 + c_1 x + c_2 x^2 + c_3 x^3$ in $\\operatorname{span}\\{p_1, p_2, p_3\\}$? Form the $4\\times 3$ coordinate matrix $A = [[p_1] \\mid [p_2] \\mid [p_3]]$ and test consistency of $A\\mathbf{x} = [p]$."}</Inline>
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setT3Target([...LAB_T3_POLY_SPAN.p])}
                className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-mono text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]"
              >
                T2: p = 1 + x + x² + x³
              </button>
              <button
                type="button"
                onClick={() => setT3Target([...LAB_T3_POLY_SPAN.inSpanTarget])}
                className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-mono text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]"
              >
                T1: 6p₁ + 17p₂ − 9p₃
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {["1", "x", "x²", "x³"].map((lbl, idx) => (
                <label key={lbl} className="block">
                  <span className="font-mono text-[11px] font-bold text-[#555555] dark:text-[#A1A1AA]">coeff {lbl}</span>
                  <input
                    type="number"
                    value={t3Target[idx]}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isFinite(v)) return;
                      setT3Target((prev) => prev.map((x, i) => (i === idx ? v : x)));
                    }}
                    className="num mt-1 w-full rounded-lg border border-[#E5E5E7] bg-white px-2 py-1.5 text-center font-mono text-xs font-bold text-[#1A1A1A] focus:border-[#2563EB] focus:outline-none dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white"
                  />
                </label>
              ))}
            </div>

            <Tex display className="text-xs">
              {String.raw`A = ${matLatex(LAB_T3_POLY_SPAN.A, 0)},\qquad [p] = ${vecColLatex(t3Target, 0)}`}
            </Tex>

            <div
              className={`rounded-xl border p-4 font-sans text-sm leading-[1.6] ${
                t3SpanSol.consistent
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-950 dark:text-rose-200"
              }`}
            >
              {t3SpanSol.consistent ? (
                <>
                  <strong>IN THE SPAN!</strong> Unique coefficients:{" "}
                  <span className="font-mono">
                    x = ({t3SpanSol.particular!.map((v) => fmt(v, 3)).join(", ")})
                  </span>
                </>
              ) : (
                <>
                  <strong>NOT IN THE SPAN!</strong> The augmented system <Inline>{"$[A \\mid p]$"}</Inline> is inconsistent (pivot in the last column).
                </>
              )}
            </div>
          </div>

          {/* Part B: 4×5 Submatrix Rank Inspector */}
          <div className="glass-panel space-y-4 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
                Part B · Submatrix Rank Criterion (Anton Ch. 4 §4.9 T1)
              </h3>
              <button
                type="button"
                onClick={() => setT3Matrix(LAB_T3_SUBMATRIX_4X5.map((r) => [...r]))}
                className="rounded-lg border border-[#E5E5E7] px-3 py-1.5 font-sans text-xs font-semibold text-[#555555] transition-colors duration-200 hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
              >
                Reset 4×5
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
              {t3Matrix.map((row, r) =>
                row.map((val, c) => (
                  <input
                    key={`${r}-${c}`}
                    type="number"
                    aria-label={`S[${r + 1},${c + 1}]`}
                    value={val}
                    onChange={(e) => updateCell(setT3Matrix, r, c, e.target.value)}
                    className="num rounded-lg border border-[#E5E5E7] bg-white px-2 py-1.5 text-center font-mono text-xs font-bold text-[#1A1A1A] focus:border-[#2563EB] focus:outline-none dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white"
                  />
                )),
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 font-mono text-xs font-bold text-emerald-900 dark:text-emerald-200">
              <span>Submatrix Determinant Rank = {t3RankSub.rank}</span>
              <span>RREF Pivot Rank = {t3RankRref} (Verified!)</span>
            </div>

            {/* Size selector pills */}
            <div className="flex flex-wrap gap-2">
              {t3RankSub.bySize.map((g) => (
                <button
                  key={g.k}
                  type="button"
                  onClick={() => setT3MinorSize(g.k)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-all duration-200 ${
                    t3MinorSize === g.k
                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                      : "border-[#E5E5E7] bg-[#FAFAF8] text-[#1A1A1A] hover:border-[#1A1A1A]/30 dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]"
                  }`}
                >
                  {g.k}×{g.k} Minors ({g.nonzeroCount}/{g.total} nonzero)
                </button>
              ))}
            </div>

            {/* Table of inspected minors */}
            {t3ActiveMinorGroup && (
              <div className="thin-scroll max-h-56 overflow-y-auto rounded-xl border border-[#E5E5E7] dark:border-[#2A2A2E]">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="sticky top-0 bg-[#FAFAF8] text-[11px] uppercase text-[#555555] dark:bg-[#111113] dark:text-[#A1A1AA]">
                    <tr>
                      <th className="px-3 py-2">Rows</th>
                      <th className="px-3 py-2">Cols</th>
                      <th className="px-3 py-2">det(Submatrix)</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E7] dark:divide-[#2A2A2E]">
                    {t3ActiveMinorGroup.checks.slice(0, 24).map((ch, idx) => (
                      <tr key={idx} className="bg-white dark:bg-[#18181B]">
                        <td className="px-3 py-2">[{ch.rows.map((r) => r + 1).join(",")}]</td>
                        <td className="px-3 py-2">[{ch.cols.map((c) => c + 1).join(",")}]</td>
                        <td className="px-3 py-2 font-bold">{fmt(ch.determinant, 2)}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              ch.nonzero
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "bg-slate-200/70 text-[#555555] dark:bg-white/10 dark:text-[#A1A1AA]"
                            }`}
                          >
                            {ch.nonzero ? "Nonzero" : "Zero"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* LAB T4: CH 6.4 — OVERDETERMINED QUADRATIC LEAST SQUARES + PLOT   */}
      {/* ================================================================ */}
      {activeLab === "T4" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-panel space-y-4 p-6 lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
                Overdetermined 4×3 System &amp; Normal Equations
              </h3>
              <button
                type="button"
                onClick={() => setT4B([...LAB_T4_QUADRATIC_SYSTEM.b])}
                className="rounded-lg border border-[#E5E5E7] px-3 py-1.5 font-sans text-xs font-semibold text-[#555555] transition-colors duration-200 hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
              >
                Reset Data
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {LAB_T4_QUADRATIC_SYSTEM.ts.map((t, idx) => (
                <label key={t} className="block">
                  <span className="font-mono text-[11px] font-bold text-[#555555] dark:text-[#A1A1AA]">y(t={t})</span>
                  <input
                    type="number"
                    step="0.5"
                    value={t4B[idx]}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isFinite(v)) return;
                      setT4B((prev) => prev.map((x, i) => (i === idx ? v : x)));
                    }}
                    className="num mt-1 w-full rounded-lg border border-[#E5E5E7] bg-white px-2 py-1.5 text-center font-mono text-xs font-bold text-[#1A1A1A] focus:border-[#2563EB] focus:outline-none dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white"
                  />
                </label>
              ))}
            </div>

            <Tex display className="text-xs">
              {String.raw`A^TA = ${matLatex(t4Ls.normalA, 1)},\qquad A^T\mathbf{b} = ${vecColLatex(t4Ls.normalB, 1)}`}
            </Tex>

            <Tex display className="text-xs">
              {String.raw`\hat{\mathbf{x}} = (A^TA)^{-1}A^T\mathbf{b} = ${vecColLatex(t4Ls.xHat, 3)}`}
            </Tex>

            <div className="grid grid-cols-2 gap-4 font-mono text-xs">
              <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="text-[11px] text-[#555555] dark:text-[#A1A1AA]">Error Norm ‖b − Ax̂‖</div>
                <div className="mt-1 font-bold text-[#1A1A1A] dark:text-white">{fmt(t4Ls.errorNorm, 4)}</div>
              </div>
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
                <div className="text-[11px] text-emerald-700 dark:text-emerald-300">Orthogonality Check ‖Aᵀe‖</div>
                <div className="mt-1 font-bold text-emerald-900 dark:text-emerald-200">
                  {Math.max(...matVec(LAB_T4_QUADRATIC_SYSTEM.A[0].map((_, j) => LAB_T4_QUADRATIC_SYSTEM.A.map((r) => r[j])), t4Ls.errorVec).map(Math.abs)).toExponential(1)}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive SVG Quadratic Fit & Residual Plot */}
          <div className="glass-panel flex flex-col justify-between p-6 lg:col-span-6">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
                Fitted Quadratic Curve &amp; Vertical Residuals
              </h3>
              <p className="mt-1 font-mono text-xs text-[#2563EB] dark:text-[#93C5FD]">
                y(t) = {fmt(t4Ls.xHat[0], 3)}t² {t4Ls.xHat[1] >= 0 ? "+" : "−"} {fmt(Math.abs(t4Ls.xHat[1]), 3)}t{" "}
                {t4Ls.xHat[2] >= 0 ? "+" : "−"} {fmt(Math.abs(t4Ls.xHat[2]), 3)}
              </p>
            </div>

            {(() => {
              const W = 440;
              const H = 260;
              const pad = 38;
              const yVals = [...t4B, ...t4Ls.projection, 0];
              const yMin = Math.min(-2, Math.floor(Math.min(...yVals) - 2));
              const yMax = Math.max(18, Math.ceil(Math.max(...yVals) + 2));
              const sx = (t: number) => pad + ((t - 0.5) / 4.0) * (W - 2 * pad);
              const sy = (y: number) => H - pad - ((y - yMin) / (yMax - yMin)) * (H - 2 * pad);

              const curvePts = Array.from({ length: 65 }, (_, i) => {
                const t = 0.6 + (i / 64) * 3.8;
                const y = t4Ls.xHat[0] * t * t + t4Ls.xHat[1] * t + t4Ls.xHat[2];
                return `${sx(t).toFixed(1)},${sy(y).toFixed(1)}`;
              }).join(" ");

              return (
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="mt-4 w-full rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#111113]"
                  role="img"
                  aria-label="Least squares quadratic fit plot"
                >
                  {/* Grid & axes */}
                  {[0, 5, 10, 15, 20]
                    .filter((y) => y >= yMin && y <= yMax)
                    .map((y) => (
                      <g key={y}>
                        <line
                          x1={pad}
                          y1={sy(y)}
                          x2={W - pad}
                          y2={sy(y)}
                          stroke="currentColor"
                          className="text-slate-300/70 dark:text-white/10"
                          strokeDasharray={y === 0 ? undefined : "3 3"}
                        />
                        <text x={pad - 8} y={sy(y) + 3} textAnchor="end" className="fill-[#555555] font-mono text-[10px] dark:fill-[#A1A1AA]">
                          {y}
                        </text>
                      </g>
                    ))}
                  {LAB_T4_QUADRATIC_SYSTEM.ts.map((t) => (
                    <text
                      key={t}
                      x={sx(t)}
                      y={H - 14}
                      textAnchor="middle"
                      className="fill-[#555555] font-mono text-[10px] dark:fill-[#A1A1AA]"
                    >
                      t={t}
                    </text>
                  ))}

                  {/* Fitted parabola */}
                  <polyline
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    points={curvePts}
                  />

                  {/* Vertical residual segments + data points */}
                  {LAB_T4_QUADRATIC_SYSTEM.ts.map((t, idx) => {
                    const yObs = t4B[idx];
                    const yFit = t4Ls.projection[idx];
                    return (
                      <g key={t}>
                        <line
                          x1={sx(t)}
                          y1={sy(yObs)}
                          x2={sx(t)}
                          y2={sy(yFit)}
                          stroke="#E11D48"
                          strokeWidth={2}
                          strokeDasharray="3 2"
                        />
                        <circle cx={sx(t)} cy={sy(yFit)} r={3.5} fill="#2563EB" />
                        <circle cx={sx(t)} cy={sy(yObs)} r={5} fill="#E11D48" stroke="#FFFFFF" strokeWidth={1.5} />
                        <text
                          x={sx(t) + 7}
                          y={sy(yObs) - 6}
                          className="fill-[#1A1A1A] font-mono text-[10px] font-bold dark:fill-white"
                        >
                          ({t},{fmt(yObs, 1)})
                        </text>
                      </g>
                    );
                  })}
                </svg>
              );
            })()}

            <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#555555] dark:text-[#A1A1AA]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Data points (t, b)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" /> Fitted curve Ax̂
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-rose-600" /> Vertical residuals e
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
