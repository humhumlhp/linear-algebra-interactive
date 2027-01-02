"use client";

import { useMemo, useState } from "react";
import { Inline, Tex } from "@/components/math/Tex";
import {
  ANNOTATED_PROOFS,
  PARSONS_PROOFS,
  type JustificationRule,
  type ParsonsProofExercise,
} from "@/data/proofs";
import type { ChapterId } from "@/lib/courseMeta";

type ProofSubMode = "annotated" | "parsons";

export function ProofLab({ chapter }: { chapter: ChapterId }) {
  const [subMode, setSubMode] = useState<ProofSubMode>("annotated");

  const chapterAnnotated = useMemo(
    () => ANNOTATED_PROOFS.filter((p) => p.chapter === chapter),
    [chapter],
  );
  const chapterParsons = useMemo(
    () => PARSONS_PROOFS.filter((p) => p.chapter === chapter),
    [chapter],
  );

  // Annotated proof state
  const [selectedAnnotatedId, setSelectedAnnotatedId] = useState<string>("");
  const activeAnnotated =
    chapterAnnotated.find((p) => p.id === selectedAnnotatedId) ?? chapterAnnotated[0];
  const [revealedCount, setRevealedCount] = useState<number>(1);
  const [expandedRule, setExpandedRule] = useState<JustificationRule | null>(null);

  // Parsons problem state
  const [selectedParsonsId, setSelectedParsonsId] = useState<string>("");
  const activeParsons: ParsonsProofExercise | undefined =
    chapterParsons.find((p) => p.id === selectedParsonsId) ?? chapterParsons[0];
  const [assembledIds, setAssembledIds] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const selectAnnotated = (id: string) => {
    setSelectedAnnotatedId(id);
    setRevealedCount(1);
    setExpandedRule(null);
  };

  const selectParsons = (id: string) => {
    setSelectedParsonsId(id);
    setAssembledIds([]);
    setChecked(false);
  };

  const addParsonsStep = (id: string) => {
    if (assembledIds.includes(id)) return;
    setAssembledIds((prev) => [...prev, id]);
    setChecked(false);
  };

  const removeParsonsStep = (id: string) => {
    setAssembledIds((prev) => prev.filter((x) => x !== id));
    setChecked(false);
  };

  const moveParsonsStep = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= assembledIds.length) return;
    setAssembledIds((prev) => {
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
    setChecked(false);
  };

  const isParsonsSolved =
    activeParsons !== undefined &&
    checked &&
    assembledIds.length === activeParsons.solutionOrder.length &&
    assembledIds.every((id, idx) => id === activeParsons.solutionOrder[idx]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Mode Header */}
      <div className="glass-panel flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="max-w-[62ch]">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
            Chapter {chapter} · Formal Proofs &amp; Proof Construction
          </span>
          <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#1A1A1A] dark:text-white sm:text-3xl">
            Proof Lab
          </h2>
          <p className="mt-2 text-left font-sans text-sm leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
            Step through formal textbook theorem proofs with clickable justification rules, or assemble scrambled &ldquo;Working with Proofs&rdquo; exercises.
          </p>
        </div>

        <div className="flex shrink-0 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-1 dark:border-[#2A2A2E] dark:bg-[#111113]">
          <button
            type="button"
            onClick={() => setSubMode("annotated")}
            className={`rounded-lg px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 ${
              subMode === "annotated"
                ? "bg-[#1A1A1A] text-white dark:bg-white dark:text-[#111113]"
                : "text-[#555555] hover:text-[#1A1A1A] dark:text-[#A1A1AA] dark:hover:text-white"
            }`}
          >
            Annotated Proofs ({chapterAnnotated.length})
          </button>
          <button
            type="button"
            onClick={() => setSubMode("parsons")}
            className={`rounded-lg px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 ${
              subMode === "parsons"
                ? "bg-[#1A1A1A] text-white dark:bg-white dark:text-[#111113]"
                : "text-[#555555] hover:text-[#1A1A1A] dark:text-[#A1A1AA] dark:hover:text-white"
            }`}
          >
            Parsons Builder ({chapterParsons.length})
          </button>
        </div>
      </div>

      {/* ================================================================ */}
      {/* SUB-MODE 1: ANNOTATED THEOREM PROOFS                             */}
      {/* ================================================================ */}
      {subMode === "annotated" && activeAnnotated && (
        <div className="space-y-4">
          {/* Proof selector pills */}
          <div className="flex flex-wrap gap-2">
            {chapterAnnotated.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectAnnotated(p.id)}
                className={`rounded-lg border px-3 py-1.5 text-left font-sans text-xs font-semibold transition ${
                  p.id === activeAnnotated.id
                    ? "border-[#2563EB] bg-[#2563EB]/10 text-[#1D4ED8] dark:text-[#93C5FD]"
                    : "border-[#E5E5E7] bg-white text-[#1A1A1A]/80 hover:border-[#1A1A1A]/40 dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8]"
                }`}
              >
                <span className="font-mono">{p.theoremRef}</span>
              </button>
            ))}
          </div>

          <div className="glass-panel p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E7] pb-6 dark:border-[#2A2A2E]">
              <div>
                <span className="rounded-md bg-[#1A1A1A] px-2.5 py-1 font-mono text-xs font-bold text-white dark:bg-white dark:text-[#111113]">
                  {activeAnnotated.theoremRef}
                </span>
                <h3 className="font-display mt-3 text-xl font-bold text-[#1A1A1A] dark:text-white">
                  <Inline>{activeAnnotated.title}</Inline>
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRevealedCount(1);
                    setExpandedRule(null);
                  }}
                  className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-4 py-2 font-sans text-xs font-semibold text-[#555555] transition-all duration-200 hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-white"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setRevealedCount(activeAnnotated.steps.length)}
                  className="rounded-lg border border-[#E5E5E7] bg-white px-4 py-2 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white dark:hover:bg-[#232326]"
                >
                  Reveal All
                </button>
              </div>
            </div>

            {/* Hypothesis & Conclusion Box */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#555555] dark:text-[#A1A1AA]">
                  Given (Hypothesis)
                </div>
                <p className="mt-2 text-left font-sans text-sm leading-[1.6] text-[#1A1A1A] dark:text-[#E4E4E7]">
                  <Inline>{activeAnnotated.hypothesis}</Inline>
                </p>
              </div>
              <div className="rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/[0.05] p-4 dark:bg-[#2563EB]/10">
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
                  To Prove (Conclusion)
                </div>
                <p className="mt-2 text-left font-sans text-sm leading-[1.6] text-[#1A1A1A] dark:text-[#F4F4F5]">
                  <Inline>{activeAnnotated.conclusion}</Inline>
                </p>
              </div>
            </div>

            {/* Expanded Rule Popover Panel */}
            {expandedRule && (
              <div className="mt-6 rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/10 p-4 dark:bg-[#2563EB]/15">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
                    {expandedRule.tag} — {expandedRule.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedRule(null)}
                    className="font-sans text-xs font-semibold text-[#1D4ED8] hover:underline dark:text-[#93C5FD]"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="mt-2 max-w-[68ch] text-left font-sans text-sm leading-[1.6] text-[#1A1A1A] dark:text-[#F4F4F5]">
                  <Inline>{expandedRule.detail}</Inline>
                </p>
              </div>
            )}

            {/* Progressive Proof Steps */}
            <div className="mt-6 space-y-4">
              {activeAnnotated.steps.slice(0, revealedCount).map((step, idx) => (
                <div
                  key={step.id}
                  className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-6 dark:border-[#2A2A2E] dark:bg-[#111113]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#555555] dark:text-[#A1A1AA]">
                      Step {idx + 1} of {activeAnnotated.steps.length}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {step.tags.map((rule) => {
                        const isSelected = expandedRule?.tag === rule.tag && expandedRule?.title === rule.title;
                        return (
                          <button
                            key={`${step.id}-${rule.tag}`}
                            type="button"
                            onClick={() => setExpandedRule(isSelected ? null : rule)}
                            className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition-all duration-200 ${
                              isSelected
                                ? "border-[#2563EB] bg-[#2563EB] text-white"
                                : "border-[#2563EB]/35 bg-white text-[#1D4ED8] hover:bg-[#2563EB]/10 dark:bg-[#18181B] dark:text-[#93C5FD]"
                            }`}
                          >
                            {rule.tag} ▾
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <p className="mt-3 max-w-[68ch] text-left font-sans text-base leading-[1.6] text-[#1A1A1A] dark:text-[#F4F4F5]">
                    <Inline>{step.statement}</Inline>
                  </p>
                  {step.tex && (
                    <div className="mt-2">
                      <Tex display className="text-sm">
                        {step.tex}
                      </Tex>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {revealedCount < activeAnnotated.steps.length && (
              <div className="mt-6 flex justify-start">
                <button
                  type="button"
                  onClick={() => setRevealedCount((c) => Math.min(activeAnnotated.steps.length, c + 1))}
                  className="rounded-lg bg-[#2563EB] px-6 py-3 font-sans text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-sm"
                >
                  Reveal Next Step ({revealedCount + 1}/{activeAnnotated.steps.length}) →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-MODE 2: PARSONS-PROBLEM PROOF ASSEMBLER                      */}
      {/* ================================================================ */}
      {subMode === "parsons" && activeParsons && (
        <div className="space-y-4">
          {/* Exercise Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {chapterParsons.map((ex, i) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => selectParsons(ex.id)}
                className={`rounded-lg border px-3 py-1.5 text-left font-sans text-xs font-semibold transition ${
                  ex.id === activeParsons.id
                    ? "border-[#2563EB] bg-[#2563EB]/10 text-[#1D4ED8] dark:text-[#93C5FD]"
                    : "border-[#E5E5E7] bg-white text-[#1A1A1A]/80 hover:border-[#1A1A1A]/40 dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8]"
                }`}
              >
                Proof {i + 1}: <Inline>{ex.title}</Inline>
              </button>
            ))}
          </div>

          <div className="glass-panel p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-[62ch]">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#555555] dark:text-[#A1A1AA]">
                  {activeParsons.ref}
                </span>
                <h3 className="font-display mt-2 text-xl font-bold text-[#1A1A1A] dark:text-white">
                  <Inline>{activeParsons.title}</Inline>
                </h3>
                <p className="mt-2 text-left font-sans text-sm leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
                  <Inline>{activeParsons.goal}</Inline> Watch out for distractor steps that use invalid logic or unneeded assumptions.
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAssembledIds([]);
                    setChecked(false);
                  }}
                  className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-4 py-2 font-sans text-xs font-semibold text-[#555555] transition-all duration-200 hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#A1A1AA]"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAssembledIds([...activeParsons.solutionOrder]);
                    setChecked(true);
                  }}
                  className="rounded-lg border border-[#E5E5E7] bg-white px-4 py-2 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white dark:hover:bg-[#232326]"
                >
                  Show Model Proof
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Left: Scrambled Step Bank */}
              <div className="rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-6 dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#555555] dark:text-[#A1A1AA]">
                    Available Steps (Click to Add)
                  </span>
                  <span className="font-mono text-xs text-[#555555] dark:text-[#A1A1AA]">
                    Need {activeParsons.solutionOrder.length} valid steps
                  </span>
                </div>
                <div className="space-y-4">
                  {activeParsons.steps
                    .filter((s) => !assembledIds.includes(s.id))
                    .map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => addParsonsStep(step.id)}
                        className="card-interactive w-full rounded-xl border border-[#E5E5E7] bg-white p-4 text-left dark:border-[#2A2A2E] dark:bg-[#18181B]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-[#FAFAF8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#2563EB] dark:bg-white/10 dark:text-[#93C5FD]">
                            <Inline>{step.justification}</Inline>
                          </span>
                          <span className="font-mono text-xs font-bold text-[#555555] dark:text-[#A1A1AA]">+ Add</span>
                        </div>
                        <p className="mt-2 text-left font-sans text-sm leading-[1.6] text-[#1A1A1A] dark:text-[#F4F4F5]">
                          <Inline>{step.text}</Inline>
                        </p>
                        {step.tex && (
                          <div className="mt-2 overflow-x-auto">
                            <Tex className="text-sm">{step.tex}</Tex>
                          </div>
                        )}
                      </button>
                    ))}
                </div>
              </div>

              {/* Right: Assembled Proof Workspace */}
              <div className="rounded-xl border border-[#E5E5E7] bg-white p-6 dark:border-[#2A2A2E] dark:bg-[#18181B]">
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A1A1A] dark:text-white">
                    Your Assembled Proof ({assembledIds.length}/{activeParsons.solutionOrder.length})
                  </span>
                  <button
                    type="button"
                    disabled={assembledIds.length === 0}
                    onClick={() => setChecked(true)}
                    className="rounded-lg bg-[#2563EB] px-4 py-2 font-sans text-xs font-semibold text-white transition-all duration-200 hover:bg-[#1D4ED8] disabled:opacity-40"
                  >
                    Check Proof
                  </button>
                </div>

                {assembledIds.length === 0 ? (
                  <div className="flex min-h-[192px] items-center justify-center rounded-xl border border-dashed border-[#E5E5E7] p-6 text-left font-sans text-sm leading-[1.6] text-[#555555] dark:border-[#2A2A2E] dark:text-[#A1A1AA]">
                    Click steps from the left bank in logical order to build the proof. Skip the distractor step.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {assembledIds.map((id, idx) => {
                      const step = activeParsons.steps.find((s) => s.id === id)!;
                      const isRightSlot = checked && activeParsons.solutionOrder[idx] === id;
                      const isWrongOrder = checked && !step.isDistractor && !isRightSlot;
                      const isDistractorPicked = checked && Boolean(step.isDistractor);

                      let boxCls = "border-[#E5E5E7] bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#111113]";
                      if (isRightSlot) boxCls = "border-emerald-500/60 bg-emerald-500/10";
                      else if (isWrongOrder) boxCls = "border-amber-500/60 bg-amber-500/10";
                      else if (isDistractorPicked) boxCls = "border-rose-500/60 bg-rose-500/10";

                      return (
                        <div key={id} className={`rounded-lg border p-3 ${boxCls}`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#1A1A1A] dark:text-white">
                              Step {idx + 1} · <Inline>{step.justification}</Inline>
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveParsonsStep(idx, -1)}
                                disabled={idx === 0}
                                aria-label="Move step up"
                                className="rounded border border-[#E5E5E7] bg-white px-1.5 py-0.5 font-mono text-[10px] disabled:opacity-30 dark:border-[#2A2A2E] dark:bg-[#18181B]"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                onClick={() => moveParsonsStep(idx, 1)}
                                disabled={idx === assembledIds.length - 1}
                                aria-label="Move step down"
                                className="rounded border border-[#E5E5E7] bg-white px-1.5 py-0.5 font-mono text-[10px] disabled:opacity-30 dark:border-[#2A2A2E] dark:bg-[#18181B]"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() => removeParsonsStep(id)}
                                aria-label="Remove step"
                                className="rounded border border-rose-500/30 bg-white px-1.5 py-0.5 font-mono text-[10px] text-rose-600 dark:bg-[#18181B] dark:text-rose-400"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                          <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#1A1A1A] dark:text-[#F4F4F5]">
                            <Inline>{step.text}</Inline>
                          </p>
                          {step.tex && (
                            <div className="mt-1.5 overflow-x-auto">
                              <Tex className="text-xs">{step.tex}</Tex>
                            </div>
                          )}
                          {isDistractorPicked && step.distractorReason && (
                            <div className="mt-2 font-sans text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                              Distractor trap: <Inline>{step.distractorReason}</Inline>
                            </div>
                          )}
                          {isWrongOrder && (
                            <div className="mt-2 font-sans text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                              Valid step, but check its logical position in the sequence!
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {checked && (
                  <div
                    className={`mt-3 rounded-lg border px-3.5 py-2.5 font-sans text-xs font-semibold ${
                      isParsonsSolved
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
                        : "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200"
                    }`}
                  >
                    {isParsonsSolved
                      ? "Q.E.D.! Every proof step is valid, justified, and in rigorous logical order."
                      : assembledIds.length !== activeParsons.solutionOrder.length
                        ? `Your proof has ${assembledIds.length} step(s), while the complete proof uses ${activeParsons.solutionOrder.length} valid step(s) (excluding distractors).`
                        : "Almost there — check the highlighted steps above and reorder or remove distractors."}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
