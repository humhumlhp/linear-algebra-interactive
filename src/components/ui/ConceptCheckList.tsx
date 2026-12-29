"use client";

import { useEffect, useRef, useState } from "react";
import type { ConceptCheck } from "@/data/chapter3";
import { Inline } from "@/components/math/Tex";
import { loadCheckAnswers, saveCheckAnswers } from "@/lib/progress";

export function ConceptCheckList({ items, id }: { items: readonly ConceptCheck[]; id?: string }) {
 const [answers, setAnswers] = useState<Record<string, boolean>>({});
 const hydrated = useRef(false);

 // Restore saved answers after mount (client-only, so first render matches SSR).
 useEffect(() => {
  if (id) {
   const saved = loadCheckAnswers(id);
   if (Object.keys(saved).length > 0) queueMicrotask(() => setAnswers(saved));
  }
  hydrated.current = true;
 }, [id]);

 // Autosave answers on every change.
 useEffect(() => {
  if (!id || !hydrated.current) return;
  saveCheckAnswers(id, answers);
 }, [answers, id]);
 const answered = Object.keys(answers).length;
 const correct = items.filter((item) => answers[item.id] === item.answer).length;
 const pct = items.length > 0 ? Math.round((correct / items.length) * 100) : 0;

 return (
  <section
   id={id}
   className="mt-12 rounded-xl border border-[#E5E5E7] bg-white p-6 dark:border-[#2A2A2E] dark:bg-[#18181B] sm:p-8"
  >
   <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
    <div>
     <div className="flex items-center gap-2">
      <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
      <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#1A1A1A] dark:text-white">
       Concept Check · True / False
      </h3>
     </div>
     <p className="mt-1 font-sans text-sm text-[#555555] dark:text-[#A1A1AA]">
      Verify your intuition before moving on.
     </p>
    </div>

    {/* Progress Badge */}
    <div className="flex items-center gap-3 rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1.5 dark:border-[#2A2A2E] dark:bg-[#111113]">
     <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
      <div
       className="h-full rounded-full bg-[#10B981] transition-all duration-300"
       style={{ width: `${pct}%` }}
      />
     </div>
     <span className="font-mono text-xs font-semibold tabular-nums text-[#1A1A1A] dark:text-slate-200">
      {correct}/{items.length}
     </span>
     {answered > 0 && (
      <button
       type="button"
       onClick={() => setAnswers({})}
       className="border-l border-[#E5E5E7] pl-2 font-sans text-xs font-medium text-[#555555] transition-colors duration-200 hover:text-[#1A1A1A] dark:border-white/15 dark:text-[#A1A1AA] dark:hover:text-white"
      >
       Reset
      </button>
     )}
    </div>
   </div>

   <div className="space-y-4">
    {items.map((item, idx) => {
     const picked = answers[item.id];
     const isAnswered = picked !== undefined;
     const isRight = picked === item.answer;

     return (
      <div key={item.id} className="glass-tile p-4 sm:p-6">
       <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <p className="prose-lecture m-0 text-sm leading-relaxed">
         <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#FAFAF8] font-mono text-xs font-bold text-[#1A1A1A] dark:bg-[#232326] dark:text-[#A1A1AA]">
          {idx + 1}
         </span>
         <Inline>{item.statement}</Inline>
        </p>
        <div className="flex shrink-0 gap-2">
         {([true, false] as const).map((val) => {
          const selected = picked === val;
          let cls =
           "border border-[#E5E5E7] bg-white text-[#1A1A1A] hover:bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8] dark:hover:bg-[#232326]";
          if (selected) {
           cls = isRight
            ? "border-[#10B981] bg-[#10B981] text-white"
            : "border-rose-500 bg-rose-500 text-white";
          } else if (isAnswered && val === item.answer) {
           cls = "border-[#10B981]/50 bg-[#10B981]/15 text-[#059669] dark:text-[#6EE7B7]";
          }
          return (
           <button
            key={String(val)}
            type="button"
            onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: val }))}
            className={`rounded-lg border px-4 py-1.5 font-sans text-xs font-semibold transition-all duration-200 ${cls}`}
           >
            {val ? "True" : "False"}
           </button>
          );
         })}
        </div>
       </div>

       {isAnswered && (
        <div
         className={`mt-4 rounded-lg border px-4 py-3 font-sans text-sm leading-relaxed ${
          isRight
           ? "border-[#10B981]/30 bg-[#10B981]/10 text-emerald-950 dark:text-emerald-200"
           : "border-rose-400/30 bg-rose-500/10 text-rose-950 dark:text-rose-200"
         }`}
        >
         <strong className="mr-1.5">
          {isRight ? "Correct." : `Not quite — it is ${item.answer ? "True" : "False"}.`}
         </strong>
         <Inline>{item.explanation}</Inline>
        </div>
       )}
      </div>
     );
    })}
   </div>
  </section>
 );
}
