"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SECTIONS_CH1 } from "@/data/chapter1";
import { SECTIONS_CH2 } from "@/data/chapter2";
import { SECTIONS } from "@/data/chapter3";
import { SECTIONS_CH4 } from "@/data/chapter4";
import { SECTIONS_CH5 } from "@/data/chapter5";
import { SECTIONS_CH6 } from "@/data/chapter6";
import { setTheme, useTheme } from "@/lib/theme";
import { FormulaDrawer, type ChapterId } from "./FormulaDrawer";
import { loadProgress, saveProgress, saveSectionScroll } from "@/lib/progress";

export function LectureShell({
 activeChapter,
 activeSection,
 sidebarOpen,
 onToggleSidebar,
 onSelectChapter,
 onSelectSection,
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
 onResetProgress: () => void;
 leftPane: ReactNode;
 rightPane: ReactNode;
}) {
 const [mobileNavOpen, setMobileNavOpen] = useState(false);
 const [drawerOpen, setDrawerOpen] = useState(false);
 const theme = useTheme();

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
    queueMicrotask(() => setSectionProgress(saved.sectionProgress ?? {}));
  }, []);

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
    <span className="rounded-full border border-[#74747B]/30 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1C1C1E] dark:border-white/15 dark:bg-white/10 dark:text-[#A1A1AA]">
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
        className="rounded-full border border-[#E7E7E9] px-2 py-0.5 font-sans text-[10px] font-semibold text-[#74747B] transition hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-white/10 dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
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
   {/* Floating Frosted Glass Header */}
   <header className="z-30 shrink-0 px-2 pt-2 sm:px-4 sm:pt-3">
    <div className="glass-panel flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 sm:flex-nowrap sm:px-5">
     <div className="flex min-w-0 items-center gap-2.5">
      <button
       type="button"
       onClick={() => {
        if (typeof window !== "undefined" && window.innerWidth < 1024) {
         setMobileNavOpen((o) => !o);
        } else {
         onToggleSidebar();
        }
       }}
       aria-label="Toggle navigation sidebar"
       className="shrink-0 rounded-lg border border-[#E7E7E9] bg-white p-1.5 text-[#1C1C1E]/75 transition hover:bg-[#FAFAF8] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
      >
       <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path
         fillRule="evenodd"
         d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75ZM2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Zm0 5.25a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z"
         clipRule="evenodd"
        />
       </svg>
      </button>

      {/* Chapter 3 / Chapter 4 Glass Pill Switcher */}
      <div className="flex shrink-0 items-center rounded-xl border border-[#E7E7E9] bg-[#FAFAF8] p-0.5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
       {(["1", "2", "3", "4", "5", "6"] as const).map((ch) => (
        <button
         key={ch}
         type="button"
         onClick={() => onSelectChapter(ch)}
         className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
          activeChapter === ch
           ? "bg-[#1C1C1E] text-[#FFFFFF] "
           : "text-[#1C1C1E]/75 hover:text-[#1C1C1E] dark:text-slate-300 dark:hover:text-white"
         }`}
        >
         Ch.{ch}
        </button>
       ))}
      </div>

      <div className="flex min-w-0 items-center gap-2">
       <h1 className="font-display truncate text-sm font-bold tracking-tight text-[#1C1C1E] dark:text-white sm:text-base">
        {chapterTitle}
       </h1>
       <span className="hidden shrink-0 rounded-full border border-[#74747B]/30 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1C1C1E] dark:border-white/15 dark:bg-white/10 dark:text-[#A1A1AA] md:inline">
        §{current.id}
       </span>
      </div>
     </div>

     <div className="flex shrink-0 items-center gap-2">
      <button
       type="button"
       onClick={() => setDrawerOpen(true)}
       className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563EB] bg-[#2563EB] px-3 py-1.5 font-sans text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
      >
       <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M10.75 16.82A7.462 7.462 0 0 1 15 15.5c.71 0 1.396.098 2.046.282A.75.75 0 0 0 18 15.06v-11a.75.75 0 0 0-.546-.721A9.006 9.006 0 0 0 15 3a8.963 8.963 0 0 0-4.25 1.065V16.82ZM9.25 4.065A8.963 8.963 0 0 0 5 3c-.85 0-1.673.118-2.454.339A.75.75 0 0 0 2 4.06v11a.75.75 0 0 0 .954.721A7.506 7.506 0 0 1 5 15.5c1.579 0 3.042.487 4.25 1.32V4.065Z" />
       </svg>
       <span>Formulas</span>
      </button>

      <button
       type="button"
       onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
       aria-label="Toggle light or dark mode"
       className="rounded-lg border border-[#E7E7E9] bg-white p-1.5 text-[#1C1C1E]/75 transition hover:bg-[#FAFAF8] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#232326]"
      >
       {theme === "dark" ? (
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
         <path d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2ZM10 15a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 15ZM10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM15.657 5.404a.75.75 0 1 0-1.06-1.06l-1.061 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM6.464 14.596a.75.75 0 1 0-1.06-1.06l-1.06 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM18 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 18 10ZM5 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 5 10ZM14.596 15.657a.75.75 0 0 0 1.06-1.06l-1.06-1.061a.75.75 0 1 0-1.06 1.06l1.06 1.06ZM5.404 6.464a.75.75 0 0 0 1.06-1.06l-1.06-1.06a.75.75 0 1 0-1.061 1.06l1.06 1.06Z" />
        </svg>
       ) : (
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
         <path
          fillRule="evenodd"
          d="M7.455 2.004a.75.75 0 0 1 .26.77 7 7 0 0 0 9.958 7.967.75.75 0 0 1 1.067.853A8.5 8.5 0 1 1 6.647 1.921a.75.75 0 0 1 .808.083Z"
          clipRule="evenodd"
         />
        </svg>
       )}
      </button>
     </div>
    </div>
   </header>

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
   <div className="flex min-h-0 flex-1 gap-4 p-2 sm:p-4 lg:overflow-hidden">
    {/* Desktop Glass Sidebar */}
    {sidebarOpen && (
     <aside className="glass-panel thin-scroll hidden w-64 shrink-0 flex-col overflow-y-auto p-4 lg:flex">
      {navContent}
     </aside>
    )}

    {/* Dual Frosted Glass Panes */}
    <main className="grid min-w-0 flex-1 grid-cols-1 gap-4 lg:h-full lg:grid-cols-12 lg:overflow-hidden">
     {/* Left: Theory Glass Pane */}
     <div ref={paneRef} className="glass-panel thin-scroll min-w-0 p-4 sm:p-6 lg:col-span-6 lg:h-full lg:overflow-y-auto xl:p-8">
      <div className="mx-auto max-w-2xl">
       {/* Luminous Frosted Section Header */}
       <div className="mb-8 rounded-lg border border-[#E7E7E9] bg-white p-5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
        <div className="flex flex-wrap items-center justify-between gap-2">
         <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1C1E] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#FFFFFF] shadow-xs dark:bg-[#1C1C1E]">
          Section {current.id}
         </span>
         <div className="flex flex-wrap gap-1.5">
          {current.labs.map((lab) => (
           <span
            key={lab.id}
            className="rounded-full border border-[#74747B]/30 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1C1C1E]/75 dark:border-white/15 dark:bg-white/10 dark:text-slate-300"
           >
            {lab.kind}
           </span>
          ))}
         </div>
        </div>
        <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white sm:text-[1.7rem]">
         {current.title}
        </h2>
        <p className="mt-1.5 font-sans text-sm leading-relaxed text-[#1C1C1E]/75 dark:text-slate-300">
         {current.blurb}
        </p>
       </div>

       {leftPane}

       {/* Prev / Next Glass Footer */}
       <div className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/10 pt-5 dark:border-white/10">
        {(() => {
         const prev = currentIdx > 0 ? sections[currentIdx - 1] : null;
         const next = currentIdx < sections.length - 1 ? sections[currentIdx + 1] : null;
         return (
          <>
           {prev ? (
            <button
             type="button"
             onClick={() => onSelectSection(prev.id)}
             className="rounded-lg border border-[#E7E7E9] bg-white px-3.5 py-2 font-sans text-xs font-semibold text-[#1C1C1E]/85 transition hover:bg-[#FAFAF8] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#D4D4D8] dark:hover:bg-[#232326]"
            >
             ← §{prev.id} {prev.short}
            </button>
           ) : (
            <span />
           )}
           {next ? (
            <button
             type="button"
             onClick={() => onSelectSection(next.id)}
             className="rounded-lg bg-[#1C1C1E] px-4 py-2 font-sans text-xs font-semibold text-[#FFFFFF] transition hover:brightness-110"
            >
             §{next.id} {next.short} →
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

     {/* Right: Interactive Visualizer Glass Pane */}
     <div className="glass-panel thin-scroll flex min-h-[520px] min-w-0 flex-col p-3.5 sm:p-5 lg:col-span-6 lg:h-full lg:overflow-y-auto">
      {rightPane}
     </div>
    </main>
   </div>

   <FormulaDrawer
    key={activeChapter}
    open={drawerOpen}
    onClose={() => setDrawerOpen(false)}
    activeChapter={activeChapter}
    activeSection={activeSection}
   />
  </div>
 );
}
