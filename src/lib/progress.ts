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

export interface StudyHubProgress {
  /** Leitner mastery box per flashcard id: 0 = new/again, 1 = learning, 2 = good, 3 = mastered. */
  flashcardBox?: Record<string, 0 | 1 | 2 | 3>;
  /** Selected option index per diagnostic quiz question id. */
  quizAnswers?: Record<string, number>;
  /** Fact-check table rows marked as reviewed by the user. */
  reviewedEntries?: Record<string, boolean>;
  /** A4 cheat-sheet checklist items ticked off by the user. */
  cheatSheetChecked?: Record<string, boolean>;
}

export interface ProgressState {
  section?: string;
  /** Active top-level workspace mode ("lecture" vs. "study" revision hub). */
  mode?: "lecture" | "study";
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
  /** Persisted Study Hub revision progress (flashcards, quiz, table reviews, cheat sheet). */
  study?: StudyHubProgress;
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

export function loadStudyProgress(): StudyHubProgress {
  return loadProgress().study ?? {};
}

export function saveStudyProgress(patch: Partial<StudyHubProgress>): void {
  try {
    const current = loadProgress();
    const prevStudy = current.study ?? {};
    const nextStudy: StudyHubProgress = {
      ...prevStudy,
      ...patch,
      flashcardBox: patch.flashcardBox
        ? { ...(prevStudy.flashcardBox ?? {}), ...patch.flashcardBox }
        : prevStudy.flashcardBox,
      quizAnswers: patch.quizAnswers
        ? { ...(prevStudy.quizAnswers ?? {}), ...patch.quizAnswers }
        : prevStudy.quizAnswers,
      reviewedEntries: patch.reviewedEntries
        ? { ...(prevStudy.reviewedEntries ?? {}), ...patch.reviewedEntries }
        : prevStudy.reviewedEntries,
      cheatSheetChecked: patch.cheatSheetChecked
        ? { ...(prevStudy.cheatSheetChecked ?? {}), ...patch.cheatSheetChecked }
        : prevStudy.cheatSheetChecked,
    };
    saveProgress({ study: nextStudy });
  } catch {
    /* ignore */
  }
}

export function resetStudyProgress(): void {
  try {
    const current = loadProgress();
    const { study: _removed, ...rest } = current;
    void _removed;
    localStorage.setItem(KEY, JSON.stringify(rest));
  } catch {
    /* ignore */
  }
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
