"use client";

import { useState } from "react";
import { EquivalenceTracker } from "@/components/EquivalenceTracker";
import { FormulaDrawer } from "@/components/ui/FormulaDrawer";
import {
  CHAPTERS_META,
  computeOverallProgress,
  getChapterMeta,
  getSectionTitle,
  type ChapterId,
} from "@/lib/courseMeta";
import type { ProgressState } from "@/lib/progress";
import { setTheme, useTheme } from "@/lib/theme";

export function HomeScreen({
  savedProgress,
  resumeSection,
  onContinue,
  onSelectChapter,
  onResetAll,
}: {
  savedProgress: ProgressState;
  resumeSection: string;
  onContinue: () => void;
  onSelectChapter: (ch: ChapterId) => void;
  onResetAll: () => void;
}) {
  const theme = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [equivOpen, setEquivOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const summary = computeOverallProgress(savedProgress);
  const resumeChapterId = (resumeSection.split(".")[0] || "3") as ChapterId;
  const resumeChapterMeta = getChapterMeta(resumeChapterId);
  const resumeSectionTitle = getSectionTitle(resumeSection);

  const resumeDestinationLabel = `${resumeChapterMeta.label}, Section ${resumeSection} — ${resumeSectionTitle}`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Clean Minimal Top Bar */}
      <header className="shrink-0 px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="glass-panel mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1A1A1A] font-mono text-xs font-bold text-white dark:bg-white dark:text-[#111113]">
              LA
            </span>
            <div className="min-w-0">
              <div className="font-display truncate text-sm font-bold tracking-tight text-[#1A1A1A] dark:text-white">
                Elementary Linear Algebra
              </div>
              <div className="truncate font-sans text-xs text-[#555555] dark:text-[#A1A1AA]">
                Anton, Rorres &amp; Kaul · 12th Edition
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setEquivOpen(true)}
              title="Open Global Equivalence Theorem Tracker"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E5E7] bg-white px-3 py-2 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:border-[#2563EB]/50 hover:bg-[#FAFAF8] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:bg-[#232326]"
            >
              <svg className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Equivalence</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E5E7] bg-white px-3 py-2 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:border-[#2563EB]/50 hover:bg-[#FAFAF8] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:bg-[#232326]"
            >
              <svg className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10.75 16.82A7.462 7.462 0 0 1 15 15.5c.71 0 1.396.098 2.046.282A.75.75 0 0 0 18 15.06v-11a.75.75 0 0 0-.546-.721A9.006 9.006 0 0 0 15 3a8.963 8.963 0 0 0-4.25 1.065V16.82ZM9.25 4.065A8.963 8.963 0 0 0 5 3c-.85 0-1.673.118-2.454.339A.75.75 0 0 0 2 4.06v11a.75.75 0 0 0 .954.721A7.506 7.506 0 0 1 5 15.5c1.579 0 3.042.487 4.25 1.32V4.065Z" />
              </svg>
              <span>Formulas</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle light or dark mode"
              title="Toggle light or dark mode"
              className="rounded-lg border border-[#E5E5E7] bg-white p-2 text-[#555555] transition-all duration-200 hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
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

      {/* Main Dashboard Content — generous 8px-grid breathing room */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-12 px-4 py-8 sm:px-8 sm:py-12">
        {/* Hero Progress Summary & Continue CTA */}
        <section className="glass-panel p-8 sm:p-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-[60ch]">
              <span className="inline-flex items-center gap-2 rounded-md border border-[#E5E5E7] bg-[#FAFAF8] px-3 py-1 font-mono text-xs font-semibold text-[#555555] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]">
                <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                {summary.hasAnyProgress ? "Your Progress Summary" : "Interactive Linear Algebra"}
              </span>

              <h1 className="font-display mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-[#1A1A1A] dark:text-white sm:text-5xl">
                {summary.hasAnyProgress ? "Welcome back." : "Master Linear Algebra."}
              </h1>

              <p className="mt-4 max-w-[60ch] text-left font-sans text-base leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
                {summary.hasAnyProgress
                  ? `You have completed ${summary.coursePct}% of the course (${summary.completedSections} of ${summary.totalSections} sections finished). Press continue to jump right back to where you left off.`
                  : "Explore interactive 2D and 3D linear algebra modules across Chapters 1 through 6, complete with formal proofs, drills, and technology labs."}
              </p>

              {/* Resume Destination Preview */}
              <div className="mt-6 rounded-xl border border-[#E5E5E7] bg-[#FAFAF8] px-4 py-4 dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#555555] dark:text-[#A1A1AA]">
                  {summary.hasAnyProgress ? "Last Active Section" : "Starting Point"}
                </div>
                <div className="mt-1 font-sans text-sm font-semibold text-[#1A1A1A] dark:text-white">
                  {resumeDestinationLabel}
                </div>
              </div>

              {/* Single High-Contrast Primary Action (10% Accent Rule) */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 font-sans text-base font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-md active:translate-y-0"
                >
                  <span>{summary.hasAnyProgress ? "Continue Course" : "Start Course"}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            {/* 3 Clean Progress Metrics */}
            <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3 lg:w-[400px] lg:shrink-0 lg:grid-cols-1">
              <div className="glass-tile p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#555555] dark:text-[#A1A1AA]">
                    Overall Progress
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#1A1A1A] dark:text-white">
                    {summary.coursePct}%
                  </span>
                </div>
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                    style={{ width: `${summary.coursePct}%` }}
                  />
                </div>
                <div className="mt-2 font-sans text-xs text-[#555555] dark:text-[#A1A1AA]">
                  {summary.completedSections} of {summary.totalSections} sections completed
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:col-span-2 lg:col-span-1">
                <div className="glass-tile p-6">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#555555] dark:text-[#A1A1AA]">
                    Chapters Started
                  </div>
                  <div className="font-display mt-2 text-3xl font-extrabold text-[#1A1A1A] dark:text-white">
                    {summary.chaptersStarted}/{CHAPTERS_META.length}
                  </div>
                  <div className="mt-1 font-sans text-xs text-[#555555] dark:text-[#A1A1AA]">
                    Active chapters
                  </div>
                </div>

                <div className="glass-tile p-6">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#555555] dark:text-[#A1A1AA]">
                    Concept Checks
                  </div>
                  <div className="font-display mt-2 text-3xl font-extrabold text-[#1A1A1A] dark:text-white">
                    {summary.conceptChecksAnswered}
                  </div>
                  <div className="mt-1 font-sans text-xs text-[#555555] dark:text-[#A1A1AA]">
                    Questions answered
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chapters 1 to 6 Progress Cards */}
        <section>
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#1A1A1A] dark:text-white">
              Interactive Chapters
            </h2>
            <span className="font-mono text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
              6 Chapters · {summary.totalSections} Sections
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CHAPTERS_META.map((ch) => {
              const chProg = summary.chapters.find((c) => c.id === ch.id)!;
              const isResumeTarget = resumeChapterId === ch.id;

              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch.id)}
                  className={`glass-panel card-interactive group flex flex-col justify-between p-6 text-left ${
                    isResumeTarget ? "ring-1 ring-[#2563EB]/60" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[#FAFAF8] px-2.5 py-1 font-mono text-xs font-bold text-[#1A1A1A] dark:bg-white/10 dark:text-white">
                        {ch.label}
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-[#1A1A1A] dark:text-white">
                        {chProg.pct >= 100 ? (
                          <span className="text-emerald-600 dark:text-emerald-400">100% ✓</span>
                        ) : (
                          `${chProg.pct}%`
                        )}
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-lg font-bold text-[#1A1A1A] transition-colors duration-200 group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-[#93C5FD]">
                      {ch.fullTitle}
                    </h3>

                    <p className="mt-2 text-left font-sans text-sm leading-[1.6] text-[#555555] dark:text-[#A1A1AA]">
                      {ch.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                        style={{ width: `${chProg.pct}%` }}
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between font-mono text-xs text-[#555555] dark:text-[#A1A1AA]">
                      <span>
                        {chProg.completedSections}/{chProg.totalSections} sections
                      </span>
                      <span className="font-semibold text-[#1A1A1A] transition-colors duration-200 group-hover:text-[#2563EB] dark:text-[#D4D4D8] dark:group-hover:text-[#93C5FD]">
                        {chProg.pct > 0
                          ? `Resume Section ${chProg.lastSectionId} →`
                          : `Start Section ${chProg.lastSectionId} →`}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Subtle Footer with Safe 2-Click Reset */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E7] pt-6 pb-8 font-sans text-xs text-[#555555] dark:border-[#2A2A2E] dark:text-[#A1A1AA]">
          <span>Progress is saved locally in your browser. Reloading inside the course keeps your place.</span>

          {summary.hasAnyProgress && (
            <div>
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-rose-600 dark:text-rose-400">Clear all saved progress?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetAll();
                    }}
                    className="rounded-md bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-700"
                  >
                    Yes, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-md border border-[#E7E7E9] px-2.5 py-1 font-semibold dark:border-[#2A2A2E]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="font-semibold text-[#74747B] transition hover:text-rose-600 dark:text-[#A1A1AA] dark:hover:text-rose-400"
                >
                  Reset All Progress
                </button>
              )}
            </div>
          )}
        </footer>
      </main>

      <FormulaDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeChapter={resumeChapterId}
        activeSection={resumeSection}
      />

      <EquivalenceTracker open={equivOpen} onClose={() => setEquivOpen(false)} />
    </div>
  );
}
