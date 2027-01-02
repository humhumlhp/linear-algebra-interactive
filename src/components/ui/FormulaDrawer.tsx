"use client";

import { useState } from "react";
import { FORMULAS_CH1, SECTIONS_CH1 } from "@/data/chapter1";
import { FORMULAS_CH2, SECTIONS_CH2 } from "@/data/chapter2";
import { FORMULAS, SECTIONS } from "@/data/chapter3";
import { FORMULAS_CH4, SECTIONS_CH4 } from "@/data/chapter4";
import { FORMULAS_CH5, SECTIONS_CH5 } from "@/data/chapter5";
import { FORMULAS_CH6, SECTIONS_CH6 } from "@/data/chapter6";
import { CHAPTERS_META, type ChapterId } from "@/lib/courseMeta";
import { Tex } from "@/components/math/Tex";

export type { ChapterId };

export function FormulaDrawer({
 open,
 onClose,
 activeChapter,
 activeSection,
}: {
 open: boolean;
 onClose: () => void;
 activeChapter: ChapterId;
 activeSection: string;
}) {
 const [chapterTab, setChapterTab] = useState<ChapterId>(activeChapter);
 const [filter, setFilter] = useState<string>("all");
 const [query, setQuery] = useState("");

 if (!open) return null;

 const sections =
  chapterTab === "1"
   ? SECTIONS_CH1
   : chapterTab === "2"
    ? SECTIONS_CH2
    : chapterTab === "3"
     ? SECTIONS
     : chapterTab === "4"
      ? SECTIONS_CH4
      : chapterTab === "5"
       ? SECTIONS_CH5
       : SECTIONS_CH6;
 const allGroups =
  chapterTab === "1"
   ? FORMULAS_CH1
   : chapterTab === "2"
    ? FORMULAS_CH2
    : chapterTab === "3"
     ? FORMULAS
     : chapterTab === "4"
      ? FORMULAS_CH4
      : chapterTab === "5"
       ? FORMULAS_CH5
       : FORMULAS_CH6;

 const q = query.trim().toLowerCase();
 const groups = allGroups
  .filter((g) => filter === "all" || g.section === filter)
  .map((g) => ({
   ...g,
   entries: g.entries.filter(
    (e) =>
     !q ||
     e.name.toLowerCase().includes(q) ||
     (e.ref && e.ref.toLowerCase().includes(q)) ||
     e.tex.toLowerCase().includes(q),
   ),
  }))
  .filter((g) => g.entries.length > 0);

 return (
  <div
   className="fixed inset-0 z-50 flex justify-end bg-[#111113]/45"
   role="dialog"
   aria-modal="true"
   aria-label="Formula and Theorem Drawer"
  >
   <div className="flex h-full w-full max-w-xl flex-col border-l border-[#E5E5E7] bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#111113]">
    <div className="flex items-center justify-between border-b border-[#E5E5E7] bg-white px-6 py-4 dark:border-[#2A2A2E] dark:bg-[#18181B]">
     <div>
      <h2 className="font-display text-lg font-bold tracking-tight text-[#1A1A1A] dark:text-white">
       Chapter {chapterTab} Formula &amp; Theorem Drawer
      </h2>
      <p className="mt-1 font-sans text-xs text-[#555555] dark:text-[#A1A1AA]">
       Anton, Rorres &amp; Kaul — Elementary Linear Algebra, 12th ed.
      </p>
     </div>
     <button
      type="button"
      onClick={onClose}
      aria-label="Close formula drawer"
      className="rounded-lg border border-[#E5E5E7] bg-white p-2 text-[#555555] transition-all duration-200 hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
     >
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
       <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
      </svg>
     </button>
    </div>

    <div className="space-y-4 border-b border-[#E5E5E7] bg-white px-6 py-4 dark:border-[#2A2A2E] dark:bg-[#18181B]">
     <div className="flex flex-wrap items-center gap-2">
      {CHAPTERS_META.map((ch) => (
       <button
        key={ch.id}
        type="button"
        onClick={() => {
         setChapterTab(ch.id);
         setFilter("all");
        }}
        className={`rounded-lg px-3 py-1.5 font-sans text-xs font-semibold transition-all duration-200 ${
         chapterTab === ch.id
          ? "bg-[#2563EB] text-white"
          : "border border-[#E5E5E7] bg-[#FAFAF8] text-[#1A1A1A] hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#F4F4F5]"
        }`}
       >
        {ch.label} · {ch.navTitle}
       </button>
      ))}
     </div>

     <input
      type="search"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Filter formulas or theorems (e.g. Rank, Wronskian, 4.9.7)…"
      className="w-full rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] px-4 py-2 font-sans text-sm text-[#1A1A1A] placeholder:text-[#555555] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-white dark:placeholder:text-[#A1A1AA] dark:focus:bg-[#232326]"
     />

     <div className="flex flex-wrap gap-2">
      <button
       type="button"
       onClick={() => setFilter("all")}
       className={`rounded-lg px-3 py-1 font-mono text-xs font-semibold transition-all duration-200 ${
        filter === "all"
         ? "bg-[#2563EB] text-white"
         : "border border-[#E5E5E7] bg-[#FAFAF8] text-[#1A1A1A] hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#F4F4F5]"
       }`}
      >
       All
      </button>
      {sections.map((s) => (
       <button
        key={s.id}
        type="button"
        onClick={() => setFilter(s.id)}
        className={`rounded-lg px-3 py-1 font-mono text-xs font-semibold transition-all duration-200 ${
         filter === s.id
          ? "bg-[#2563EB] text-white"
          : s.id === activeSection
           ? "border border-[#2563EB]/40 bg-[#FAFAF8] text-[#1D4ED8] dark:bg-[#18181B] dark:text-[#6BA1FF]"
           : "border border-[#E5E5E7] bg-[#FAFAF8] text-[#1A1A1A] hover:border-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#F4F4F5]"
        }`}
       >
        §{s.id}
       </button>
      ))}
     </div>
    </div>

    <div className="thin-scroll flex-1 space-y-5 overflow-y-auto px-5 py-4">
     {groups.length === 0 ? (
      <p className="py-8 text-center font-sans text-sm text-[#555555] dark:text-[#A1A1AA]">No matching formulas.</p>
     ) : (
      groups.map((g) => (
       <div key={g.section}>
        <h3 className="font-display mb-2.5 text-xs font-bold uppercase tracking-wider text-[#74747B] dark:text-[#A1A1AA]">
         Section {g.section} — {g.title}
        </h3>
        <div className="space-y-2.5">
         {g.entries.map((entry) => (
          <div
           key={entry.name}
           className="rounded-lg border border-[#E7E7E9] bg-white px-4 py-3 dark:border-[#2A2A2E] dark:bg-[#18181B]"
          >
           <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="font-sans text-xs font-semibold text-[#1C1C1E] dark:text-white">{entry.name}</span>
            {entry.ref && (
             <span className="rounded-md bg-[#2563EB] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              {entry.ref}
             </span>
            )}
           </div>
           <Tex display className="text-sm">{entry.tex}</Tex>
          </div>
         ))}
        </div>
       </div>
      ))
     )}
    </div>
   </div>
  </div>
 );
}
