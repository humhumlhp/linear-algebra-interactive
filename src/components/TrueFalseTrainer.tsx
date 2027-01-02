"use client";

import { useMemo, useState } from "react";
import { Inline } from "@/components/math/Tex";
import { TRUE_FALSE_DECK } from "@/data/exercises";
import type { ChapterId } from "@/lib/courseMeta";

interface ResponseState {
  verdict?: boolean;
  justificationIndex?: number;
}

export function TrueFalseTrainer({ chapter }: { chapter: ChapterId }) {
  const items = useMemo(
    () => TRUE_FALSE_DECK.filter((item) => item.chapter === chapter),
    [chapter],
  );
  const sections = useMemo(
    () => Array.from(new Set(items.map((i) => i.section))),
    [items],
  );

  const [sectionFilter, setSectionFilter] = useState<string>("ALL");
  const [responses, setResponses] = useState<Record<string, ResponseState>>({});

  const visibleItems = useMemo(
    () =>
      sectionFilter === "ALL"
        ? items
        : items.filter((item) => item.section === sectionFilter),
    [items, sectionFilter],
  );

  const fullyCorrectCount = items.filter((item) => {
    const r = responses[item.id];
    return r?.verdict === item.answer && r?.justificationIndex === item.correctJustificationIndex;
  }).length;

  const answeredCount = items.filter((item) => {
    const r = responses[item.id];
    return r?.verdict !== undefined && r?.justificationIndex !== undefined;
  }).length;

  return (
    <div className="space-y-6">
      {/* Header & Section Filters */}
      <div className="glass-panel flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="max-w-[62ch]">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
            Chapter {chapter} · True / False + Justification Trainer
          </span>
          <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#1A1A1A] dark:text-white">
            Select True or False — and Pick the Valid Justification
          </h3>
          <p className="mt-2 text-left font-sans text-sm leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
            Full credit requires both the right truth value and the right theorem or counterexample.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div className="rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-4 py-2 font-mono text-xs font-bold text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-white">
            {fullyCorrectCount}/{items.length} mastered
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setResponses({})}
              className="rounded-lg border border-[#E5E5E7] bg-white px-4 py-2 font-sans text-xs font-semibold text-[#555555] transition-all duration-200 hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {sections.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSectionFilter("ALL")}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-all duration-200 ${
              sectionFilter === "ALL"
                ? "bg-[#1A1A1A] text-white dark:bg-white dark:text-[#111113]"
                : "border border-[#E5E5E7] bg-white text-[#555555] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
            }`}
          >
            All Sections ({items.length})
          </button>
          {sections.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectionFilter(sec)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-all duration-200 ${
                sectionFilter === sec
                  ? "bg-[#2563EB] text-white"
                  : "border border-[#E5E5E7] bg-white text-[#555555] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
              }`}
            >
              Section {sec}
            </button>
          ))}
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-6">
        {visibleItems.map((item, idx) => {
          const resp = responses[item.id] ?? {};
          const hasVerdict = resp.verdict !== undefined;
          const hasJust = resp.justificationIndex !== undefined;
          const isComplete = hasVerdict && hasJust;
          const verdictRight = resp.verdict === item.answer;
          const justRight = resp.justificationIndex === item.correctJustificationIndex;
          const allRight = isComplete && verdictRight && justRight;

          return (
            <article key={item.id} className="glass-panel p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 max-w-[68ch] flex-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1A1A1A] font-mono text-xs font-bold text-white dark:bg-white dark:text-[#111113]">
                      {idx + 1}
                    </span>
                    <span className="rounded-md bg-[#FAFAF8] px-2 py-0.5 font-mono text-xs font-semibold text-[#555555] dark:bg-white/10 dark:text-[#D4D4D8]">
                      Section {item.section}
                    </span>
                    {isComplete && (
                      <span
                        className={`font-mono text-xs font-bold ${
                          allRight ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {allRight
                          ? "✓ Full Credit"
                          : verdictRight
                            ? "Verdict Right · Check Justification"
                            : "✗ Incorrect"}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-left font-sans text-base font-semibold leading-[1.6] text-[#1A1A1A] dark:text-white">
                    <Inline>{item.statement}</Inline>
                  </p>
                </div>

                {/* Step 1: True / False */}
                <div className="flex shrink-0 items-center gap-2">
                  {([true, false] as const).map((val) => {
                    const selected = resp.verdict === val;
                    let cls =
                      "border-[#E5E5E7] bg-[#FAFAF8] text-[#1A1A1A] hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#E4E4E7]";
                    if (selected && !isComplete) {
                      cls = "border-[#2563EB] bg-[#2563EB] text-white";
                    } else if (isComplete && selected) {
                      cls = verdictRight
                        ? "border-emerald-500 bg-emerald-600 text-white"
                        : "border-rose-500 bg-rose-600 text-white";
                    } else if (isComplete && val === item.answer) {
                      cls = "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                    }
                    return (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() =>
                          setResponses((prev) => ({
                            ...prev,
                            [item.id]: { ...prev[item.id], verdict: val },
                          }))
                        }
                        className={`rounded-lg border px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 ${cls}`}
                      >
                        {val ? "True" : "False"}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Justification / Counterexample */}
              <div className="mt-6 border-t border-[#E5E5E7] pt-4 dark:border-[#2A2A2E]">
                <div className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wider text-[#555555] dark:text-[#A1A1AA]">
                  Step 2 · Choose the valid justification or counterexample
                </div>
                <div className="space-y-2">
                  {item.justifications.map((jText, jIdx) => {
                    const picked = resp.justificationIndex === jIdx;
                    const isRightJust = jIdx === item.correctJustificationIndex;
                    let jCls =
                      "border-[#E5E5E7] bg-[#FAFAF8] text-[#1A1A1A] hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]";
                    if (picked && !isComplete) {
                      jCls = "border-[#2563EB] bg-[#2563EB]/10 text-[#1D4ED8] dark:text-[#93C5FD]";
                    } else if (isComplete && picked && isRightJust) {
                      jCls = "border-emerald-500/60 bg-emerald-500/15 text-emerald-950 dark:text-emerald-200";
                    } else if (isComplete && picked && !isRightJust) {
                      jCls = "border-rose-500/60 bg-rose-500/15 text-rose-950 dark:text-rose-200";
                    } else if (isComplete && isRightJust) {
                      jCls = "border-emerald-500/50 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200";
                    }

                    return (
                      <button
                        key={jIdx}
                        type="button"
                        onClick={() =>
                          setResponses((prev) => ({
                            ...prev,
                            [item.id]: { ...prev[item.id], justificationIndex: jIdx },
                          }))
                        }
                        className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left font-sans text-sm leading-[1.6] transition-all duration-200 ${jCls}`}
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono text-[11px] font-bold">
                          {String.fromCharCode(65 + jIdx)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <Inline>{jText}</Inline>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {isComplete && (
                <div
                  className={`mt-4 rounded-xl border px-4 py-3 font-sans text-sm leading-[1.6] ${
                    allRight
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200"
                      : "border-amber-500/35 bg-amber-500/10 text-amber-950 dark:text-amber-200"
                  }`}
                >
                  <strong className="mr-1.5">
                    Key Takeaway ({item.answer ? "True" : "False"}):
                  </strong>
                  <Inline>{item.takeaway}</Inline>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
