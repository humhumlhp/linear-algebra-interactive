"use client";

import { useMemo, useState } from "react";
import { Inline, Tex } from "@/components/math/Tex";
import { CH1_MATRIX_EQUATIONS, CH1_PARAM_SYSTEMS } from "@/data/exercises";
import type { ChapterId } from "@/lib/courseMeta";
import {
  adjoint,
  angleBetween,
  charPolyCoeffs,
  cofactorExpansion,
  colSpaceBasis,
  coordinatesInBasis,
  cramerSolve,
  det,
  diagonalize,
  distance,
  fmt,
  gaussJordanTrace,
  gramSchmidt,
  leastSquares,
  leftNullSpaceBasis,
  matInv,
  matLatex,
  matPowDiag,
  norm,
  nullSpaceBasis,
  projection,
  qrDecomposition,
  radToDeg,
  rank,
  rotationScalingFactorization2x2,
  rowSpaceBasis,
  scalarTripleProduct,
  vecColLatex,
  type Vec3,
} from "@/lib/linalg";

function parseNum(s: string): number | null {
  const trimmed = s.trim();
  if (!trimmed) return null;
  // Allow simple fractions like -10/11
  if (trimmed.includes("/")) {
    const [a, b] = trimmed.split("/").map(Number);
    if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(b) > 1e-12) return a / b;
    return null;
  }
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function randInt(lo: number, hi: number): number {
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

function HintReveal({
  hints,
  solution,
}: {
  hints: readonly string[];
  solution: React.ReactNode;
}) {
  const [stage, setStage] = useState(0); // 0..hints.length = hints, hints.length+1 = full solution
  return (
    <div className="space-y-3 border-t border-[#E5E5E7] pt-4 dark:border-[#2A2A2E]">
      <div className="flex flex-wrap items-center gap-2">
        {stage < hints.length && (
          <button
            type="button"
            onClick={() => setStage((s) => s + 1)}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-white dark:hover:bg-[#232326]"
          >
            Hint {stage + 1}/{hints.length}
          </button>
        )}
        <button
          type="button"
          onClick={() => setStage(stage > hints.length ? 0 : hints.length + 1)}
          className="rounded-lg border border-[#2563EB]/35 bg-[#2563EB]/10 px-3 py-1.5 font-sans text-xs font-semibold text-[#1D4ED8] transition-all duration-200 hover:bg-[#2563EB]/15 dark:text-[#93C5FD]"
        >
          {stage > hints.length ? "Hide Worked Solution" : "Show Worked Solution"}
        </button>
      </div>

      {hints.slice(0, Math.min(stage, hints.length)).map((h, i) => (
        <div
          key={i}
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-left font-sans text-sm leading-[1.6] text-amber-950 dark:text-amber-200"
        >
          <strong>Hint {i + 1}:</strong> <Inline>{h}</Inline>
        </div>
      ))}

      {stage > hints.length && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/[0.07] p-4 text-xs">
          {solution}
        </div>
      )}
    </div>
  );
}

/* ========================================================================== */
/* CHAPTER 1 DRILLS                                                           */
/* ========================================================================== */
function Chapter1Drills() {
  const [paramIdx, setParamIdx] = useState(0);
  const [paramPick, setParamPick] = useState<number | null>(null);

  const [eqIdx, setEqIdx] = useState(0);
  const [eqPick, setEqPick] = useState<number | null>(null);

  // [A | I] inverse drill (preset + random invertible 2×2)
  const [invA, setInvA] = useState<number[][]>([
    [3, 5],
    [1, 2],
  ]);
  const [invGuess, setInvGuess] = useState<string[]>(["", "", "", ""]);
  const [invChecked, setInvChecked] = useState(false);

  const invTrue = useMemo(() => matInv(invA)!, [invA]);
  const invTrace = useMemo(() => {
    const aug = invA.map((r, i) => [...r, i === 0 ? 1 : 0, i === 1 ? 1 : 0]);
    return gaussJordanTrace(aug, 2);
  }, [invA]);

  const randomizeInv = () => {
    // Unimodular det = 1 integer 2×2 matrix so A⁻¹ always has clean integer entries
    const k1 = randInt(-3, 3) || 2;
    const k2 = randInt(-2, 2) || -1;
    setInvA([
      [1 + k1 * k2, k1],
      [k2, 1],
    ]);
    setInvGuess(["", "", "", ""]);
    setInvChecked(false);
  };

  const invOk =
    invChecked &&
    invTrue.flat().every((expected, i) => {
      const g = parseNum(invGuess[i]);
      return g !== null && Math.abs(g - expected) < 1e-2;
    });

  const activeParam = CH1_PARAM_SYSTEMS[paramIdx];
  const activeEq = CH1_MATRIX_EQUATIONS[eqIdx];

  return (
    <div className="space-y-5">
      {/* 1. Parameterized consistency */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 1.1 · Parameterized Consistency</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">{activeParam.title}</h4>
          </div>
          <div className="flex gap-1.5">
            {CH1_PARAM_SYSTEMS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setParamIdx(i);
                  setParamPick(null);
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                  i === paramIdx
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "border border-[#E5E5E7] bg-[#FAFAF8] text-[#555555] dark:border-[#2A2A2E] dark:bg-[#111113]"
                }`}
              >
                Preset {i + 1}
              </button>
            ))}
          </div>
        </div>

        <Tex display className="text-sm">{activeParam.systemTex}</Tex>
        <p className="font-sans text-xs font-semibold text-[#1A1A1A] dark:text-white">
          <Inline>{activeParam.question}</Inline>
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {activeParam.options.map((opt, idx) => {
            const picked = paramPick === idx;
            const right = idx === activeParam.correctIndex;
            const cls =
              paramPick === null
                ? "border-[#E5E5E7] bg-[#FAFAF8] hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
                : picked && right
                  ? "border-emerald-500 bg-emerald-500/15"
                  : picked && !right
                    ? "border-rose-500 bg-rose-500/15"
                    : right
                      ? "border-emerald-500/50 bg-emerald-500/10"
                      : "border-[#E5E5E7] opacity-65 dark:border-[#2A2A2E]";
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setParamPick(idx)}
                className={`rounded-lg border px-3 py-2 text-left font-sans text-xs font-semibold transition ${cls}`}
              >
                <Inline>{opt}</Inline>
              </button>
            );
          })}
        </div>
        <HintReveal
          key={activeParam.id}
          hints={activeParam.hints}
          solution={<Tex display className="text-xs">{activeParam.rrefTex}</Tex>}
        />
      </div>

      {/* 2. Compute A^-1 via [A | I] */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 1.2 · Gauss–Jordan Inversion [A | I]</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Compute <Inline>{"$A^{-1}$"}</Inline> by Reducing <Inline>{"$[A \\mid I] \\to [I \\mid A^{-1}]$"}</Inline>
            </h4>
          </div>
          <button
            type="button"
            onClick={randomizeInv}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Randomize Matrix
          </button>
        </div>

        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <Tex display className="text-sm">{String.raw`A = ${matLatex(invA, 0)}`}</Tex>
          <div>
            <div className="mb-1.5 font-mono text-[10px] font-bold uppercase text-[#555555]">
              Enter A⁻¹ entries (integers or fractions a/b):
            </div>
            <div className="grid grid-cols-2 gap-2">
              {invGuess.map((g, i) => (
                <input
                  key={i}
                  type="text"
                  placeholder={`Entry (${Math.floor(i / 2) + 1},${(i % 2) + 1})`}
                  value={g}
                  onChange={(e) => {
                    const next = [...invGuess];
                    next[i] = e.target.value;
                    setInvGuess(next);
                    setInvChecked(false);
                  }}
                  className="rounded border border-[#E5E5E7] bg-white px-2.5 py-1.5 text-center font-mono text-xs font-semibold dark:border-[#2A2A2E] dark:bg-[#18181B]"
                />
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setInvChecked(true)}
                className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Check Inverse
              </button>
              {invChecked && (
                <span className={`font-mono text-xs font-bold ${invOk ? "text-emerald-600" : "text-rose-600"}`}>
                  {invOk ? "✓ Exact match!" : "✗ Not quite — check signs or det(A)"}
                </span>
              )}
            </div>
          </div>
        </div>

        <HintReveal
          key={JSON.stringify(invA)}
          hints={[
            `Compute $\\det(A) = (${invA[0][0]})(${invA[1][1]}) - (${invA[0][1]})(${invA[1][0]}) = ${det(invA)}$.`,
            "Swap the main diagonal entries, negate the off-diagonal entries, and divide by $\\det(A)$ (or row-reduce $[A \\mid I_2]$).",
          ]}
          solution={
            <div className="space-y-2">
              <Tex display className="text-xs">{String.raw`A^{-1} = ${matLatex(invTrue, 2)}`}</Tex>
              <div className="font-mono text-[11px] text-[#555555]">
                Gauss–Jordan steps: {invTrace.map((s) => s.label).join("  →  ")}
              </div>
            </div>
          }
        />
      </div>

      {/* 3. Matrix Equation Algebra */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 1.3 · Matrix Equation Algebra</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Solve for <Inline>{`$${activeEq.solveFor}$`}</Inline>
            </h4>
          </div>
          <div className="flex gap-1.5">
            {CH1_MATRIX_EQUATIONS.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setEqIdx(i);
                  setEqPick(null);
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                  i === eqIdx
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "border border-[#E5E5E7] bg-[#FAFAF8] text-[#555555] dark:border-[#2A2A2E] dark:bg-[#111113]"
                }`}
              >
                Equation {i + 1}
              </button>
            ))}
          </div>
        </div>
        <p className="font-sans text-xs text-[#555555]">
          <Inline>{activeEq.assumptions}</Inline>
        </p>
        <Tex display className="text-sm">{activeEq.equation}</Tex>
        <div className="grid grid-cols-1 gap-2">
          {activeEq.options.map((opt, idx) => {
            const picked = eqPick === idx;
            const right = idx === activeEq.correctIndex;
            const cls =
              eqPick === null
                ? "border-[#E5E5E7] bg-[#FAFAF8] hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
                : picked && right
                  ? "border-emerald-500 bg-emerald-500/15"
                  : picked && !right
                    ? "border-rose-500 bg-rose-500/15"
                    : right
                      ? "border-emerald-500/50 bg-emerald-500/10"
                      : "border-[#E5E5E7] opacity-65 dark:border-[#2A2A2E]";
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setEqPick(idx)}
                className={`overflow-x-auto rounded-lg border px-3 py-2 text-left transition ${cls}`}
              >
                <Tex className="text-xs">{opt}</Tex>
              </button>
            );
          })}
        </div>
        <HintReveal
          key={activeEq.id}
          hints={activeEq.hints}
          solution={<Tex display className="text-xs">{activeEq.solutionTex}</Tex>}
        />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* CHAPTER 2 DRILLS                                                           */
/* ========================================================================== */
function Chapter2Drills() {
  const [mat4, setMat4] = useState<number[][]>([
    [1, 0, 0, 3],
    [2, 7, 0, 6],
    [0, 6, 3, 0],
    [7, 3, 1, -5],
  ]);
  const [detGuess, setDetGuess] = useState("");
  const [detChecked, setDetChecked] = useState(false);

  const detExact = useMemo(() => det(mat4), [mat4]);
  const cofRow1 = useMemo(() => cofactorExpansion(mat4, "row", 0), [mat4]);
  const detOk = detChecked && parseNum(detGuess) !== null && Math.abs(parseNum(detGuess)! - detExact) < 1e-2;

  // Cramer's Rule + Adjoint drill
  const [cramA, setCramA] = useState<number[][]>([
    [1, 0, 2],
    [-3, 4, 6],
    [-1, -2, 3],
  ]);
  const [cramB, setCramB] = useState<number[]>([6, 30, 8]);
  const [cramGuess, setCramGuess] = useState(["", "", ""]);
  const [cramChecked, setCramChecked] = useState(false);

  const cramRes = useMemo(() => cramerSolve(cramA, cramB), [cramA, cramB]);
  const adjA = useMemo(() => adjoint(cramA), [cramA]);
  const cramOk =
    cramChecked &&
    cramRes.solution !== null &&
    cramRes.solution.every((val, i) => {
      const g = parseNum(cramGuess[i]);
      return g !== null && Math.abs(g - val) < 1e-2;
    });

  const randomizeDet4 = () => {
    setMat4([
      [randInt(1, 3), 0, 0, randInt(-2, 3)],
      [randInt(-2, 2), randInt(1, 4), 0, randInt(-2, 2)],
      [0, randInt(-3, 3), randInt(1, 3), 0],
      [randInt(-2, 3), randInt(-2, 2), 1, randInt(-3, 3)],
    ]);
    setDetGuess("");
    setDetChecked(false);
  };

  const randomizeCramer = () => {
    const xTrue = [randInt(-2, 3), randInt(-2, 3), randInt(-2, 3)];
    const A = [
      [1, randInt(-1, 2), 0],
      [randInt(-2, 2), 2, randInt(-1, 2)],
      [0, randInt(-1, 2), 3],
    ];
    if (Math.abs(det(A)) < 1e-6) A[2][2] = 5;
    const b = A.map((r) => r[0] * xTrue[0] + r[1] * xTrue[1] + r[2] * xTrue[2]);
    setCramA(A);
    setCramB(b);
    setCramGuess(["", "", ""]);
    setCramChecked(false);
  };

  return (
    <div className="space-y-5">
      {/* 2.1: 4×4 Determinant */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 2.1 · 4×4 Determinant</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Cofactor Expansion vs. Row Reduction (Anton §2.2 Ex. 4)
            </h4>
          </div>
          <button
            type="button"
            onClick={randomizeDet4}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Randomize 4×4
          </button>
        </div>

        <Tex display className="text-sm">{String.raw`A = ${matLatex(mat4, 0)}`}</Tex>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Enter det(A)"
            value={detGuess}
            onChange={(e) => {
              setDetGuess(e.target.value);
              setDetChecked(false);
            }}
            className="w-40 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <button
            type="button"
            onClick={() => setDetChecked(true)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Check det(A)
          </button>
          {detChecked && (
            <span className={`font-mono text-xs font-bold ${detOk ? "text-emerald-600" : "text-rose-600"}`}>
              {detOk ? `✓ Correct! det(A) = ${fmt(detExact, 2)}` : "✗ Try expanding along Row 1 or Row 3 (2 zeros!)"}
            </span>
          )}
        </div>
        <HintReveal
          key={JSON.stringify(mat4)}
          hints={[
            "Never use the 3×3 Sarrus arrow trick on a 4×4 matrix! Pick Row 1 (two zeros) or Row 3 (two zeros).",
            `Expanding along Row 1 yields only two nonzero 3×3 cofactors: $a_{11}C_{11} = ${fmt(cofRow1.terms[0].product, 1)}$ and $a_{14}C_{14} = ${fmt(cofRow1.terms[3].product, 1)}$.`,
          ]}
          solution={
            <Tex display className="text-xs">
              {String.raw`\det(A) = ${cofRow1.terms
                .filter((t) => Math.abs(t.entry) > 1e-9)
                .map((t) => `(${fmt(t.entry, 0)})(${fmt(t.cofactor, 0)})`)
                .join(" + ")} = ${fmt(detExact, 2)}`}
            </Tex>
          }
        />
      </div>

      {/* 2.2: Cramer's Rule + Adjoint */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 2.2 · Cramer&apos;s Rule &amp; Adjoint</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Solve <Inline>{"$A\\mathbf{x} = \\mathbf{b}$"}</Inline> via Cramer&apos;s Rule &amp; Inspect <Inline>{"$\\operatorname{adj}(A)$"}</Inline>
            </h4>
          </div>
          <button
            type="button"
            onClick={randomizeCramer}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Randomize System
          </button>
        </div>

        <Tex display className="text-sm">{String.raw`A = ${matLatex(cramA, 0)},\qquad \mathbf{b} = ${vecColLatex(cramB, 0)}`}</Tex>
        <div className="flex flex-wrap items-center gap-2">
          {["x₁", "x₂", "x₃"].map((lbl, i) => (
            <input
              key={lbl}
              type="text"
              placeholder={`${lbl} (e.g. -10/11)`}
              value={cramGuess[i]}
              onChange={(e) => {
                const next = [...cramGuess];
                next[i] = e.target.value;
                setCramGuess(next);
                setCramChecked(false);
              }}
              className="w-36 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
            />
          ))}
          <button
            type="button"
            onClick={() => setCramChecked(true)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Check Solution
          </button>
          {cramChecked && (
            <span className={`font-mono text-xs font-bold ${cramOk ? "text-emerald-600" : "text-rose-600"}`}>
              {cramOk ? "✓ Exact match!" : "✗ Check det(A_j) / det(A)"}
            </span>
          )}
        </div>

        <HintReveal
          key={JSON.stringify(cramA) + JSON.stringify(cramB)}
          hints={[
            `First compute $\\det(A) = ${fmt(cramRes.detA, 2)}$.`,
            `Replace each column with $\\mathbf{b}$: $\\det(A_1) = ${fmt(cramRes.detAj[0], 2)},\\ \\det(A_2) = ${fmt(cramRes.detAj[1], 2)},\\ \\det(A_3) = ${fmt(cramRes.detAj[2], 2)}$.`,
          ]}
          solution={
            <div className="space-y-2">
              <Tex display className="text-xs">
                {String.raw`\mathbf{x} = \frac{1}{${fmt(cramRes.detA, 0)}}${vecColLatex(cramRes.detAj, 0)} = ${vecColLatex(cramRes.solution ?? [0, 0, 0], 3)}`}
              </Tex>
              <Tex display className="text-xs">
                {String.raw`\operatorname{adj}(A) = ${matLatex(adjA, 0)},\qquad A^{-1} = \frac{1}{${fmt(cramRes.detA, 0)}}\operatorname{adj}(A)`}
              </Tex>
            </div>
          }
        />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* CHAPTER 3 DRILLS                                                           */
/* ========================================================================== */
function Chapter3Drills() {
  const [vecs, setVecs] = useState<{ u: Vec3; v: Vec3; w: Vec3 }>({
    u: [2, -1, 3],
    v: [1, 4, -2],
    w: [2, 1, 2],
  });
  const [normGuess, setNormGuess] = useState("");
  const [tripleGuess, setTripleGuess] = useState("");
  const [vecChecked, setVecChecked] = useState(false);

  // Cube diagonal challenge (Ex. 24)
  const [edgeAngleGuess, setEdgeAngleGuess] = useState("");
  const [faceAngleGuess, setFaceAngleGuess] = useState("");
  const [cubeChecked, setCubeChecked] = useState(false);

  const uNorm = norm(vecs.u);
  const uvDist = distance(vecs.u, vecs.v);
  const projW = projection(vecs.u, vecs.w);
  const triple = scalarTripleProduct(vecs.u, vecs.v, vecs.w);

  const edgeAngleExact = radToDeg(angleBetween([1, 1, 1], [1, 0, 0])); // 54.74 deg
  const faceAngleExact = radToDeg(angleBetween([1, 1, 1], [1, 1, 0])); // 35.26 deg

  const vecOk =
    vecChecked &&
    parseNum(normGuess) !== null &&
    parseNum(tripleGuess) !== null &&
    Math.abs(parseNum(normGuess)! - uNorm) < 0.05 &&
    Math.abs(parseNum(tripleGuess)! - triple) < 1e-2;

  const cubeOk =
    cubeChecked &&
    parseNum(edgeAngleGuess) !== null &&
    parseNum(faceAngleGuess) !== null &&
    Math.abs(parseNum(edgeAngleGuess)! - edgeAngleExact) < 0.3 &&
    Math.abs(parseNum(faceAngleGuess)! - faceAngleExact) < 0.3;

  const randomizeVecs = () => {
    setVecs({
      u: [randInt(-3, 4), randInt(-3, 4), randInt(-3, 4)],
      v: [randInt(-3, 4), randInt(-3, 4), randInt(-3, 4)],
      w: [randInt(1, 3), randInt(-2, 2), randInt(1, 3)],
    });
    setNormGuess("");
    setTripleGuess("");
    setVecChecked(false);
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 3.1 · Multi-Part Vector Drill</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Norm, Distance, Projection <Inline>{"$\\operatorname{proj}_{\\mathbf{w}}\\mathbf{u}$"}</Inline>, and Scalar Triple Product
            </h4>
          </div>
          <button
            type="button"
            onClick={randomizeVecs}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Randomize Vectors
          </button>
        </div>

        <Tex display className="text-sm">
          {String.raw`\mathbf{u} = (${vecs.u.join(",")}),\qquad \mathbf{v} = (${vecs.v.join(",")}),\qquad \mathbf{w} = (${vecs.w.join(",")})`}
        </Tex>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="‖u‖ (decimal)"
            value={normGuess}
            onChange={(e) => {
              setNormGuess(e.target.value);
              setVecChecked(false);
            }}
            className="w-36 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <input
            type="text"
            placeholder="u · (v × w)"
            value={tripleGuess}
            onChange={(e) => {
              setTripleGuess(e.target.value);
              setVecChecked(false);
            }}
            className="w-36 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <button
            type="button"
            onClick={() => setVecChecked(true)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Check Answers
          </button>
          {vecChecked && (
            <span className={`font-mono text-xs font-bold ${vecOk ? "text-emerald-600" : "text-rose-600"}`}>
              {vecOk ? "✓ Both right!" : "✗ Check √(u₁²+u₂²+u₃²) and the 3×3 determinant"}
            </span>
          )}
        </div>

        <HintReveal
          key={JSON.stringify(vecs)}
          hints={[
            `Norm: $\\|\\mathbf{u}\\| = \\sqrt{${vecs.u[0]}^2 + (${vecs.u[1]})^2 + ${vecs.u[2]}^2}$. Distance: $d(\\mathbf{u},\\mathbf{v}) = \\|\\mathbf{u}-\\mathbf{v}\\|$.`,
            "Scalar triple product $\\mathbf{u}\\cdot(\\mathbf{v}\\times\\mathbf{w})$ equals the $3\\times 3$ determinant with rows $\\mathbf{u}, \\mathbf{v}, \\mathbf{w}$.",
          ]}
          solution={
            <Tex display className="text-xs">
              {String.raw`\|\mathbf{u}\| = ${fmt(uNorm, 3)},\quad d(\mathbf{u},\mathbf{v}) = ${fmt(uvDist, 3)},\quad \operatorname{proj}_{\mathbf{w}}\mathbf{u} = (${projW.map((x) => fmt(x, 3)).join(", ")}),\quad \mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = ${fmt(triple, 2)}`}
            </Tex>
          }
        />
      </div>

      {/* Cube Diagonal Challenge (Ex. 24) */}
      <div className="glass-panel space-y-4 p-6">
        <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 3.2 · Anton §3.2 Exercise 24</span>
        <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
          Cube Diagonal Angle Challenge
        </h4>
        <p className="font-sans text-xs text-[#555555] dark:text-[#A1A1AA]">
          Place a unit cube at the origin so its main body diagonal is <Inline>{"$\\mathbf{d}=(1,1,1)$"}</Inline>, an adjacent edge is{" "}
          <Inline>{"$\\mathbf{e}_1=(1,0,0)$"}</Inline>, and an adjacent face diagonal is <Inline>{"$\\mathbf{f}=(1,1,0)$"}</Inline>. Find both angles in degrees (to 1 decimal place).
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Angle to edge (°)"
            value={edgeAngleGuess}
            onChange={(e) => {
              setEdgeAngleGuess(e.target.value);
              setCubeChecked(false);
            }}
            className="w-40 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <input
            type="text"
            placeholder="Angle to face diag (°)"
            value={faceAngleGuess}
            onChange={(e) => {
              setFaceAngleGuess(e.target.value);
              setCubeChecked(false);
            }}
            className="w-44 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <button
            type="button"
            onClick={() => setCubeChecked(true)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Check Angles
          </button>
          {cubeChecked && (
            <span className={`font-mono text-xs font-bold ${cubeOk ? "text-emerald-600" : "text-rose-600"}`}>
              {cubeOk ? "✓ Spot on!" : "✗ Check arccos(1/√3) and arccos(√(2/3))"}
            </span>
          )}
        </div>

        <HintReveal
          hints={[
            "Compute $\\cos\\theta_1 = \\frac{(1,1,1)\\cdot(1,0,0)}{\\|(1,1,1)\\|\\|(1,0,0)\\|} = \\frac{1}{\\sqrt{3}}$.",
            "Compute $\\cos\\theta_2 = \\frac{(1,1,1)\\cdot(1,1,0)}{\\|(1,1,1)\\|\\|(1,1,0)\\|} = \\frac{2}{\\sqrt{3}\\sqrt{2}} = \\sqrt{\\frac{2}{3}}$. Notice $\\theta_1 + \\theta_2 = 90^\\circ$!",
          ]}
          solution={
            <Tex display className="text-xs">
              {String.raw`\theta_{\text{edge}} = \cos^{-1}\!\left(\frac{1}{\sqrt{3}}\right) \approx ${fmt(edgeAngleExact, 2)}^\circ,\qquad \theta_{\text{face}} = \cos^{-1}\!\left(\sqrt{\frac{2}{3}}\right) \approx ${fmt(faceAngleExact, 2)}^\circ`}
            </Tex>
          }
        />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* CHAPTER 4 DRILLS                                                           */
/* ========================================================================== */
function Chapter4Drills() {
  const [basis] = useState<number[][]>([
    [1, 2, 1],
    [2, 9, 0],
    [3, 3, 4],
  ]);
  const [wVec, setWVec] = useState<number[]>([5, -1, 9]);
  const [coordGuess, setCoordGuess] = useState(["", "", ""]);
  const [coordChecked, setCoordChecked] = useState(false);

  const coordsTrue = useMemo(() => coordinatesInBasis(wVec, basis)!, [wVec, basis]);
  const coordOk =
    coordChecked &&
    coordsTrue.every((v, i) => {
      const g = parseNum(coordGuess[i]);
      return g !== null && Math.abs(g - v) < 1e-2;
    });

  // Fundamental spaces drill (Anton §4.9 Ex. 5)
  const [matF, setMatF] = useState<number[][]>([
    [-1, 2, 0, 4, 5, -3],
    [3, -7, 2, 0, 1, 4],
    [2, -5, 2, 4, 6, 1],
    [4, -9, 2, -4, -4, 7],
  ]);
  const [rankGuess, setRankGuess] = useState("");
  const [nullGuess, setNullGuess] = useState("");
  const [fundChecked, setFundChecked] = useState(false);

  const fRank = useMemo(() => rank(matF), [matF]);
  const fRow = useMemo(() => rowSpaceBasis(matF), [matF]);
  const fCol = useMemo(() => colSpaceBasis(matF), [matF]);
  const fNull = useMemo(() => nullSpaceBasis(matF), [matF]);
  const fLeftNull = useMemo(() => leftNullSpaceBasis(matF), [matF]);

  const fundOk =
    fundChecked &&
    parseNum(rankGuess) === fRank &&
    parseNum(nullGuess) === fNull.length;

  const randomizeCoord = () => {
    const c = [randInt(-2, 3), randInt(-2, 2), randInt(-2, 3)];
    const w = [0, 1, 2].map((i) => c[0] * basis[0][i] + c[1] * basis[1][i] + c[2] * basis[2][i]);
    setWVec(w);
    setCoordGuess(["", "", ""]);
    setCoordChecked(false);
  };

  const toggleFundPreset = () => {
    setMatF((prev) =>
      prev[0].length === 6
        ? [
            [1, 2, 1, 3],
            [2, 4, 3, 7],
            [-1, -2, 0, -2],
          ]
        : [
            [-1, 2, 0, 4, 5, -3],
            [3, -7, 2, 0, 1, 4],
            [2, -5, 2, 4, 6, 1],
            [4, -9, 2, -4, -4, 7],
          ],
    );
    setRankGuess("");
    setNullGuess("");
    setFundChecked(false);
  };

  return (
    <div className="space-y-5">
      {/* 4.1: Coordinate Vector [w]_S */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 4.1 · Coordinates Relative to a Basis</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Find <Inline>{"$[\\mathbf{w}]_S$"}</Inline> (Anton §4.5 Ex. 9)
            </h4>
          </div>
          <button
            type="button"
            onClick={randomizeCoord}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Randomize w
          </button>
        </div>

        <Tex display className="text-xs">
          {String.raw`S = \{(1,2,1),\ (2,9,0),\ (3,3,4)\},\qquad \mathbf{w} = (${wVec.join(", ")})`}
        </Tex>

        <div className="flex flex-wrap items-center gap-2">
          {["c₁", "c₂", "c₃"].map((lbl, i) => (
            <input
              key={lbl}
              type="text"
              placeholder={lbl}
              value={coordGuess[i]}
              onChange={(e) => {
                const next = [...coordGuess];
                next[i] = e.target.value;
                setCoordGuess(next);
                setCoordChecked(false);
              }}
              className="w-28 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
            />
          ))}
          <button
            type="button"
            onClick={() => setCoordChecked(true)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Check [w]_S
          </button>
          {coordChecked && (
            <span className={`font-mono text-xs font-bold ${coordOk ? "text-emerald-600" : "text-rose-600"}`}>
              {coordOk ? "✓ Exact coordinates!" : "✗ Solve B c = w where columns of B are the vectors in S"}
            </span>
          )}
        </div>

        <HintReveal
          key={JSON.stringify(wVec)}
          hints={[
            "Set up $c_1(1,2,1) + c_2(2,9,0) + c_3(3,3,4) = \\mathbf{w}$, i.e. solve $B[\\mathbf{w}]_S = \\mathbf{w}$.",
            "Row-reduce the augmented matrix $[B \\mid \\mathbf{w}]$ to $[I_3 \\mid [\\mathbf{w}]_S]$.",
          ]}
          solution={
            <Tex display className="text-xs">
              {String.raw`[\mathbf{w}]_S = ${vecColLatex(coordsTrue, 2)}`}
            </Tex>
          }
        />
      </div>

      {/* 4.2: Four Fundamental Spaces + Rank-Nullity */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 4.2 · Four Fundamental Spaces &amp; Rank-Nullity</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Find Rank, Nullity, and Bases for <Inline>{"$\\operatorname{row}(A),\\ \\operatorname{col}(A),\\ \\operatorname{null}(A),\\ \\operatorname{null}(A^T)$"}</Inline>
            </h4>
          </div>
          <button
            type="button"
            onClick={toggleFundPreset}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Switch Matrix ({matF.length}×{matF[0].length})
          </button>
        </div>

        <Tex display className="text-xs">{String.raw`A = ${matLatex(matF, 0)}`}</Tex>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="rank(A)"
            value={rankGuess}
            onChange={(e) => {
              setRankGuess(e.target.value);
              setFundChecked(false);
            }}
            className="w-28 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <input
            type="text"
            placeholder="nullity(A)"
            value={nullGuess}
            onChange={(e) => {
              setNullGuess(e.target.value);
              setFundChecked(false);
            }}
            className="w-28 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <button
            type="button"
            onClick={() => setFundChecked(true)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Verify Rank-Nullity
          </button>
          {fundChecked && (
            <span className={`font-mono text-xs font-bold ${fundOk ? "text-emerald-600" : "text-rose-600"}`}>
              {fundOk
                ? `✓ Verified: rank(${fRank}) + nullity(${fNull.length}) = n(${matF[0].length})!`
                : `✗ Remember: rank(A) + nullity(A) = ${matF[0].length} (number of columns)`}
            </span>
          )}
        </div>

        <HintReveal
          key={JSON.stringify(matF)}
          hints={[
            "Nonzero rows of RREF give a basis for $\\operatorname{row}(A)$; pivot columns of the **original** $A$ give a basis for $\\operatorname{col}(A)$.",
            `$\\operatorname{rank}(A) + \\operatorname{nullity}(A) = ${matF[0].length}$ and $\\operatorname{rank}(A^T) + \\operatorname{nullity}(A^T) = ${matF.length}$.`,
          ]}
          solution={
            <div className="space-y-1.5 font-mono text-[11px] text-[#1A1A1A] dark:text-[#E4E4E7]">
              <div>
                <strong>row(A) basis ({fRow.length}):</strong>{" "}
                {fRow.map((v) => `(${v.map((x) => fmt(x, 2)).join(", ")})`).join(" , ")}
              </div>
              <div>
                <strong>col(A) basis ({fCol.basis.length}, pivot cols {fCol.pivotCols.map((c) => c + 1).join(", ")}):</strong>{" "}
                {fCol.basis.map((v) => `(${v.map((x) => fmt(x, 2)).join(", ")})`).join(" , ")}
              </div>
              <div>
                <strong>null(A) basis ({fNull.length}):</strong>{" "}
                {fNull.map((v) => `(${v.map((x) => fmt(x, 2)).join(", ")})`).join(" , ")}
              </div>
              <div>
                <strong>null(Aᵀ) basis ({fLeftNull.length}):</strong>{" "}
                {fLeftNull.map((v) => `(${v.map((x) => fmt(x, 2)).join(", ")})`).join(" , ")}
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* CHAPTER 5 DRILLS                                                           */
/* ========================================================================== */
function Chapter5Drills() {
  // 5.1: Diagonalization -> A^10 pipeline
  const [diagA, setDiagA] = useState<number[][]>([
    [3, 0],
    [8, -1],
  ]);
  const [eigGuess1, setEigGuess1] = useState("");
  const [eigGuess2, setEigGuess2] = useState("");
  const [diagChecked, setDiagChecked] = useState(false);

  const coeffs = useMemo(() => charPolyCoeffs(diagA), [diagA]);
  const diagRes = useMemo(() => diagonalize(diagA), [diagA]);
  const pow10 = useMemo(
    () =>
      diagRes.diagonalizable && diagRes.P && diagRes.D && diagRes.Pinv
        ? matPowDiag(diagRes.P, diagRes.D, diagRes.Pinv, 10)
        : null,
    [diagRes],
  );

  const trueLambdas = diagRes.groups.map((g) => g.lambda).sort((a, b) => a - b);
  const g1 = parseNum(eigGuess1);
  const g2 = parseNum(eigGuess2);
  const eigOk =
    diagChecked &&
    g1 !== null &&
    g2 !== null &&
    trueLambdas.length === 2 &&
    Math.abs(Math.min(g1, g2) - trueLambdas[0]) < 1e-2 &&
    Math.abs(Math.max(g1, g2) - trueLambdas[1]) < 1e-2;

  const randomizeDiag2 = () => {
    const l1 = randInt(1, 3);
    const l2 = randInt(-2, 0);
    // P = [[1, 1], [0, 1]], Pinv = [[1, -1], [0, 1]] -> P D Pinv = [[l1, l2-l1],[0, l2]] or symmetric
    const M = [
      [l1, l2 - l1],
      [0, l2],
    ];
    setDiagA(M);
    setEigGuess1("");
    setEigGuess2("");
    setDiagChecked(false);
  };

  // 5.2: Rotation-Scaling A = P C P^-1
  const [rotPresetIdx, setRotPresetIdx] = useState(0);
  const rotPresets = [
    {
      label: "Anton §5.3 Ex. 3 (λ = ±i)",
      A: [
        [-2, -1],
        [5, 2],
      ],
    },
    {
      label: "Outward Spiral (λ = 1 ± 2i)",
      A: [
        [1, -2],
        [2, 1],
      ],
    },
    {
      label: "Skew Spiral (λ = 2 ± i)",
      A: [
        [3, -2],
        [1, 1],
      ],
    },
  ];
  const rotA = rotPresets[rotPresetIdx].A;
  const rotFac = useMemo(() => rotationScalingFactorization2x2(rotA), [rotA]);

  return (
    <div className="space-y-5">
      {/* 5.1: Char Poly -> Eigenvalues -> P^-1 A P = D -> A^10 */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 5.1 · Eigenvalues, Diagonalization &amp; A¹⁰</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Characteristic Poly → <Inline>{"$P^{-1}AP = D$"}</Inline> → <Inline>{"$A^{10} = PD^{10}P^{-1}$"}</Inline>
            </h4>
          </div>
          <button
            type="button"
            onClick={randomizeDiag2}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Randomize Matrix
          </button>
        </div>

        <Tex display className="text-sm">{String.raw`A = ${matLatex(diagA, 0)}`}</Tex>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Eigenvalue λ₁"
            value={eigGuess1}
            onChange={(e) => {
              setEigGuess1(e.target.value);
              setDiagChecked(false);
            }}
            className="w-36 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <input
            type="text"
            placeholder="Eigenvalue λ₂"
            value={eigGuess2}
            onChange={(e) => {
              setEigGuess2(e.target.value);
              setDiagChecked(false);
            }}
            className="w-36 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <button
            type="button"
            onClick={() => setDiagChecked(true)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Check Eigenvalues
          </button>
          {diagChecked && (
            <span className={`font-mono text-xs font-bold ${eigOk ? "text-emerald-600" : "text-rose-600"}`}>
              {eigOk ? "✓ Exact eigenvalues!" : "✗ Check λ₁ + λ₂ = tr(A) and λ₁λ₂ = det(A)"}
            </span>
          )}
        </div>

        <HintReveal
          key={JSON.stringify(diagA)}
          hints={[
            `Characteristic polynomial: $\\det(\\lambda I - A) = \\lambda^2 ${coeffs[1] >= 0 ? "+" : "-"} ${fmt(Math.abs(coeffs[1]), 0)}\\lambda ${coeffs[2] >= 0 ? "+" : "-"} ${fmt(Math.abs(coeffs[2]), 0)} = 0$.`,
            "Find a basis vector for each eigenspace $\\operatorname{null}(\\lambda_i I - A)$ to form the columns of $P$, then compute $A^{10} = P D^{10} P^{-1}$.",
          ]}
          solution={
            diagRes.P && diagRes.D && pow10 ? (
              <div className="space-y-2">
                <Tex display className="text-xs">
                  {String.raw`P = ${matLatex(diagRes.P, 2)},\qquad D = ${matLatex(diagRes.D, 0)}`}
                </Tex>
                <Tex display className="text-xs">
                  {String.raw`A^{10} = P D^{10} P^{-1} = ${matLatex(pow10, 0)}`}
                </Tex>
              </div>
            ) : null
          }
        />
      </div>

      {/* 5.2: Rotation-Scaling A = P C P^-1 */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 5.2 · Real Canonical Rotation-Scaling (Thm 5.3.7–5.3.8)</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Factor <Inline>{"$A = P C P^{-1}$"}</Inline> with <Inline>{"$C = \\begin{bmatrix}a&-b\\\\b&a\\end{bmatrix}$"}</Inline>
            </h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {rotPresets.map((rp, i) => (
              <button
                key={rp.label}
                type="button"
                onClick={() => setRotPresetIdx(i)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                  i === rotPresetIdx
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "border border-[#E5E5E7] bg-[#FAFAF8] text-[#555555] dark:border-[#2A2A2E] dark:bg-[#111113]"
                }`}
              >
                {rp.label}
              </button>
            ))}
          </div>
        </div>

        <Tex display className="text-sm">{String.raw`A = ${matLatex(rotA, 0)}`}</Tex>
        <HintReveal
          key={rotPresetIdx}
          hints={[
            `Find complex eigenvalues $\\lambda = a \\pm bi$: here $a = ${fmt(rotFac.a, 2)},\\ b = ${fmt(rotFac.b, 2)}$, so $|\\lambda| = ${fmt(rotFac.scaleFactor, 3)}$ and rotation angle $\\phi = ${fmt(rotFac.angleDeg, 1)}^\\circ$.`,
            "Find a complex eigenvector $\\mathbf{x}$ for $\\lambda = a - bi$ and set $P = [\\operatorname{Re}(\\mathbf{x})\\ \\operatorname{Im}(\\mathbf{x})]$.",
          ]}
          solution={
            rotFac.P && rotFac.C && rotFac.rotation ? (
              <div className="space-y-2">
                <Tex display className="text-xs">
                  {String.raw`P = ${matLatex(rotFac.P, 2)},\qquad C = ${matLatex(rotFac.C, 2)} = ${fmt(rotFac.scaleFactor, 3)} ${matLatex(rotFac.rotation, 3)}`}
                </Tex>
                <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                  Geometric action: scale by |λ| = {fmt(rotFac.scaleFactor, 3)} and rotate by φ = {fmt(rotFac.angleDeg, 1)}° in the P-basis!
                </div>
              </div>
            ) : null
          }
        />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* CHAPTER 6 DRILLS                                                           */
/* ========================================================================== */
function Chapter6Drills() {
  const [gsCols, setGsCols] = useState<number[][]>([
    [1, 1, 1],
    [0, 1, 1],
    [0, 0, 1],
  ]);

  const gs = useMemo(() => gramSchmidt(gsCols), [gsCols]);
  const qr = useMemo(() => {
    const A = [0, 1, 2].map((r) => [gsCols[0][r], gsCols[1][r], gsCols[2][r]]);
    return qrDecomposition(A);
  }, [gsCols]);

  // Least squares drill
  const [lsA] = useState<number[][]>([
    [1, -1],
    [3, 2],
    [-2, 4],
  ]);
  const [lsB, setLsB] = useState<number[]>([4, 1, 3]);
  const [x1Guess, setX1Guess] = useState("");
  const [x2Guess, setX2Guess] = useState("");
  const [lsChecked, setLsChecked] = useState(false);

  const lsRes = useMemo(() => leastSquares(lsA, lsB), [lsA, lsB]);
  const lsOk =
    lsChecked &&
    parseNum(x1Guess) !== null &&
    parseNum(x2Guess) !== null &&
    Math.abs(parseNum(x1Guess)! - lsRes.xHat[0]) < 0.05 &&
    Math.abs(parseNum(x2Guess)! - lsRes.xHat[1]) < 0.05;

  const randomizeGs = () => {
    setGsCols([
      [1, 1, 0],
      [1, 0, 1],
      [0, randInt(1, 2), randInt(1, 2)],
    ]);
  };

  const randomizeLs = () => {
    setLsB([randInt(-2, 6), randInt(-2, 6), randInt(-2, 6)]);
    setX1Guess("");
    setX2Guess("");
    setLsChecked(false);
  };

  return (
    <div className="space-y-5">
      {/* 6.1: Gram–Schmidt & QR */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 6.1 · Gram–Schmidt &amp; QR-Decomposition</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Orthonormalize <Inline>{"$\\{\\mathbf{u}_1, \\mathbf{u}_2, \\mathbf{u}_3\\}$"}</Inline> &amp; Factor <Inline>{"$A = QR$"}</Inline>
            </h4>
          </div>
          <button
            type="button"
            onClick={randomizeGs}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Randomize Basis
          </button>
        </div>

        <Tex display className="text-xs">
          {String.raw`\mathbf{u}_1 = (${gsCols[0].join(",")}),\qquad \mathbf{u}_2 = (${gsCols[1].join(",")}),\qquad \mathbf{u}_3 = (${gsCols[2].join(",")})`}
        </Tex>

        <HintReveal
          key={JSON.stringify(gsCols)}
          hints={[
            "Set $\\mathbf{v}_1 = \\mathbf{u}_1$, then subtract the projection onto $\\mathbf{v}_1$ to get $\\mathbf{v}_2 = \\mathbf{u}_2 - \\frac{\\mathbf{u}_2\\cdot\\mathbf{v}_1}{\\|\\mathbf{v}_1\\|^2}\\mathbf{v}_1$.",
            "Always project $\\mathbf{u}_3$ onto $\\mathbf{v}_1$ and $\\mathbf{v}_2$ (never $\\mathbf{u}_2$!). Normalize $\\mathbf{q}_k = \\mathbf{v}_k/\\|\\mathbf{v}_k\\|$ to form $Q$, then $R = Q^T A$.",
          ]}
          solution={
            qr ? (
              <div className="space-y-2">
                <div className="font-mono text-[11px] text-[#1A1A1A] dark:text-[#E4E4E7]">
                  Orthogonal v_k: {gs.orthogonal.map((v, i) => `v${i + 1}=(${v.map((x) => fmt(x, 3)).join(", ")})`).join(" ; ")}
                </div>
                <Tex display className="text-xs">
                  {String.raw`Q = ${matLatex(qr.Q, 3)},\qquad R = Q^TA = ${matLatex(qr.R, 3)}`}
                </Tex>
              </div>
            ) : null
          }
        />
      </div>

      {/* 6.2: Least Squares & Projection */}
      <div className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">Drill 6.2 · Least-Squares &amp; Orthogonal Projection</span>
            <h4 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
              Compute <Inline>{"$\\hat{\\mathbf{x}} = (A^TA)^{-1}A^T\\mathbf{b}$"}</Inline> and <Inline>{"$\\operatorname{proj}_W\\mathbf{b} = A\\hat{\\mathbf{x}}$"}</Inline>
            </h4>
          </div>
          <button
            type="button"
            onClick={randomizeLs}
            className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 font-sans text-xs font-semibold hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113]"
          >
            Randomize b
          </button>
        </div>

        <Tex display className="text-xs">
          {String.raw`A = ${matLatex(lsA, 0)},\qquad \mathbf{b} = ${vecColLatex(lsB, 0)}`}
        </Tex>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="x̂₁ (decimal or a/b)"
            value={x1Guess}
            onChange={(e) => {
              setX1Guess(e.target.value);
              setLsChecked(false);
            }}
            className="w-44 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <input
            type="text"
            placeholder="x̂₂ (decimal or a/b)"
            value={x2Guess}
            onChange={(e) => {
              setX2Guess(e.target.value);
              setLsChecked(false);
            }}
            className="w-44 rounded-lg border border-[#E5E5E7] bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-[#2A2A2E] dark:bg-[#18181B]"
          />
          <button
            type="button"
            onClick={() => setLsChecked(true)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Check x̂
          </button>
          {lsChecked && (
            <span className={`font-mono text-xs font-bold ${lsOk ? "text-emerald-600" : "text-rose-600"}`}>
              {lsOk ? "✓ Exact least-squares solution!" : "✗ Solve the 2×2 normal system AᵀA x̂ = Aᵀb"}
            </span>
          )}
        </div>

        <HintReveal
          key={JSON.stringify(lsB)}
          hints={[
            `Form $A^TA = ${matLatex(lsRes.normalA, 0)}$ and $A^T\\mathbf{b} = ${vecColLatex(lsRes.normalB, 0)}$.`,
            "Solve $(A^TA)\\hat{\\mathbf{x}} = A^T\\mathbf{b}$, then multiply $A\\hat{\\mathbf{x}}$ to get $\\operatorname{proj}_W\\mathbf{b}$.",
          ]}
          solution={
            <Tex display className="text-xs">
              {String.raw`\hat{\mathbf{x}} = ${vecColLatex(lsRes.xHat, 3)},\qquad \operatorname{proj}_W\mathbf{b} = A\hat{\mathbf{x}} = ${vecColLatex(lsRes.projection, 3)},\qquad \|\mathbf{b} - A\hat{\mathbf{x}}\| = ${fmt(lsRes.errorNorm, 3)}`}
            </Tex>
          }
        />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* MAIN ROUTER BY CHAPTER                                                     */
/* ========================================================================== */

export function ComputationalDrills({ chapter }: { chapter: ChapterId }) {
  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 sm:p-8">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
          Chapter {chapter} · Computational &amp; Supplementary Drill Engine
        </span>
        <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#1A1A1A] dark:text-white">
          Interactive Problem Solver with Hints &amp; Randomization
        </h3>
        <p className="mt-2 max-w-[64ch] text-left font-sans text-sm leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
          Enter decimals or exact fractions (like <code className="font-mono">-10/11</code>), test your work, or randomize fresh problems.
        </p>
      </div>

      {chapter === "1" && <Chapter1Drills />}
      {chapter === "2" && <Chapter2Drills />}
      {chapter === "3" && <Chapter3Drills />}
      {chapter === "4" && <Chapter4Drills />}
      {chapter === "5" && <Chapter5Drills />}
      {chapter === "6" && <Chapter6Drills />}
    </div>
  );
}
