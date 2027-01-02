"use client";

import { useState } from "react";
import { CONCEPT_CHECKS_CH4 } from "@/data/chapter4";
import { add, approxEqual, fmt, fmtVec, scale, vecApproxEqual, type Vec2 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";
import { M, Md } from "@/components/math/Tex";
import { Callout } from "@/components/ui/Callout";
import { ConceptCheckList } from "@/components/ui/ConceptCheckList";
import { MetricCard, PillTabs, Slider, VecInput } from "@/components/ui/Controls";

type SpaceKind = "std" | "ex7" | "ex8";

interface AxiomResult {
  readonly num: number;
  readonly name: string;
  readonly pass: boolean;
  readonly witness: string;
}

export function useSection41() {
  const [space, setSpace] = useState<SpaceKind>("ex7");
  const [u2, setU2] = useState<Vec2>([2, 4]);
  const [v2, setV2] = useState<Vec2>([-3, 5]);
  const [w2, setW2] = useState<Vec2>([1, -2]);
  const [uPos, setUPos] = useState(2);
  const [vPos, setVPos] = useState(3);
  const [wPos, setWPos] = useState(1.5);
  const [k, setK] = useState(2);
  const [m, setM] = useState(-1);

  const palette = usePalette();

  const evalAxioms = (): AxiomResult[] => {
    if (space === "ex8") {
      const plus = (a: number, b: number) => a * b;
      const smul = (c: number, a: number) => Math.pow(a, c);
      const zeroV = 1;
      const neg = (a: number) => 1 / a;
      return [
        { num: 1, name: "Closure under âŠ•", pass: plus(uPos, vPos) > 0, witness: `${fmt(uPos)} âŠ• ${fmt(vPos)} = ${fmt(plus(uPos, vPos))} > 0` },
        { num: 2, name: "Commutativity", pass: approxEqual(plus(uPos, vPos), plus(vPos, uPos)), witness: `${fmt(plus(uPos, vPos))} = ${fmt(plus(vPos, uPos))}` },
        { num: 3, name: "Associativity", pass: approxEqual(plus(uPos, plus(vPos, wPos)), plus(plus(uPos, vPos), wPos)), witness: `${fmt(plus(uPos, plus(vPos, wPos)))} = ${fmt(plus(plus(uPos, vPos), wPos))}` },
        { num: 4, name: "Zero vector (0_V = 1)", pass: approxEqual(plus(uPos, zeroV), uPos), witness: `${fmt(uPos)} âŠ• 1 = ${fmt(plus(uPos, zeroV))}` },
        { num: 5, name: "Additive inverse (âˆ’u = 1/u)", pass: approxEqual(plus(uPos, neg(uPos)), zeroV), witness: `${fmt(uPos)} âŠ• (1/${fmt(uPos)}) = ${fmt(plus(uPos, neg(uPos)))}` },
        { num: 6, name: "Closure under âŠ™", pass: smul(k, uPos) > 0, witness: `${fmt(k)} âŠ™ ${fmt(uPos)} = ${fmt(smul(k, uPos))} > 0` },
        { num: 7, name: "k âŠ™ (u âŠ• v) = (kâŠ™u) âŠ• (kâŠ™v)", pass: approxEqual(smul(k, plus(uPos, vPos)), plus(smul(k, uPos), smul(k, vPos))), witness: `${fmt(smul(k, plus(uPos, vPos)))} = ${fmt(plus(smul(k, uPos), smul(k, vPos)))}` },
        { num: 8, name: "(k+m) âŠ™ u = (kâŠ™u) âŠ• (mâŠ™u)", pass: approxEqual(smul(k + m, uPos), plus(smul(k, uPos), smul(m, uPos))), witness: `${fmt(smul(k + m, uPos))} = ${fmt(plus(smul(k, uPos), smul(m, uPos)))}` },
        { num: 9, name: "k âŠ™ (m âŠ™ u) = (km) âŠ™ u", pass: approxEqual(smul(k, smul(m, uPos)), smul(k * m, uPos)), witness: `${fmt(smul(k, smul(m, uPos)))} = ${fmt(smul(k * m, uPos))}` },
        { num: 10, name: "1 âŠ™ u = u", pass: approxEqual(smul(1, uPos), uPos), witness: `1 âŠ™ ${fmt(uPos)} = ${fmt(uPos)}Â¹ = ${fmt(smul(1, uPos))}` },
      ];
    }

    const smul = (c: number, x: Vec2): Vec2 => (space === "ex7" ? [c * x[0], 0] : scale(c, x));
    const zeroV: Vec2 = [0, 0];
    const neg = (x: Vec2): Vec2 => [-x[0], -x[1]];
    const a7L = smul(k, add(u2, v2));
    const a7R = add(smul(k, u2), smul(k, v2));
    const a8L = smul(k + m, u2);
    const a8R = add(smul(k, u2), smul(m, u2));
    const a9L = smul(k, smul(m, u2));
    const a9R = smul(k * m, u2);
    const a10L = smul(1, u2);
    const a10Pass = vecApproxEqual(a10L, u2);

    return [
      { num: 1, name: "Closure under +", pass: true, witness: `${fmtVec(u2)} + ${fmtVec(v2)} = ${fmtVec(add(u2, v2))} âˆˆ RÂ²` },
      { num: 2, name: "Commutativity", pass: vecApproxEqual(add(u2, v2), add(v2, u2)), witness: `${fmtVec(add(u2, v2))} = ${fmtVec(add(v2, u2))}` },
      { num: 3, name: "Associativity", pass: vecApproxEqual(add(u2, add(v2, w2)), add(add(u2, v2), w2)), witness: `${fmtVec(add(u2, add(v2, w2)))}` },
      { num: 4, name: "Zero vector (0, 0)", pass: vecApproxEqual(add(u2, zeroV), u2), witness: `${fmtVec(u2)} + (0, 0) = ${fmtVec(u2)}` },
      { num: 5, name: "Additive inverse âˆ’u", pass: vecApproxEqual(add(u2, neg(u2)), zeroV), witness: `${fmtVec(u2)} + ${fmtVec(neg(u2))} = (0, 0)` },
      { num: 6, name: "Closure under scalar mult", pass: true, witness: `${fmt(k)}u = ${fmtVec(smul(k, u2))} âˆˆ RÂ²` },
      { num: 7, name: "k(u + v) = ku + kv", pass: vecApproxEqual(a7L, a7R), witness: `${fmtVec(a7L)} = ${fmtVec(a7R)}` },
      { num: 8, name: "(k + m)u = ku + mu", pass: vecApproxEqual(a8L, a8R), witness: `${fmtVec(a8L)} = ${fmtVec(a8R)}` },
      { num: 9, name: "k(mu) = (km)u", pass: vecApproxEqual(a9L, a9R), witness: `${fmtVec(a9L)} = ${fmtVec(a9R)}` },
      {
        num: 10,
        name: "1u = u",
        pass: a10Pass,
        witness: a10Pass ? `1Â·${fmtVec(u2)} = ${fmtVec(a10L)}` : `1Â·${fmtVec(u2)} = ${fmtVec(a10L)} â‰  ${fmtVec(u2)}`,
      },
    ];
  };

  const results = evalAxioms();
  const allPass = results.every((r) => r.pass);

  const leftPane = (
    <div>
      <section id="t41-axioms">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Vector Space Axioms</h3>
        <Callout kind="definition" title="Real Vector Space">
          <Md>{`
Let $V$ be an arbitrary nonempty set of objects on which two operations are defined: **addition** ($\\mathbf{u}+\\mathbf{v}$) and **scalar multiplication** ($k\\mathbf{u}$). If the following **10 axioms** hold for all $\\mathbf{u}, \\mathbf{v}, \\mathbf{w} \\in V$ and scalars $k, m \\in \\mathbb{R}$, then $V$ is a **vector space**:
1. $\\mathbf{u}+\\mathbf{v} \\in V$ (closure under addition)
2. $\\mathbf{u}+\\mathbf{v} = \\mathbf{v}+\\mathbf{u}$
3. $\\mathbf{u}+(\\mathbf{v}+\\mathbf{w}) = (\\mathbf{u}+\\mathbf{v})+\\mathbf{w}$
4. There exists a **zero vector** $\\mathbf{0} \\in V$ with $\\mathbf{0}+\\mathbf{u} = \\mathbf{u}+\\mathbf{0} = \\mathbf{u}$
5. For each $\\mathbf{u}$, there exists $-\\mathbf{u} \\in V$ with $\\mathbf{u}+(-\\mathbf{u}) = \\mathbf{0}$
6. $k\\mathbf{u} \\in V$ (closure under scalar multiplication)
7. $k(\\mathbf{u}+\\mathbf{v}) = k\\mathbf{u} + k\\mathbf{v}$
8. $(k+m)\\mathbf{u} = k\\mathbf{u} + m\\mathbf{u}$
9. $k(m\\mathbf{u}) = (km)\\mathbf{u}$
10. $1\\mathbf{u} = \\mathbf{u}$
          `}</Md>
        </Callout>
      </section>

      <section id="t41-examples" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Standard &amp; Unusual Examples</h3>
        <Md>{`
Familiar real vector spaces include the **zero space** $\\{\\mathbf{0}\\}$, Euclidean space $\\mathbb{R}^n$, the space $M_{mn}$ of $m\\times n$ matrices, the space $F(-\\infty, \\infty)$ of real-valued functions, and the space $P_n$ of polynomials of degree $\\le n$.
        `}</Md>

        <Callout
          kind="example"
          tag="Example 7"
          title="A Set That Is Not a Vector Space"
          action={{
            label: "Inspect Failure in Lab",
            onClick: () => {
              setSpace("ex7");
              setU2([2, 4]);
              setV2([-3, 5]);
            },
          }}
        >
          On <M>{String.raw`V = \mathbb{R}^2`}</M> with standard addition but modified scalar multiplication{" "}
          <M>{String.raw`k(u_1, u_2) = (ku_1, 0)`}</M>, the first 9 axioms hold, but **Axiom 10 fails** whenever{" "}
          <M>{String.raw`u_2 \ne 0`}</M>: <M>{String.raw`1(u_1, u_2) = (u_1, 0) \ne (u_1, u_2)`}</M>.
        </Callout>

        <Callout
          kind="example"
          tag="Example 8"
          title="An Unusual Vector Space (V = Râº)"
          action={{
            label: "Test All 10 Axioms",
            onClick: () => setSpace("ex8"),
          }}
        >
          Let <M>{String.raw`V = (0, \infty)`}</M> with <M>{String.raw`u \oplus v = uv`}</M> and{" "}
          <M>{String.raw`k \odot u = u^k`}</M>. All 10 axioms hold! Its zero vector is <M>1</M> (since{" "}
          <M>{String.raw`u \oplus 1 = u`}</M>) and the negative of <M>u</M> is <M>1/u</M>.
        </Callout>
      </section>

      <section id="t41-thm" className="mt-6">
        <h3 className="font-sans text-lg font-bold text-[#1A1A1A] dark:text-white">Basic Properties</h3>
        <Callout kind="theorem" tag="Theorem 4.1.1" title="Properties of Vectors">
          <Md>{`
Let $V$ be a vector space, $\\mathbf{u} \\in V$, and $k$ a scalar. Then:
1. $0\\mathbf{u} = \\mathbf{0}$
2. $k\\mathbf{0} = \\mathbf{0}$
3. $(-1)\\mathbf{u} = -\\mathbf{u}$
4. If $k\\mathbf{u} = \\mathbf{0}$, then $k = 0$ or $\\mathbf{u} = \\mathbf{0}$.
          `}</Md>
        </Callout>
      </section>

      <ConceptCheckList id="t41-check" items={CONCEPT_CHECKS_CH4["4.1"]} />
    </div>
  );

  const rightPane = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PillTabs
          value={space}
          onChange={setSpace}
          options={[
            { id: "std", label: "Standard RÂ²" },
            { id: "ex7", label: "Ex. 7: k(uâ‚,uâ‚‚)=(kuâ‚,0)" },
            { id: "ex8", label: "Ex. 8: Râº (uv, uáµ)" },
          ]}
        />
        <span
          className={`rounded-md px-2.5 py-0.5 font-sans text-xs font-bold ${
            allPass
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
          }`}
        >
          {allPass ? "Valid Vector Space (10/10)" : "Not a Vector Space (Axiom 10 fails)"}
        </span>
      </div>

      {/* Controls */}
      <div className="space-y-3 glass-tile rounded-2xl p-4 sm:p-5">
        {space === "ex8" ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Slider label="u âˆˆ Râº" value={uPos} min={0.5} max={5} step={0.5} onChange={setUPos} color={palette.u} />
            <Slider label="v âˆˆ Râº" value={vPos} min={0.5} max={5} step={0.5} onChange={setVPos} color={palette.v} />
            <Slider label="w âˆˆ Râº" value={wPos} min={0.5} max={5} step={0.5} onChange={setWPos} color={palette.w} />
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <VecInput label="u =" value={u2} onChange={setU2} color={palette.u} min={-6} max={6} />
            <VecInput label="v =" value={v2} onChange={setV2} color={palette.v} min={-6} max={6} />
            <VecInput label="w =" value={w2} onChange={setW2} color={palette.w} min={-6} max={6} />
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Slider label="Scalar k" value={k} min={-3} max={4} step={0.5} onChange={setK} color={palette.r} />
          <Slider label="Scalar m" value={m} min={-3} max={4} step={0.5} onChange={setM} color={palette.accent} />
        </div>
      </div>

      {/* Live 10-Axiom Scorecard */}
      <div className="space-y-1.5 glass-tile rounded-2xl p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-sans text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Live 10-Axiom Verification
          </span>
          <MetricCard label="Status" accent={allPass ? palette.good : palette.bad}>
            {results.filter((r) => r.pass).length} / 10 passed
          </MetricCard>
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {results.map((r) => (
            <div
              key={r.num}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1.5 font-sans text-xs ${
                r.pass
                  ? "border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/25"
                  : "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white ${
                    r.pass ? "bg-emerald-600" : "bg-rose-600"
                  }`}
                >
                  {r.num}
                </span>
                <span className="font-semibold text-[#1A1A1A] dark:text-slate-200">{r.name}</span>
              </div>
              <span className={`font-mono text-[11px] ${r.pass ? "text-[#1A1A1A]/75 dark:text-slate-400" : "font-bold text-rose-700 dark:text-rose-300"}`}>
                {r.witness}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return { leftPane, rightPane };
}
