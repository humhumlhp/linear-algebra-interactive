"use client";

import { useMemo, useState } from "react";
import { CONCEPT_CHECKS_CH2, EX21_TRIANGULAR_4X4 } from "@/data/chapter2";
import { classifyMatrix, cofactorExpansion, det, fmt } from "@/lib/linalg";
import { D, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, PresetBar } from "@/components/ui/Controls";
import { MatrixDisplay, MatrixGridInput } from "@/components/ui/MatrixEditor";

const MAT_3X3_DEFAULT = [
  [3, 1, 0],
  [-2, -4, 3],
  [5, 4, -2],
];

const MAT_2X2_DEFAULT = [
  [3, 2],
  [-1, 4],
];

export function useSection21() {
  const [lab, setLab] = useState<"cofactor" | "arrow">("cofactor");
  const [size, setSize] = useState<3 | 4>(3);
  const [A, setA] = useState<number[][]>(() => MAT_3X3_DEFAULT.map((r) => [...r]));
  const [expKind, setExpKind] = useState<"row" | "col">("row");
  const [expIdx, setExpIdx] = useState(0);
  const [focusTermIdx, setFocusTermIdx] = useState(0);

  // Arrow rule state
  const [arrowSize, setArrowSize] = useState<2 | 3>(3);
  const [arrowMat2, setArrowMat2] = useState<number[][]>(() => MAT_2X2_DEFAULT.map((r) => [...r]));
  const [arrowMat3, setArrowMat3] = useState<number[][]>(() => MAT_3X3_DEFAULT.map((r) => [...r]));

  const safeIdx = Math.min(expIdx, A.length - 1);
  const expansion = useMemo(() => cofactorExpansion(A, expKind, safeIdx), [A, expKind, safeIdx]);
  const cls = useMemo(() => classifyMatrix(A), [A]);
  const focusedTerm = expansion.terms[Math.min(focusTermIdx, expansion.terms.length - 1)];

  const load3x3 = () => {
    setSize(3);
    setA(MAT_3X3_DEFAULT.map((r) => [...r]));
    setExpIdx(0);
    setFocusTermIdx(0);
  };

  const loadTriangular4x4 = () => {
    setSize(4);
    setA(EX21_TRIANGULAR_4X4.map((r) => [...r]));
    setExpKind("row");
    setExpIdx(0);
    setFocusTermIdx(0);
    setLab("cofactor");
  };

  const arrowMat = arrowSize === 2 ? arrowMat2 : arrowMat3;
  const arrowDet = useMemo(() => det(arrowMat), [arrowMat]);

  const arrowBreakdown = useMemo(() => {
    if (arrowSize === 2) {
      const [[a, b], [c, d]] = arrowMat2;
      return {
        pos: `${a}(${d}) = ${a * d}`,
        neg: `${b}(${c}) = ${b * c}`,
      };
    }
    const m = arrowMat3;
    const p1 = m[0][0] * m[1][1] * m[2][2];
    const p2 = m[0][1] * m[1][2] * m[2][0];
    const p3 = m[0][2] * m[1][0] * m[2][1];
    const n1 = m[0][2] * m[1][1] * m[2][0];
    const n2 = m[0][0] * m[1][2] * m[2][1];
    const n3 = m[0][1] * m[1][0] * m[2][2];
    return {
      pos: `${p1} + ${p2} + ${p3} = ${p1 + p2 + p3}`,
      neg: `${n1} + ${n2} + ${n3} = ${n1 + n2 + n3}`,
    };
  }, [arrowSize, arrowMat2, arrowMat3]);

  const leftPane = (
    <div>
      <section id="t21-cofactor">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Minors, Cofactors &amp; Cofactor Expansion
        </h3>
        <Callout kind="theorem" tag="Theorem 2.1.1" title="Cofactor Expansion Along Any Row or Column">
          <Md>{`
The **minor** $M_{ij}$ is the determinant of the $(n-1)\\times(n-1)$ submatrix formed by deleting row $i$ and column $j$. The **cofactor** is $C_{ij} = (-1)^{i+j} M_{ij}$ (following the checkerboard sign pattern).

For **any** chosen row $i$ or column $j$, the determinant is:
$$\\det(A) = \\sum_{k=1}^{n} a_{ik}C_{ik} = \\sum_{k=1}^{n} a_{kj}C_{kj}$$
Always pick a row or column with the most zeros!
          `}</Md>
        </Callout>
      </section>

      <section id="t21-arrow" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          The 2 Ã— 2 and 3 Ã— 3 Arrow Rule
        </h3>
        <Callout
          kind="remark"
          title="Arrow Rule Fails for 4 Ã— 4 and Higher!"
          action={{
            label: "Open Arrow Rule Visualizer",
            onClick: () => setLab("arrow"),
          }}
        >
          <Md>{`
For $2 \\times 2$ and $3 \\times 3$ matrices, summing downward-right diagonal products minus downward-left diagonal products gives $\\det(A)$. **Never** use this shortcut for $4 \\times 4$ or larger matrices â€” a $4 \\times 4$ determinant has $4! = 24$ terms, not $8$.
          `}</Md>
        </Callout>
      </section>

      <section id="t21-tri" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">
          Triangular Determinant Shortcut
        </h3>
        <Callout
          kind="theorem"
          tag="Theorem 2.1.2"
          title="Determinant of a Triangular Matrix"
          action={{
            label: "Load 4Ã—4 Lower Triangular Preset",
            onClick: loadTriangular4x4,
          }}
        >
          <Md>{`
If $A$ is an $n \\times n$ upper triangular, lower triangular, or diagonal matrix, then $\\det(A)$ is simply the product of its main diagonal entries:
$$\\det(A) = a_{11} a_{22} \\cdots a_{nn}$$
          `}</Md>
        </Callout>
      </section>

      <section id="t21-check" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Concept Check</h3>
        <ConceptCheckList items={CONCEPT_CHECKS_CH2["2.1"]} />
      </section>
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-4">
      <PillTabs
        value={lab}
        onChange={setLab}
        options={[
          { id: "cofactor", label: "Cofactor & Minor Explorer", badge: "Thm 2.1.1" },
          { id: "arrow", label: "2Ã—2 / 3Ã—3 Arrow Rule", badge: "Visual" },
        ]}
      />

      {lab === "cofactor" ? (
        <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
          <PresetBar
            activeId={size === 4 ? "tri4" : "m3"}
            onSelect={(id) => (id === "tri4" ? loadTriangular4x4() : load3x3())}
            presets={[
              { id: "m3", label: "3Ã—3 General (det = âˆ’1)" },
              { id: "tri4", label: "4Ã—4 Lower Triangular (Thm 2.1.2)" },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#1A1A1A] dark:text-white">Expand along:</span>
            {Array.from({ length: A.length }, (_, i) => (
              <button
                key={`r-${i}`}
                type="button"
                onClick={() => {
                  setExpKind("row");
                  setExpIdx(i);
                  setFocusTermIdx(0);
                }}
                className={`rounded-md px-2.5 py-0.5 font-mono text-[11px] font-semibold transition ${
                  expKind === "row" && safeIdx === i
                    ? "bg-[#2563EB] text-white"
                    : "border border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                Row {i + 1}
              </button>
            ))}
            {Array.from({ length: A.length }, (_, j) => (
              <button
                key={`c-${j}`}
                type="button"
                onClick={() => {
                  setExpKind("col");
                  setExpIdx(j);
                  setFocusTermIdx(0);
                }}
                className={`rounded-md px-2.5 py-0.5 font-mono text-[11px] font-semibold transition ${
                  expKind === "col" && safeIdx === j
                    ? "bg-[#059669] text-white"
                    : "border border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                Col {j + 1}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-start gap-4">
            <MatrixGridInput label={`Matrix A (${A.length}Ã—${A.length})`} matrix={A} onChange={setA} />

            {/* Checkerboard sign pattern */}
            <div className="inline-flex flex-col gap-1.5">
              <span className="font-sans text-xs font-semibold text-slate-500 dark:text-slate-400">
                Checkerboard (âˆ’1)â±âºÊ²
              </span>
              <div
                className="grid gap-1 rounded-lg border border-[#E5E5E7] bg-white p-2 dark:border-[#2A2A2E] dark:bg-[#18181B]"
                style={{ gridTemplateColumns: `repeat(${A.length}, minmax(0, 1fr))` }}
              >
                {A.map((row, i) =>
                  row.map((_, j) => {
                    const isPlus = (i + j) % 2 === 0;
                    const inSelectedLine = expKind === "row" ? i === safeIdx : j === safeIdx;
                    return (
                      <div
                        key={`${i}-${j}`}
                        className={`flex h-7 w-7 items-center justify-center rounded font-mono text-xs font-bold ${
                          inSelectedLine
                            ? isPlus
                              ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                              : "bg-rose-500/20 text-rose-700 dark:text-rose-300"
                            : "bg-[#FAFAF8] text-slate-400 dark:bg-white/5"
                        }`}
                      >
                        {isPlus ? "+" : "âˆ’"}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>

            {focusedTerm && (
              <MatrixDisplay
                label={`Minor Submatrix M_${focusedTerm.i + 1},${focusedTerm.j + 1} (det = ${fmt(focusedTerm.minor, 2)})`}
                matrix={focusedTerm.submatrix}
              />
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {expansion.terms.map((t, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setFocusTermIdx(idx)}
                className={`rounded-xl border px-2.5 py-1.5 text-left font-mono text-[11px] transition ${
                  idx === focusTermIdx
                    ? "border-[#2563EB] bg-[#2563EB]/10 text-[#1A1A1A] dark:text-white"
                    : "border-[#E5E5E7] bg-white text-slate-600 dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-slate-300"
                }`}
              >
                <div>
                  a<sub>{t.i + 1},{t.j + 1}</sub> = {fmt(t.entry, 1)} Â· C<sub>{t.i + 1},{t.j + 1}</sub> ={" "}
                  {t.sign > 0 ? "+" : "âˆ’"}({fmt(t.minor, 1)}) = {fmt(t.cofactor, 1)}
                </div>
                <div className="font-bold text-[#2563EB]">term = {fmt(t.product, 2)}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <MetricCard label="Determinant det(A)" accent="#2563EB">
              {fmt(expansion.determinant, 2)}
            </MetricCard>
            <MetricCard label="Triangular Shortcut (Thm 2.1.2)" accent={cls.isTriangular ? "#059669" : undefined}>
              {cls.isTriangular
                ? `${A.map((r, i) => fmt(r[i], 1)).join(" Ã— ")} = ${fmt(expansion.determinant, 2)} âœ“`
                : "Not triangular â€” using cofactor sum"}
            </MetricCard>
          </div>
        </div>
      ) : (
        <div className="glass-tile flex flex-col gap-4 rounded-2xl p-4">
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
            âš  Warning: The diagonal arrow trick works ONLY for 2Ã—2 and 3Ã—3 matrices â€” it FAILS for 4Ã—4 and higher!
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <PillTabs
              value={String(arrowSize) as "2" | "3"}
              onChange={(v) => setArrowSize(v === "2" ? 2 : 3)}
              options={[
                { id: "2", label: "2Ã—2 Arrow Rule" },
                { id: "3", label: "3Ã—3 Arrow Rule (Sarrus)" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <MatrixGridInput
              label={`Editable ${arrowSize}Ã—${arrowSize} Matrix`}
              matrix={arrowMat}
              onChange={(m) => (arrowSize === 2 ? setArrowMat2(m) : setArrowMat3(m))}
            />

            {/* Visual diagonal arrow overlay SVG */}
            <div className="rounded-xl border border-[#E5E5E7] bg-white p-3 dark:border-[#2A2A2E] dark:bg-[#18181B]">
              <svg
                viewBox={arrowSize === 2 ? "0 0 180 120" : "0 0 310 150"}
                className={arrowSize === 2 ? "h-28 w-44" : "h-36 w-72"}
              >
                {arrowSize === 2 ? (
                  <>
                    <line x1="45" y1="32" x2="135" y2="88" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
                    <line x1="135" y1="32" x2="45" y2="88" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 4" />
                    {[0, 1].map((i) =>
                      [0, 1].map((j) => (
                        <text
                          key={`${i}-${j}`}
                          x={45 + j * 90}
                          y={38 + i * 56}
                          textAnchor="middle"
                          className="fill-[#1A1A1A] font-mono text-sm font-bold dark:fill-white"
                        >
                          {fmt(arrowMat2[i][j], 1)}
                        </text>
                      )),
                    )}
                  </>
                ) : (
                  <>
                    {[0, 1, 2].map((k) => (
                      <line
                        key={`p-${k}`}
                        x1={35 + k * 55}
                        y1="28"
                        x2={145 + k * 55}
                        y2="122"
                        stroke="#059669"
                        strokeWidth="2.5"
                        opacity="0.7"
                      />
                    ))}
                    {[0, 1, 2].map((k) => (
                      <line
                        key={`n-${k}`}
                        x1={145 + k * 55}
                        y1="28"
                        x2={35 + k * 55}
                        y2="122"
                        stroke="#DC2626"
                        strokeWidth="2.5"
                        strokeDasharray="5 4"
                        opacity="0.7"
                      />
                    ))}
                    {[0, 1, 2].map((i) =>
                      [0, 1, 2, 3, 4].map((j) => (
                        <text
                          key={`${i}-${j}`}
                          x={35 + j * 55}
                          y={34 + i * 46}
                          textAnchor="middle"
                          className={`font-mono text-xs font-bold ${
                            j >= 3 ? "fill-slate-400" : "fill-[#1A1A1A] dark:fill-white"
                          }`}
                        >
                          {fmt(arrowMat3[i][j % 3], 1)}
                        </text>
                      )),
                    )}
                  </>
                )}
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <MetricCard label="Down-Right (+) Diagonals" accent="#059669">
              {arrowBreakdown.pos}
            </MetricCard>
            <MetricCard label="Down-Left (âˆ’) Diagonals" accent="#DC2626">
              {arrowBreakdown.neg}
            </MetricCard>
            <MetricCard label="det(A) = (+) âˆ’ (âˆ’)" accent="#2563EB">
              {fmt(arrowDet, 2)}
            </MetricCard>
          </div>
          <D>{String.raw`\det(A) = ${fmt(arrowDet, 2)}`}</D>
        </div>
      )}
    </div>
  );

  return { leftPane, rightPane };
}
