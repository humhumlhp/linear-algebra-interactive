import { describe, expect, it } from "vitest";
import { CHAPTERS_META, computeChapterProgress, computeOverallProgress, getSectionTitle } from "./courseMeta";
import type { ProgressState } from "./progress";

describe("courseMeta & progress summaries", () => {
  it("uses full chapter labels without Ch. abbreviations", () => {
    expect(CHAPTERS_META).toHaveLength(6);
    for (const ch of CHAPTERS_META) {
      expect(ch.label).toBe(`Chapter ${ch.id}`);
      expect(ch.navTitle).not.toMatch(/\bCh\./);
      expect(ch.fullTitle.length).toBeGreaterThan(5);
      expect(ch.sectionIds.length).toBeGreaterThan(0);
    }
  });

  it("summarizes empty progress cleanly for first-time visitors", () => {
    const summary = computeOverallProgress({});
    expect(summary.hasAnyProgress).toBe(false);
    expect(summary.coursePct).toBe(0);
    expect(summary.studyMasteryPct).toBe(0);
    expect(summary.completedSections).toBe(0);
    expect(summary.totalSections).toBe(33);
  });

  it("computes chapter and overall progress accurately from saved state", () => {
    const saved: ProgressState = {
      section: "4.8",
      mode: "lecture",
      lastSectionByChapter: { "4": "4.8", "2": "2.2" },
      sectionProgress: { "2.1": 1, "2.2": 0.5, "2.3": 0, "4.8": 1 },
      answers: { "c48-check": { "c48-1": true, "c48-2": false } },
      study: {
        reviewedEntries: { "fc-3p1-norm": true, "fc-3p2-lindep": true },
        flashcardBox: { "card-l3-1": 3, "card-l4-1": 2 },
        quizAnswers: { "q-l3-1": 2 },
        cheatSheetChecked: { "cs-1": true },
      },
    };

    const ch2 = computeChapterProgress(CHAPTERS_META[1], saved);
    expect(ch2.pct).toBe(50);
    expect(ch2.completedSections).toBe(1);
    expect(ch2.lastSectionId).toBe("2.2");

    const overall = computeOverallProgress(saved);
    expect(overall.hasAnyProgress).toBe(true);
    expect(overall.completedSections).toBe(2);
    expect(overall.conceptChecksAnswered).toBe(2);
    expect(overall.studyTableReviewed).toBe(2);
    expect(overall.flashcardsMastered).toBe(1);
    expect(overall.quizCorrect).toBe(1);
    expect(overall.cheatSheetDone).toBe(1);
    expect(getSectionTitle("4.8")).toContain("Row Space");
  });
});
