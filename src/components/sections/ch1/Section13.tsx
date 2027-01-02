"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH1 } from "@/data/chapter1";
import { fmt, matMul, transpose } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { D, M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar, Slider } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

export function useSection13() {
  const [lab, setLab] = useState<"mult" | "inv2">("mult");
  const [A, setA] = useState<number[][]>([
    [1, 2],
    [3, 4],
  ]);
  const [B, setB] = useState<number[][]>([
    [2, 0],
    [1, 3],
  ]);
  const [activeCell, setActiveCell] = useState<[number, number]>([0, 1]);

  // 2x2 Inverse Card state
  const [a, setAVal] = useState(3);
  const [b, setBVal] = useState(2);
  const [c, setCVal] = useState(1);
  const [d, setDVal] = useState(2);

  const palette = usePalette();

  const AB = useMemo(() => matMul(A, B), [A, B]);
  const BA = useMemo(() => matMul(B, A), [A, B]);
  const ABt = useMemo(() => transpose(AB), [AB]);
  const BtAt = useMemo(() => matMul(transpose(B), transpose(A)), [A, B]);

  const commutes = useMemo(
    () => AB.every((row, i) => row.every((val, j) => Math.abs(val - BA[i][j]) < 1e-7)),
    [AB, BA],
  );

  const [hi, hj] = activeCell;
  const dotBreakdown = useMemo(() => {
    const terms = A[hi].map((val, k) => `${fmt(val, 1)}(${fmt(B[k][hj], 1)})`);
    return `${terms.join(" + ")} = ${fmt(AB[hi][hj], 2)}`;
  }, [A, B, AB, hi, hj]);

  const det2 = a * d - b * c;
  const invertible2 = Math.abs(det2) > 1e-9;
  const inv2 = useMemo(() => {
    if (!invertible2) return null;
    return [
      [d / det2, -b / det2],
      [-c / det2, a / det2],
    ];
  }, [a, b, c, d, det2, invertible2]);

  const leftPane = (
    <div>
      <section id="t13-mul">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Matrix Multiplication &amp; Non-Commutativity
        </h3>
        <Callout kind="definition" title="Row-Column Rule for Matrix Multiplication">
          <Md>{`
If $A$ is $m \\times r$ and $B$ is $r \\times n$, then the $(i, j)$-entry of $AB$ is the dot product of **row $i$ of $A$** and **column $j$ of $B$**:
$$(AB)_{ij} = a_{i1}b_{1j} + a_{i2}b_{2j} + \\cdots + a_{ir}b_{rj}$$
Unlike real numbers, matrix multiplication is **not commutative**: in general, $AB \\ne BA$.
          `}</Md>
        </Callout>
        <Callout kind="theorem" tag="Theorem 1.4.6 & 1.4.8" title="Reversal Rules for Transposes & Inverses">
          <Md>{`
For conformable matrices:
$$(AB)^T = B^T A^T, \\qquad (AB)^{-1} = B^{-1}A^{-1}$$
Notice the order reverses in both identities.
          `}</Md>
        </Callout>
      </section>

      <section id="t13-inv2" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Inverses of 2 Ã— 2 Matrices
        </h3>
        <Callout
          kind="theorem"
          tag="Theorem 1.4.5"
          title="2 Ã— 2 Determinant & Inverse Formula"
          action={{
            label: "Open 2Ã—2 Inverse Card",
            onClick: () => setLab("inv2"),
          }}
        >
          <Md>{`
The matrix $A = \\begin{bmatrix}a & b\\\\ c & d\\end{bmatrix}$ is invertible if and only if $ad - bc \\ne 0$, in which case:
$$A^{-1} = \\frac{1}{ad - bc}\\begin{bmatrix}d & -b\\\\ -c & a\\end{bmatrix}$$
When $ad - bc = 0$, $A$ is **singular** (non-invertible).
          `}</Md>
        </Callout>
      </section>

      <section id="t13-check" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Concept Check</h3>
        <ConceptCheckList items={CONCEPT_CHECKS_CH1["1.3"]} />
      </section>
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-4">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "mult", label: "Interactive Multiplier", badge: "1.3" },
          { id: "inv2", label: "2Ã—2 Determinant & Inverse", badge: "1.4" },
        ]}
      />

      {lab === "mult" ? (
        <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
          <PresetBar
            onSelect={(id) => {
              if (id === "noncomm") {
                setA([
                  [1, 2],
                  [3, 4],
                ]);
                setB([
                  [2, 0],
                  [1, 3],
                ]);
              } else if (id === "comm") {
                setA([
                  [2, 0],
                  [0, 5],
                ]);
                setB([
                  [-1, 0],
                  [0, 3],
                ]);
              } else {
                setA([
                  [0, 1],
                  [0, 0],
                ]);
                setB([
                  [0, 1],
                  [0, 0],
                ]);
              }
            }}
            presets={[
              { id: "noncomm", label: "AB â‰  BA" },
              { id: "comm", label: "Commuting Diagonals" },
              { id: "zero", label: "A â‰  0, B â‰  0 but AB = 0" },
            ]}
          />

          <div className="flex flex-wrap items-start gap-4">
            <MatrixGridInput label="Matrix A" matrix={A} onChange={setA} />
            <MatrixGridInput label="Matrix B" matrix={B} onChange={setB} />

            <div className="inline-flex flex-col gap-1.5">
              <span className="font-sans text-xs font-semibold text-[#1A1A1A] dark:text-white">
                Product AB (hover/click any cell)
              </span>
              <div className="inline-flex rounded-lg border border-[#E5E5E7] bg-white p-2 dark:border-[#2A2A2E] dark:bg-[#18181B]">
                <div className="grid grid-cols-2 gap-1.5">
                  {AB.map((row, i) =>
                    row.map((val, j) => {
                      const selected = i === hi && j === hj;
                      return (
                        <button
                          key={`${i}-${j}`}
                          type="button"
                          onMouseEnter={() => setActiveCell([i, j])}
                          onClick={() => setActiveCell([i, j])}
                          className={`min-w-[48px] rounded-lg px-2 py-1.5 font-mono text-xs font-bold transition ${
                            selected
                              ? "bg-[#2563EB] text-white"
                              : "bg-[#FAFAF8] text-[#1A1A1A] hover:bg-slate-200 dark:bg-white/10 dark:text-white"
                          }`}
                        >
                          {fmt(val, 2)}
                        </button>
                      );
                    }),
                  )}
                </div>
              </div>
            </div>

            <MatrixDisplay label="Reverse Product BA" matrix={BA} />
          </div>

          <div className="rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/5 p-3">
            <div className="font-mono text-[11px] font-semibold text-[#2563EB]">
              Entry (AB)<sub>{hi + 1},{hj + 1}</sub> = Row {hi + 1} of A Â· Col {hj + 1} of B
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-[#1A1A1A] dark:text-white">
              [{A[hi].map((v) => fmt(v, 1)).join(", ")}] Â· [{B.map((r) => fmt(r[hj], 1)).join(", ")}] = {dotBreakdown}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <MetricCard label="Commutativity Check" accent={commutes ? "#059669" : "#DC2626"}>
              {commutes ? "AB = BA (commute)" : "AB â‰  BA (non-commutative)"}
            </MetricCard>
            <MetricCard label="Transpose Reversal (Thm 1.4.8)" accent="#059669">
              (AB)áµ€ = Báµ€Aáµ€ verified âœ“ ({fmt(ABt[0][1], 1)} = {fmt(BtAt[0][1], 1)})
            </MetricCard>
          </div>
        </div>
      ) : (
        <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
          <PresetBar
            onSelect={(id) => {
              if (id === "inv") {
                setAVal(3);
                setBVal(2);
                setCVal(1);
                setDVal(2);
              } else {
                setAVal(2);
                setBVal(4);
                setCVal(1);
                setDVal(2);
              }
            }}
            presets={[
              { id: "inv", label: "Invertible (det = 4)" },
              { id: "sing", label: "Singular (det = 0)" },
            ]}
          />

          <div className="grid grid-cols-2 gap-2">
            <Slider label="a (row 1, col 1)" value={a} min={-6} max={6} step={1} onChange={setAVal} />
            <Slider label="b (row 1, col 2)" value={b} min={-6} max={6} step={1} onChange={setBVal} />
            <Slider label="c (row 2, col 1)" value={c} min={-6} max={6} step={1} onChange={setCVal} />
            <Slider label="d (row 2, col 2)" value={d} min={-6} max={6} step={1} onChange={setDVal} />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <MetricCard label="Determinant ad âˆ’ bc" accent={invertible2 ? palette.u : "#DC2626"}>
              {a}({d}) âˆ’ {b}({c}) = {fmt(det2, 2)}
            </MetricCard>
            <MetricCard label="Invertibility Status" accent={invertible2 ? "#059669" : "#DC2626"}>
              {invertible2 ? "Invertible (Aâ»Â¹ exists)" : "Singular â€” Division by 0 disabled"}
            </MetricCard>
          </div>

          <div className="rounded-xl border border-[#E5E5E7] bg-white p-3 dark:border-[#2A2A2E] dark:bg-[#18181B]">
            {invertible2 && inv2 ? (
              <D>{String.raw`A^{-1} = \frac{1}{${fmt(det2, 2)}}\begin{bmatrix}${d} & ${-b}\\ ${-c} & ${a}\end{bmatrix} = \begin{bmatrix}${fmt(inv2[0][0], 2)} & ${fmt(inv2[0][1], 2)}\\ ${fmt(inv2[1][0], 2)} & ${fmt(inv2[1][1], 2)}\end{bmatrix}`}</D>
            ) : (
              <div className="text-center font-sans text-xs font-semibold text-red-600 dark:text-red-400">
                Since <M>{String.raw`ad - bc = 0`}</M>, <M>{String.raw`A^{-1}`}</M> does not exist!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
