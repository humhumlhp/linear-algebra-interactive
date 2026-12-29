"use client";

import { CHAPTERS_META, type ChapterId } from "@/lib/courseMeta";
import { setTheme, useTheme } from "@/lib/theme";

export function ChapterNavBar({
  activeChapter,
  contextTitle,
  contextBadge,
  chapterProgressMap,
  showSidebarToggle = false,
  onToggleSidebar,
  onGoHome,
  onSelectChapter,
  onOpenEquivalence,
  onOpenFormulas,
}: {
  activeChapter: ChapterId;
  contextTitle: string;
  contextBadge?: string;
  chapterProgressMap?: Readonly<Record<ChapterId, number>>;
  showSidebarToggle?: boolean;
  onToggleSidebar?: () => void;
  onGoHome: () => void;
  onSelectChapter: (ch: ChapterId) => void;
  onOpenEquivalence: () => void;
  onOpenFormulas: () => void;
}) {
  const theme = useTheme();

  return (
    <header className="z-30 shrink-0 px-4 pt-4 sm:px-6">
      <div className="glass-panel overflow-hidden">
        {/* Tier 1: Brand / Home, Current Context & Global Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E7] px-4 py-3 dark:border-[#2A2A2E] sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {showSidebarToggle && onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                aria-label="Toggle section sidebar"
                title="Toggle section sidebar"
                className="shrink-0 rounded-lg border border-[#E5E5E7] bg-white p-2 text-[#555555] transition-all duration-200 hover:bg-[#FAFAF8] hover:text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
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
              className="group inline-flex shrink-0 items-center gap-2 rounded-lg border border-transparent px-2 py-1 text-left transition-all duration-200 hover:border-[#E5E5E7] hover:bg-[#FAFAF8] dark:hover:border-[#2A2A2E] dark:hover:bg-[#232326]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#1A1A1A] text-white transition-colors duration-200 group-hover:bg-[#2563EB] dark:bg-white dark:text-[#111113] dark:group-hover:bg-[#2563EB] dark:group-hover:text-white">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6H3a1 1 0 0 1-.707-1.707l7-7Z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <span className="font-display text-sm font-bold tracking-tight text-[#1A1A1A] dark:text-white">
                Linear Algebra
              </span>
            </button>

            <span className="hidden text-[#555555]/40 sm:inline" aria-hidden="true">
              /
            </span>

            <div className="hidden min-w-0 items-center gap-2 sm:flex">
              <h1 className="font-display truncate text-sm font-bold tracking-tight text-[#555555] dark:text-[#D4D4D8]">
                {contextTitle}
              </h1>
              {contextBadge && (
                <span className="shrink-0 rounded-md border border-[#E5E5E7] bg-[#FAFAF8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1A1A1A] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8]">
                  {contextBadge}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenEquivalence}
              title="Open Global Equivalence Theorem Tracker (Theorems 1.5.3 → 6.4.5)"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E5E7] bg-white px-3 py-2 font-sans text-xs font-semibold text-[#1A1A1A] transition-all duration-200 hover:border-[#2563EB]/50 hover:bg-[#FAFAF8] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-[#60A5FA]/50 dark:hover:bg-[#232326] dark:hover:text-[#93C5FD]"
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
              onClick={onOpenFormulas}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 font-sans text-xs font-semibold text-white transition-all duration-200 hover:bg-[#1D4ED8] hover:shadow-sm active:scale-[0.98]"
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

        {/* Tier 2: Full-Label Architectural Chapter Navigation Bar */}
        <nav
          aria-label="Course chapters"
          className="thin-scroll flex items-stretch divide-x divide-[#E5E5E7] overflow-x-auto bg-[#FAFAF8] dark:divide-[#2A2A2E] dark:bg-[#141417]"
        >
          {CHAPTERS_META.map((ch) => {
            const isActive = activeChapter === ch.id;
            const pct = chapterProgressMap?.[ch.id] ?? 0;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                title={`${ch.label} — ${ch.fullTitle} (${pct}% complete)`}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex min-w-[160px] flex-1 flex-col justify-between px-4 py-3 text-left transition-all duration-200 ${
                  isActive
                    ? "bg-white text-[#1A1A1A] dark:bg-[#1E1E22] dark:text-white"
                    : "text-[#555555] hover:bg-white/75 hover:text-[#1A1A1A] dark:text-[#A1A1AA] dark:hover:bg-[#1B1B1F] dark:hover:text-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      isActive
                        ? "text-[#2563EB] dark:text-[#60A5FA]"
                        : "text-[#555555] group-hover:text-[#1A1A1A] dark:text-[#A1A1AA] dark:group-hover:text-white"
                    }`}
                  >
                    {ch.label}
                  </span>
                  {pct >= 100 ? (
                    <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      ✓
                    </span>
                  ) : pct > 0 ? (
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-[#555555] dark:text-[#A1A1AA]">
                      {pct}%
                    </span>
                  ) : null}
                </div>

                <span className="mt-1 truncate font-sans text-xs font-semibold leading-snug">
                  {ch.navTitle}
                </span>

                {/* Subtle bottom progress & single-accent active indicator */}
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-transparent">
                  {isActive ? (
                    <span className="block h-full w-full bg-[#2563EB] dark:bg-[#60A5FA]" />
                  ) : pct > 0 ? (
                    <span
                      className="block h-full bg-emerald-500/65 transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
