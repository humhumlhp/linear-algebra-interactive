"use client";

import type { ReactNode } from "react";
import { CHAPTERS_META, type ChapterId } from "@/lib/courseMeta";
import { setTheme, useTheme } from "@/lib/theme";

export function ChapterNavBar({
  activeView,
  activeChapter,
  contextTitle,
  contextBadge,
  chapterProgressMap,
  studyMasteryPct = 0,
  showSidebarToggle = false,
  onToggleSidebar,
  onGoHome,
  onSelectChapter,
  onOpenStudyHub,
  onOpenFormulas,
  rightExtra,
}: {
  activeView: "lecture" | "study";
  activeChapter?: ChapterId;
  contextTitle: string;
  contextBadge?: string;
  chapterProgressMap?: Readonly<Record<ChapterId, number>>;
  studyMasteryPct?: number;
  showSidebarToggle?: boolean;
  onToggleSidebar?: () => void;
  onGoHome: () => void;
  onSelectChapter: (ch: ChapterId) => void;
  onOpenStudyHub: () => void;
  onOpenFormulas: () => void;
  rightExtra?: ReactNode;
}) {
  const theme = useTheme();

  return (
    <header className="z-30 shrink-0 px-2 pt-2 sm:px-4 sm:pt-3">
      <div className="glass-panel overflow-hidden">
        {/* Tier 1: Brand / Home, Current Context & Global Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E7E9] px-3 py-2 dark:border-[#2A2A2E] sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            {showSidebarToggle && onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                aria-label="Toggle section sidebar"
                title="Toggle section sidebar"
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
            )}

            <button
              type="button"
              onClick={onGoHome}
              title="Return to Home & Progress Overview"
              className="group inline-flex shrink-0 items-center gap-2 rounded-lg border border-transparent px-2 py-1 text-left transition hover:border-[#E7E7E9] hover:bg-[#FAFAF8] dark:hover:border-[#2A2A2E] dark:hover:bg-[#232326]"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1C1C1E] text-white transition group-hover:bg-[#2563EB] dark:bg-white dark:text-[#111113] dark:group-hover:bg-[#2563EB] dark:group-hover:text-white">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6H3a1 1 0 0 1-.707-1.707l7-7Z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <span className="font-display text-xs font-bold tracking-tight text-[#1C1C1E] dark:text-white sm:text-sm">
                Linear Algebra
              </span>
            </button>

            <span className="hidden text-[#74747B]/40 sm:inline" aria-hidden="true">
              /
            </span>

            <div className="hidden min-w-0 items-center gap-2 sm:flex">
              <h1 className="font-display truncate text-xs font-bold tracking-tight text-[#1C1C1E]/85 dark:text-[#E4E4E7] sm:text-sm">
                {contextTitle}
              </h1>
              {contextBadge && (
                <span className="shrink-0 rounded-full border border-[#E7E7E9] bg-[#FAFAF8] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]">
                  {contextBadge}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {rightExtra}

            <button
              type="button"
              onClick={onOpenFormulas}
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

        {/* Tier 2: Full-Label Architectural Chapter Navigation Bar */}
        <nav
          aria-label="Course chapters and Revision Hub"
          className="thin-scroll flex items-stretch divide-x divide-[#E7E7E9] overflow-x-auto bg-[#FAFAF8] dark:divide-[#2A2A2E] dark:bg-[#141417]"
        >
          {CHAPTERS_META.map((ch) => {
            const isActive = activeView === "lecture" && activeChapter === ch.id;
            const pct = chapterProgressMap?.[ch.id] ?? 0;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                title={`${ch.label} — ${ch.fullTitle} (${pct}% complete)`}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex min-w-[144px] flex-1 flex-col justify-between px-3 py-2 text-left transition ${
                  isActive
                    ? "bg-white text-[#1C1C1E] dark:bg-[#1E1E22] dark:text-white"
                    : "text-[#74747B] hover:bg-white/70 hover:text-[#1C1C1E] dark:text-[#A1A1AA] dark:hover:bg-[#1B1B1F] dark:hover:text-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      isActive
                        ? "text-[#1C1C1E] dark:text-white"
                        : "text-[#74747B] group-hover:text-[#1C1C1E] dark:text-[#A1A1AA] dark:group-hover:text-white"
                    }`}
                  >
                    {ch.label}
                  </span>
                  {pct >= 100 ? (
                    <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      ✓
                    </span>
                  ) : pct > 0 ? (
                    <span className="font-mono text-[10px] font-semibold tabular-nums text-[#74747B] dark:text-[#A1A1AA]">
                      {pct}%
                    </span>
                  ) : null}
                </div>

                <span className="mt-0.5 truncate font-sans text-xs font-semibold leading-tight">
                  {ch.navTitle}
                </span>

                {/* Subtle bottom progress & active indicator */}
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-transparent">
                  {isActive ? (
                    <span className="block h-full w-full bg-[#1C1C1E] dark:bg-white" />
                  ) : pct > 0 ? (
                    <span
                      className="block h-full bg-emerald-500/65 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  ) : null}
                </span>
              </button>
            );
          })}

          {/* Dedicated Revision Hub Tab */}
          <button
            type="button"
            onClick={onOpenStudyHub}
            title="Revision Hub — Fact-Checked Study System for Lectures 3 to 6"
            aria-current={activeView === "study" ? "page" : undefined}
            className={`group relative flex min-w-[152px] flex-1 flex-col justify-between px-3 py-2 text-left transition ${
              activeView === "study"
                ? "bg-[#2563EB]/10 text-[#1D4ED8] dark:bg-[#2563EB]/20 dark:text-[#93C5FD]"
                : "text-[#2563EB] hover:bg-[#2563EB]/5 dark:text-[#93C5FD] dark:hover:bg-[#2563EB]/10"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">
                Study System
              </span>
              {studyMasteryPct > 0 && (
                <span className="font-mono text-[10px] font-bold tabular-nums">
                  {studyMasteryPct}%
                </span>
              )}
            </div>
            <span className="mt-0.5 truncate font-sans text-xs font-bold leading-tight">
              Revision Hub
            </span>
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-transparent">
              {activeView === "study" ? (
                <span className="block h-full w-full bg-[#2563EB] dark:bg-[#60A5FA]" />
              ) : studyMasteryPct > 0 ? (
                <span
                  className="block h-full bg-[#2563EB]/55 transition-all"
                  style={{ width: `${studyMasteryPct}%` }}
                />
              ) : null}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
