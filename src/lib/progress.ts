"use client";

/**
 * Client-side progress & UI preference cache (localStorage).
 * Persists active section, last visited section per chapter, per-section scroll progress (0..1),
 * visited topics, concept-check answers, and sidebar open/closed preference.
 */
const KEY = "la-progress-v2";
const LEGACY_KEY = "la-progress-v1";
const SESSION_ACTIVE_KEY = "la-session-active";

/**
 * Session-scoped flag (sessionStorage) distinguishing a fresh website visit from an in-session
 * page reload. Cleared automatically when the tab/browser closes, preserved across reloads.
 */
export function isActiveVisitSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_ACTIVE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markVisitSessionActive(): void {
  try {
    sessionStorage.setItem(SESSION_ACTIVE_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function clearVisitSessionActive(): void {
  try {
    sessionStorage.removeItem(SESSION_ACTIVE_KEY);
  } catch {
    /* ignore */
  }
}

export interface ProgressState {
  section?: string;
  /** Last opened section id for each chapter ("1".."6"). */
  lastSectionByChapter?: Record<string, string>;
  /** Maximum scroll completion ratio (0..1) reached in each section id. */
  sectionProgress?: Record<string, number>;
  /** Concept-check answers keyed by section check id. */
  answers?: Record<string, Record<string, boolean>>;
  /** Topic anchors the user has scrolled into view. */
  topics?: string[];
  /** Persisted desktop sidebar open/closed state. */
  sidebarOpen?: boolean;
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as ProgressState;
    // Migrate legacy v1 cache if present
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as ProgressState;
      localStorage.setItem(KEY, JSON.stringify(parsed));
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveProgress(patch: Partial<ProgressState>): void {
  try {
    const current = loadProgress();
    const merged: ProgressState = {
      ...current,
      ...patch,
      lastSectionByChapter: patch.lastSectionByChapter
        ? { ...(current.lastSectionByChapter ?? {}), ...patch.lastSectionByChapter }
        : current.lastSectionByChapter,
      sectionProgress: patch.sectionProgress
        ? { ...(current.sectionProgress ?? {}), ...patch.sectionProgress }
        : current.sectionProgress,
    };
    localStorage.setItem(KEY, JSON.stringify(merged));
  } catch {
    /* storage unavailable (private mode, SSR, quota) */
  }
}

export function saveSectionScroll(sectionId: string, ratio: number): Record<string, number> {
  const clamped = Math.max(0, Math.min(1, ratio));
  const current = loadProgress();
  const prev = current.sectionProgress?.[sectionId] ?? 0;
  const nextVal = Math.max(prev, clamped);
  const nextMap = { ...(current.sectionProgress ?? {}), [sectionId]: nextVal };
  if (nextVal > prev + 0.004 || (nextVal === 1 && prev < 1)) {
    saveProgress({ sectionProgress: nextMap });
  }
  return nextMap;
}

export function saveCheckAnswers(checkId: string, answers: Record<string, boolean>): void {
  try {
    const current = loadProgress();
    const merged: ProgressState = {
      ...current,
      answers: { ...(current.answers ?? {}), [checkId]: answers },
    };
    localStorage.setItem(KEY, JSON.stringify(merged));
  } catch {
    /* ignore */
  }
}

export function loadCheckAnswers(checkId: string): Record<string, boolean> {
  return loadProgress().answers?.[checkId] ?? {};
}

export function clearProgress(): void {
  try {
    const sidebarOpen = loadProgress().sidebarOpen;
    localStorage.removeItem(KEY);
    localStorage.removeItem(LEGACY_KEY);
    // Keep the user's sidebar open/closed preference when resetting study progress
    if (sidebarOpen !== undefined) {
      saveProgress({ sidebarOpen });
    }
  } catch {
    /* ignore */
  }
}
