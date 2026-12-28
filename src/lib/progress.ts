"use client";

/** Client-side progress store (localStorage). Versioned key so stale shapes never
 * leak in: anything not written under this exact key is treated as absent. */
const KEY = "la-progress-v1";

export interface ProgressState {
  section?: string;
  answers?: Record<string, Record<string, boolean>>;
  /** Topic anchors the user has visited (used for sub-section progress). */
  topics?: string[];
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ProgressState) : {};
  } catch {
    return {};
  }
}

export function saveProgress(patch: Partial<ProgressState>): void {
  try {
    const current = loadProgress();
    const merged = { ...current, ...patch };
    localStorage.setItem(KEY, JSON.stringify(merged));
  } catch {
    /* storage unavailable (private mode, SSR, quota) — progress simply won't persist */
  }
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
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}