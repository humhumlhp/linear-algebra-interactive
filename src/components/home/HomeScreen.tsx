"use client";

import { useState } from "react";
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
  resumeMode,
  resumeSection,
  onContinue,
  onSelectChapter,
  onOpenStudyHub,
  onResetAll,
}: {
  savedProgress: ProgressState;
  resumeMode: "lecture" | "study";
  resumeSection: string;
  onContinue: () => void;
  onSelectChapter: (ch: ChapterId) => void;
  onOpenStudyHub: () => void;
  onResetAll: () => void;
}) {
  const theme = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const summary = computeOverallProgress(savedProgress);
  const resumeChapterId = (resumeSection.split(".")[0] || "3") as ChapterId;
  const resumeChapterMeta = getChapterMeta(resumeChapterId);
  const resumeSectionTitle = getSectionTitle(resumeSection);

  const resumeDestinationLabel =
    resumeMode === "study"
      ? "Revision Hub — Fact-Checked Study System (Lectures 3 to 6)"
      : `${resumeChapterMeta.label}, Section ${resumeSection} — ${resumeSectionTitle}`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Clean Minimal Top Bar */}
      <header className="shrink-0 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="glass-panel mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1C1C1E] font-mono text-xs font-bold text-white dark:bg-white dark:text-[#111113]">
              LA
            </span>
            <div className="min-w-0">
              <div className="font-display truncate text-sm font-bold tracking-tight text-[#1C1C1E] dark:text-white">
                Elementary Linear Algebra
              </div>
              <div className="truncate font-sans text-[11px] text-[#74747B] dark:text-[#A1A1AA]">
                Anton, Rorres &amp; Kaul · 12th Edition · Interactive Course
              </div>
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
              title="Toggle light or dark mode"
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

      {/* Main Dashboard Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-3 py-6 sm:px-6">
        {/* Hero Progress Summary & Continue CTA */}
        <section className="glass-panel p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E7E7E9] bg-[#FAFAF8] px-3 py-1 font-mono text-[11px] font-semibold text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                {summary.hasAnyProgress ? "Your Progress Summary" : "Ready to Begin"}
              </span>

              <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white sm:text-4xl">
                {summary.hasAnyProgress ? "Welcome back." : "Welcome to Linear Algebra."}
              </h1>

              <p className="mt-2 font-sans text-sm leading-relaxed text-[#74747B] dark:text-[#A1A1AA]">
                {summary.hasAnyProgress
                  ? `You have completed ${summary.coursePct}% of the interactive chapters and ${summary.studyMasteryPct}% of the Revision Hub. Pick up right where you left off below.`
                  : "Explore interactive 2D and 3D linear algebra labs across Chapters 1 through 6, or drill with the fact-checked Revision Hub for Lectures 3 to 6."}
              </p>

              {/* Resume Destination Preview */}
              <div className="mt-4 rounded-lg border border-[#E7E7E9] bg-[#FAFAF8] px-3.5 py-2.5 dark:border-[#2A2A2E] dark:bg-[#111113]">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#74747B]">
                  {summary.hasAnyProgress ? "Last Active Location" : "Recommended Starting Point"}
                </div>
                <div className="mt-0.5 font-sans text-xs font-semibold text-[#1C1C1E] dark:text-white sm:text-sm">
                  {resumeDestinationLabel}
                </div>
              </div>

              {/* Primary & Secondary Actions */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1C1C1E] px-5 py-3 font-sans text-sm font-semibold text-white transition hover:bg-[#2563EB] dark:bg-white dark:text-[#111113] dark:hover:bg-[#2563EB] dark:hover:text-white"
                >
                  <span>{summary.hasAnyProgress ? "Continue Course" : "Start Course"}</span>
                  <span aria-hidden="true">→</span>
                </button>

                {resumeMode === "lecture" ? (
                  <button
                    type="button"
                    onClick={onOpenStudyHub}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#2563EB]/40 bg-[#2563EB]/10 px-4 py-3 font-sans text-sm font-semibold text-[#1D4ED8] transition hover:bg-[#2563EB]/15 dark:text-[#93C5FD]"
                  >
                    <span>Open Revision Hub</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectChapter(resumeChapterId)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E7E7E9] bg-white px-4 py-3 font-sans text-sm font-semibold text-[#1C1C1E] transition hover:border-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white dark:hover:border-white"
                  >
                    <span>Open {resumeChapterMeta.label}</span>
                  </button>
                )}
              </div>
            </div>

            {/* 4 Progress Summary Metrics */}
            <div className="grid w-full grid-cols-2 gap-3 lg:w-[420px] lg:shrink-0">
              <div className="glass-tile p-4">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#74747B]">
                  Course Reading
                </div>
                <div className="font-display mt-1.5 text-2xl font-extrabold text-[#1C1C1E] dark:text-white">
                  {summary.coursePct}%
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all"
                    style={{ width: `${summary.coursePct}%` }}
                  />
                </div>
                <div className="mt-1.5 font-sans text-[11px] text-[#74747B] dark:text-[#A1A1AA]">
                  {summary.completedSections} of {summary.totalSections} sections finished
                </div>
              </div>

              <div className="glass-tile p-4">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#74747B]">
                  Concept Checks
                </div>
                <div className="font-display mt-1.5 text-2xl font-extrabold text-[#1C1C1E] dark:text-white">
                  {summary.conceptChecksAnswered}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all"
                    style={{ width: `${Math.min(100, Math.round((summary.conceptChecksAnswered / 60) * 100))}%` }}
                  />
                </div>
                <div className="mt-1.5 font-sans text-[11px] text-[#74747B] dark:text-[#A1A1AA]">
                  True / False checks answered
                </div>
              </div>

              <div className="glass-tile p-4">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#74747B]">
                  Flashcards Mastered
                </div>
                <div className="font-display mt-1.5 text-2xl font-extrabold text-[#1C1C1E] dark:text-white">
                  {summary.flashcardsMastered}/{summary.flashcardsTotal}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all"
                    style={{
                      width: `${Math.round((summary.flashcardsMastered / summary.flashcardsTotal) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-1.5 font-sans text-[11px] text-[#74747B] dark:text-[#A1A1AA]">
                  Leitner Box 3 (Lectures 3–6)
                </div>
              </div>

              <div className="glass-tile p-4">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#74747B]">
                  Exam Simulator
                </div>
                <div className="font-display mt-1.5 text-2xl font-extrabold text-[#1C1C1E] dark:text-white">
                  {summary.quizCorrect}/{summary.quizTotal}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all"
                    style={{ width: `${Math.round((summary.quizCorrect / summary.quizTotal) * 100)}%` }}
                  />
                </div>
                <div className="mt-1.5 font-sans text-[11px] text-[#74747B] dark:text-[#A1A1AA]">
                  {summary.quizAnswered > 0
                    ? `${summary.quizAnswered} attempted so far`
                    : "Diagnostic ready"}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Revision Hub Spotlight Banner */}
        <section className="glass-panel border-l-4 border-l-[#2563EB] p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                  Study System
                </span>
                <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD]">
                  {summary.studyMasteryPct}% Mastery
                </span>
              </div>
              <h2 className="font-display mt-2 text-lg font-bold text-[#1C1C1E] dark:text-white">
                Revision Hub — Fact-Checked Notes for Lectures 3 to 6
              </h2>
              <p className="mt-1 font-sans text-xs leading-relaxed text-[#74747B] dark:text-[#A1A1AA]">
                Includes the complete textbook-verified comparison table, 7 fixed errata, both filled blank pages
                (Change of Basis &amp; Nonstandard Bases), spaced flashcards, and the Q2–Q4 exam simulator.
              </p>
              <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] text-[#74747B] dark:text-[#A1A1AA]">
                <span className="rounded bg-[#FAFAF8] px-2 py-0.5 dark:bg-white/10">
                  Table Reviewed: {summary.studyTableReviewed}/{summary.studyTableCoreTotal}
                </span>
                <span className="rounded bg-[#FAFAF8] px-2 py-0.5 dark:bg-white/10">
                  Flashcards: {summary.flashcardsMastered}/{summary.flashcardsTotal}
                </span>
                <span className="rounded bg-[#FAFAF8] px-2 py-0.5 dark:bg-white/10">
                  Quiz: {summary.quizCorrect}/{summary.quizTotal}
                </span>
                <span className="rounded bg-[#FAFAF8] px-2 py-0.5 dark:bg-white/10">
                  Cheat Sheet: {summary.cheatSheetDone}/{summary.cheatSheetTotal}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenStudyHub}
              className="shrink-0 rounded-lg bg-[#2563EB] px-4 py-2.5 font-sans text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              Enter Revision Hub →
            </button>
          </div>
        </section>

        {/* Chapters 1 to 6 Progress Cards */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold tracking-tight text-[#1C1C1E] dark:text-white">
              Interactive Chapters
            </h2>
            <span className="font-mono text-xs text-[#74747B] dark:text-[#A1A1AA]">
              6 Chapters · {summary.totalSections} Sections
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {CHAPTERS_META.map((ch) => {
              const chProg = summary.chapters.find((c) => c.id === ch.id)!;
              const isResumeTarget = resumeMode === "lecture" && resumeChapterId === ch.id;

              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch.id)}
                  className={`glass-panel group flex flex-col justify-between p-4 text-left transition hover:border-[#2563EB]/60 ${
                    isResumeTarget ? "ring-1 ring-[#1C1C1E] dark:ring-white/40" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#FAFAF8] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1C1C1E] dark:bg-white/10 dark:text-white">
                        {ch.label}
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-[#1C1C1E] dark:text-white">
                        {chProg.pct >= 100 ? (
                          <span className="text-emerald-600 dark:text-emerald-400">100% ✓</span>
                        ) : (
                          `${chProg.pct}%`
                        )}
                      </span>
                    </div>

                    <h3 className="font-display mt-2.5 text-base font-bold text-[#1C1C1E] transition group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-[#93C5FD]">
                      {ch.fullTitle}
                    </h3>

                    <p className="mt-1 font-sans text-xs leading-relaxed text-[#74747B] dark:text-[#A1A1AA]">
                      {ch.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#10B981] transition-all"
                        style={{ width: `${chProg.pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#74747B] dark:text-[#A1A1AA]">
                      <span>
                        {chProg.completedSections}/{chProg.totalSections} sections
                      </span>
                      <span className="font-semibold text-[#1C1C1E]/80 group-hover:text-[#2563EB] dark:text-[#D4D4D8] dark:group-hover:text-[#93C5FD]">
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
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E7E9] pt-4 pb-6 font-sans text-xs text-[#74747B] dark:border-[#2A2A2E] dark:text-[#A1A1AA]">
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
    </div>
  );
}
