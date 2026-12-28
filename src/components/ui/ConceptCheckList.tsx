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
   className="mt-12 rounded-lg border border-[#E7E7E9] bg-white p-4 dark:border-[#2A2A2E] dark:bg-[#18181B] sm:p-6"
  >
   <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div>
     <div className="flex items-center gap-2">
      <span className="h-2 w-2 rounded-full bg-[#1C1C1E]" />
      <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#1C1C1E] dark:text-white">
       Concept Check · True / False
      </h3>
     </div>
     <p className="mt-0.5 font-sans text-xs text-slate-500 dark:text-slate-400">
      Verify your intuition before moving on.
     </p>
    </div>

    {/* Frosted Progress Pill */}
    <div className="flex items-center gap-2.5 rounded-full border border-[#E7E7E9] bg-white px-3 py-1 dark:border-[#2A2A2E] dark:bg-[#18181B]">
     <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
      <div
       className="h-full rounded-full bg-[#10B981] transition-all duration-300"
       style={{ width: `${pct}%` }}
      />
     </div>
     <span className="font-mono text-[11px] font-semibold tabular-nums text-[#1C1C1E]/85 dark:text-slate-200">
      {correct}/{items.length}
     </span>
     {answered > 0 && (
      <button
       type="button"
       onClick={() => setAnswers({})}
       className="border-l border-slate-300/70 pl-2 font-sans text-[11px] font-medium text-slate-500 hover:text-[#1C1C1E] dark:border-white/15 dark:text-slate-400 dark:hover:text-[#74747B]"
      >
       Reset
      </button>
     )}
    </div>
   </div>

   <div className="space-y-3">
    {items.map((item, idx) => {
     const picked = answers[item.id];
     const isAnswered = picked !== undefined;
     const isRight = picked === item.answer;

     return (
      <div key={item.id} className="glass-tile p-3.5">
       <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="prose-lecture m-0 text-[0.91rem] leading-snug">
         <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FAFAF8] font-mono text-[10px] font-bold text-[#1C1C1E] dark:bg-[#232326] dark:text-[#A1A1AA]">
          {idx + 1}
         </span>
         <Inline>{item.statement}</Inline>
        </p>
        <div className="flex shrink-0 gap-1.5">
         {([true, false] as const).map((val) => {
          const selected = picked === val;
          let cls =
           "border border-[#E7E7E9] bg-white text-[#1C1C1E]/85 hover:bg-[#FAFAF8] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8] dark:hover:bg-[#232326]";
          if (selected) {
           cls = isRight
            ? "border-[#10B981] bg-[#10B981] text-white "
            : "border-rose-500 bg-rose-500 text-white ";
          } else if (isAnswered && val === item.answer) {
           cls = "border-[#10B981]/50 bg-[#10B981]/15 text-[#059669] dark:text-[#6EE7B7]";
          }
          return (
           <button
            key={String(val)}
            type="button"
            onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: val }))}
            className={`rounded-full border px-3 py-1 font-sans text-xs font-semibold transition ${cls}`}
           >
            {val ? "True" : "False"}
           </button>
          );
         })}
        </div>
       </div>

       {isAnswered && (
        <div
         className={`mt-2.5 rounded-xl border px-3 py-2 font-sans text-xs leading-relaxed ${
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
