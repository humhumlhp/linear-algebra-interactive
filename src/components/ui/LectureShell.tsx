"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SECTIONS_CH1 } from "@/data/chapter1";
import { SECTIONS_CH2 } from "@/data/chapter2";
import { SECTIONS } from "@/data/chapter3";
import { SECTIONS_CH4 } from "@/data/chapter4";
import { SECTIONS_CH5 } from "@/data/chapter5";
import { SECTIONS_CH6 } from "@/data/chapter6";
import { ComputationalDrills } from "@/components/ComputationalDrills";
import { EquivalenceTracker } from "@/components/EquivalenceTracker";
import { ProofLab } from "@/components/ProofLab";
import { TechLab } from "@/components/TechLab";
import { TrueFalseTrainer } from "@/components/TrueFalseTrainer";
import { CHAPTERS_META, computeChapterProgress, getChapterMeta } from "@/lib/courseMeta";
import { ChapterNavBar } from "./ChapterNavBar";
import { FormulaDrawer, type ChapterId } from "./FormulaDrawer";
import { loadProgress, saveProgress, saveSectionScroll, type ProgressState } from "@/lib/progress";

type LectureMode = "lesson" | "proofs" | "practice" | "tech";
type PracticeTab = "tf" | "drills";

export function LectureShell({
 activeChapter,
 activeSection,
 sidebarOpen,
 onToggleSidebar,
 onSelectChapter,
 onSelectSection,
 onGoHome,
 onResetProgress,
 leftPane,
 rightPane,
}: {
 activeChapter: ChapterId;
 activeSection: string;
 sidebarOpen: boolean;
 onToggleSidebar: () => void;
 onSelectChapter: (ch: ChapterId) => void;
 onSelectSection: (id: string) => void;
 onGoHome: () => void;
 onResetProgress: () => void;
 leftPane: ReactNode;
 rightPane: ReactNode;
}) {
 const [mobileNavOpen, setMobileNavOpen] = useState(false);
 const [drawerOpen, setDrawerOpen] = useState(false);
 const [equivOpen, setEquivOpen] = useState(false);
 const [mode, setMode] = useState<LectureMode>("lesson");
 const [practiceTab, setPracticeTab] = useState<PracticeTab>("tf");
 const [savedSnapshot, setSavedSnapshot] = useState<ProgressState>({});

 const sections =
  activeChapter === "1"
   ? SECTIONS_CH1
   : activeChapter === "2"
    ? SECTIONS_CH2
    : activeChapter === "3"
     ? SECTIONS
     : activeChapter === "4"
      ? SECTIONS_CH4
      : activeChapter === "5"
       ? SECTIONS_CH5
       : SECTIONS_CH6;
 const chapterTitle =
  activeChapter === "1"
   ? "Linear Systems & Matrices"
   : activeChapter === "2"
    ? "Determinants"
    : activeChapter === "3"
     ? "Euclidean Vector Spaces"
     : activeChapter === "4"
      ? "General Vector Spaces"
      : activeChapter === "5"
       ? "Eigenvalues and Eigenvectors"
       : "Inner Product Spaces";
 const currentIdx = Math.max(0, sections.findIndex((s) => s.id === activeSection));
 const current = sections[currentIdx] ?? sections[0];
  // Per-chapter progress: average of each section's max scroll completion (0..1), totaling 100% per chapter.
  const [sectionProgress, setSectionProgress] = useState<Record<string, number>>({});
  const paneRef = useRef<HTMLDivElement | null>(null);
  const visitedRef = useRef<readonly string[]>([]);

  useEffect(() => {
    const saved = loadProgress();
    visitedRef.current = saved.topics ?? [];
    queueMicrotask(() => {
      setSavedSnapshot(saved);
      setSectionProgress(saved.sectionProgress ?? {});
    });
  }, []);

  const chapterProgressMap = useMemo(() => {
    const merged: ProgressState = { ...savedSnapshot, sectionProgress };
    const map = {} as Record<ChapterId, number>;
    for (const ch of CHAPTERS_META) {
      map[ch.id] = computeChapterProgress(ch, merged).pct;
    }
    return map;
  }, [savedSnapshot, sectionProgress]);

  const activeChapterMeta = getChapterMeta(activeChapter);

  const chapterTotal = sections.reduce((acc, s) => acc + (sectionProgress[s.id] ?? 0), 0);
  const progressPct = sections.length > 0 ? Math.min(100, Math.round((chapterTotal / sections.length) * 100)) : 0;

  // Real-time scroll tracking on both the desktop theory pane and mobile window scroll.
  useEffect(() => {
    const pane = paneRef.current;

    const updateScrollProgress = () => {
      let ratio = 0;
      const isDesktopPaneScroll = pane && pane.scrollHeight > pane.clientHeight + 4;
      if (isDesktopPaneScroll) {
        const maxScroll = pane.scrollHeight - pane.clientHeight;
        ratio =
          pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 24
            ? 1
            : Math.max(0, Math.min(1, pane.scrollTop / maxScroll));
      } else {
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        if (maxScroll <= 24) {
          ratio = 1;
        } else {
          ratio =
            window.scrollY + window.innerHeight >= doc.scrollHeight - 24
              ? 1
              : Math.max(0, Math.min(1, window.scrollY / maxScroll));
        }
      }

      // Give a small initial credit once the user opens a section and starts reading
      const effectiveRatio = Math.max(ratio, 0.05);
      setSectionProgress((prev) => {
        const oldVal = prev[current.id] ?? 0;
        const nextVal = Math.max(oldVal, effectiveRatio);
        if (nextVal <= oldVal + 0.004 && !(nextVal === 1 && oldVal < 1)) return prev;
        saveSectionScroll(current.id, nextVal);
        return { ...prev, [current.id]: nextVal };
      });

      // Also record visible topic anchors in client cache
      const viewportBottom = isDesktopPaneScroll && pane ? pane.getBoundingClientRect().bottom : window.innerHeight;
      const ids = current.topics
        .map((t) => t.id)
        .filter((id) => {
          if (effectiveRatio >= 0.99) return true;
          const el = document.getElementById(id);
          return !!el && el.getBoundingClientRect().top <= viewportBottom - 40;
        });
      const nextTopics = [...new Set([...visitedRef.current, ...ids])];
      if (nextTopics.length !== visitedRef.current.length) {
        visitedRef.current = nextTopics;
        saveProgress({ topics: nextTopics });
      }
    };

    if (pane) pane.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    const timer = window.setTimeout(updateScrollProgress, 60);
    return () => {
      window.clearTimeout(timer);
      if (pane) pane.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, [current]);

  const jumpToTopic = (topicId: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(topicId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

 const navContent = (
  <>
   <div className="mb-3 flex items-center justify-between border-b border-slate-900/10 pb-2.5 dark:border-white/10">
    <span className="font-display text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
     Chapter {activeChapter} Modules
    </span>
    <span className="rounded-md border border-[#E5E5E7] bg-[#FAFAF8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#A1A1AA]">
     {currentIdx + 1}/{sections.length}
    </span>
   </div>

   <nav className="space-y-1" aria-label={`Chapter ${activeChapter} sections`}>
    {sections.map((s) => {
     const active = s.id === activeSection;
     return (
      <div key={s.id}>
       <button
        type="button"
        onClick={() => {
         onSelectSection(s.id);
         setMobileNavOpen(false);
        }}
        className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left font-sans text-xs font-medium transition ${
         active
          ? "border border-[#E7E7E9] bg-[#FAFAF8] font-semibold text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#232326] dark:text-white"
          : "border border-transparent text-[#1C1C1E]/75 hover:border-[#74747B]/30 hover:bg-[#FAFAF8] hover:text-[#1C1C1E] dark:text-slate-400 dark:hover:border-white/10 dark:hover:bg-white/5 dark:hover:text-white"
        }`}
       >
        <span
         className={`rounded-lg px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
          active
           ? "bg-[#1C1C1E] text-[#FFFFFF] shadow-xs"
           : "bg-white text-slate-500 dark:bg-white/10 dark:text-slate-400"
         }`}
        >
         {s.id}
        </span>
        <span className="flex-1 truncate leading-snug">{s.short}</span>
        {(sectionProgress[s.id] ?? 0) >= 0.99 && (
         <span className="shrink-0 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400" title="Completed">
          ✓
         </span>
        )}
       </button>

       {active && (
        <div className="ml-4 mt-1.5 space-y-0.5 border-l border-[#E7E7E9] pl-2.5 dark:border-[#2A2A2E]">
         {s.topics.map((t) => (
          <button
           key={t.id}
           type="button"
           onClick={() => jumpToTopic(t.id)}
           className="block w-full truncate rounded-lg px-2 py-1 text-left font-sans text-[11px] font-medium text-slate-500 transition hover:bg-white hover:text-[#1C1C1E] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-[#74747B]"
          >
           {t.title}
          </button>
         ))}
        </div>
       )}
      </div>
     );
    })}
   </nav>

   {/* Translucent Glass Progress Tile */}
   <div className="mt-auto pt-4">
    <div className="glass-tile p-3">
     <div className="flex items-center justify-between font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
      <span>Progress</span>
      <button
        type="button"
        onClick={onResetProgress}
        className="rounded-md border border-[#E5E5E7] px-2 py-0.5 font-sans text-[11px] font-semibold text-[#555555] transition-colors duration-200 hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-white/10 dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
      >
        Reset
      </button>
      <span className="font-mono font-bold text-[#1C1C1E] dark:text-[#A1A1AA]">{progressPct}%</span>
     </div>
     <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/10">
      <div
       className="h-full rounded-full bg-[#10B981] dark:bg-[#34D399] transition-all duration-300"
       style={{ width: `${progressPct}%` }}
      />
     </div>
     <div className="mt-2 font-sans text-[10px] text-slate-400">
      Anton, Rorres &amp; Kaul · 12th ed.
     </div>
    </div>
   </div>
  </>
 );

 return (
  <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
   <ChapterNavBar
    activeChapter={activeChapter}
    contextTitle={`${activeChapterMeta.label} · ${chapterTitle}`}
    contextBadge={`Section ${current.id}`}
    chapterProgressMap={chapterProgressMap}
    showSidebarToggle={mode === "lesson"}
    onToggleSidebar={() => {
     if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileNavOpen((o) => !o);
     } else {
      onToggleSidebar();
     }
    }}
    onGoHome={onGoHome}
    onSelectChapter={onSelectChapter}
    onOpenEquivalence={() => setEquivOpen(true)}
    onOpenFormulas={() => setDrawerOpen(true)}
   />

   {/* Per-Chapter Mode Switcher Bar */}
   <div className="shrink-0 px-4 pt-3 sm:px-6">
    <div className="glass-panel flex flex-wrap items-center justify-between gap-4 px-4 py-2">
     <div role="tablist" aria-label="Chapter learning modes" className="flex flex-wrap items-center gap-2">
      {(
       [
        { id: "lesson", label: "Interactive Lesson" },
        { id: "proofs", label: "Formal Proofs" },
        { id: "practice", label: "Practice & T/F" },
        { id: "tech", label: "Technology Lab" },
       ] as const
      ).map((tab) => (
       <button
        key={tab.id}
        type="button"
        role="tab"
        aria-selected={mode === tab.id}
        onClick={() => setMode(tab.id)}
        className={`rounded-lg px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 ${
         mode === tab.id
          ? "bg-[#1A1A1A] text-white dark:bg-white dark:text-[#111113]"
          : "text-[#555555] hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
        }`}
       >
        {tab.label}
       </button>
      ))}
     </div>
     <span className="hidden font-mono text-xs text-[#555555] dark:text-[#A1A1AA] md:inline">
      {activeChapterMeta.label} · {mode === "lesson" ? `Section ${current.id}` : mode === "proofs" ? "Theorem Proofs & Parsons Builder" : mode === "practice" ? "True/False + Computational Drills" : "In-Browser Matrix Console"}
     </span>
    </div>
   </div>

   {/* Mobile Frosted Slide-Over Drawer (< 1024px) */}
   {mobileNavOpen && (
    <div
     className="fixed inset-0 z-40 flex bg-slate-950/35 lg:hidden"
     onClick={() => setMobileNavOpen(false)}
    >
     <aside
      className="thin-scroll flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-[#E7E7E9] bg-white p-4 dark:border-[#2A2A2E] dark:bg-[#18181B]"
      onClick={(e) => e.stopPropagation()}
     >
      {navContent}
     </aside>
    </div>
   )}

   {/* Main Frosted Glass Workspace */}
   {mode === "lesson" ? (
    <div className="flex min-h-0 flex-1 gap-6 p-4 sm:p-6 lg:overflow-hidden">
     {/* Desktop Glass Sidebar */}
     {sidebarOpen && (
      <aside className="glass-panel thin-scroll hidden w-64 shrink-0 flex-col overflow-y-auto p-4 lg:flex">
       {navContent}
      </aside>
     )}

     {/* Dual Panes */}
     <main className="grid min-w-0 flex-1 grid-cols-1 gap-6 lg:h-full lg:grid-cols-12 lg:overflow-hidden">
      {/* Left: Theory Pane */}
      <div ref={paneRef} className="glass-panel thin-scroll min-w-0 p-6 sm:p-8 lg:col-span-6 lg:h-full lg:overflow-y-auto xl:p-10">
       <div className="mx-auto max-w-[68ch]">
        {/* Section Header */}
        <div className="mb-10 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] p-6 dark:border-[#2A2A2E] dark:bg-[#141417]">
         <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1A1A] px-3 py-1 font-mono text-xs font-semibold text-white dark:bg-white dark:text-[#111113]">
           Section {current.id}
          </span>
          <div className="flex flex-wrap gap-2">
           {current.labs.map((lab) => (
            <span
             key={lab.id}
             className="rounded-md border border-[#E5E5E7] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#555555] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
            >
             {lab.kind}
            </span>
           ))}
          </div>
         </div>
         <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#1A1A1A] dark:text-white sm:text-4xl">
          {current.title}
         </h2>
         <p className="mt-3 max-w-[62ch] text-left font-sans text-base leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
          {current.blurb}
         </p>
        </div>

        {leftPane}

        {/* Prev / Next Footer */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E7] pt-6 dark:border-[#2A2A2E]">
         {(() => {
          const prev = currentIdx > 0 ? sections[currentIdx - 1] : null;
          const next = currentIdx < sections.length - 1 ? sections[currentIdx + 1] : null;
          return (
           <>
            {prev ? (
             <button
              type="button"
              onClick={() => onSelectSection(prev.id)}
              className="rounded-lg border border-[#E5E5E7] bg-white px-4 py-2.5 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8] dark:hover:bg-[#232326]"
             >
              ← Section {prev.id} · {prev.short}
             </button>
            ) : (
             <span />
            )}
            {next ? (
             <button
              type="button"
              onClick={() => onSelectSection(next.id)}
              className="rounded-lg bg-[#2563EB] px-4 py-2.5 font-sans text-xs font-semibold text-white transition-all duration-200 hover:bg-[#1D4ED8]"
             >
              Section {next.id} · {next.short} →
             </button>
            ) : (
             <span />
            )}
           </>
          );
         })()}
        </div>
       </div>
      </div>

      {/* Right: Interactive Visualizer Pane */}
      <div className="glass-panel thin-scroll flex min-h-[520px] min-w-0 flex-col p-6 lg:col-span-6 lg:h-full lg:overflow-y-auto">
       {rightPane}
      </div>
     </main>
    </div>
   ) : (
    <main className="thin-scroll flex-1 overflow-y-auto p-4 sm:p-8">
     {mode === "proofs" && <ProofLab key={`proofs-${activeChapter}`} chapter={activeChapter} />}
     {mode === "practice" && (
      <div className="mx-auto max-w-5xl space-y-6">
       <div className="flex flex-wrap items-center gap-2">
        <button
         type="button"
         onClick={() => setPracticeTab("tf")}
         className={`rounded-lg px-4 py-2.5 font-sans text-xs font-semibold transition-all duration-200 ${
          practiceTab === "tf"
           ? "bg-[#2563EB] text-white shadow-xs"
           : "border border-[#E5E5E7] bg-white text-[#1A1A1A] hover:bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8] dark:hover:bg-[#232326]"
         }`}
        >
         True / False + Justifications
        </button>
        <button
         type="button"
         onClick={() => setPracticeTab("drills")}
         className={`rounded-lg px-4 py-2.5 font-sans text-xs font-semibold transition-all duration-200 ${
          practiceTab === "drills"
           ? "bg-[#2563EB] text-white shadow-xs"
           : "border border-[#E5E5E7] bg-white text-[#1A1A1A] hover:bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8] dark:hover:bg-[#232326]"
         }`}
        >
         Computational Drills &amp; Solver
        </button>
       </div>
       {practiceTab === "tf" ? (
        <TrueFalseTrainer key={`tf-${activeChapter}`} chapter={activeChapter} />
       ) : (
        <ComputationalDrills key={`drills-${activeChapter}`} chapter={activeChapter} />
       )}
      </div>
     )}
     {mode === "tech" && <TechLab key={`tech-${activeChapter}`} chapter={activeChapter} />}
    </main>
   )}

   <FormulaDrawer
    key={activeChapter}
    open={drawerOpen}
    onClose={() => setDrawerOpen(false)}
    activeChapter={activeChapter}
    activeSection={activeSection}
   />

   <EquivalenceTracker open={equivOpen} onClose={() => setEquivOpen(false)} />
  </div>
 );
}
