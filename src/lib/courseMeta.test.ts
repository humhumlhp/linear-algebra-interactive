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
    expect(summary.chaptersStarted).toBe(0);
    expect(summary.completedSections).toBe(0);
    expect(summary.totalSections).toBe(33);
  });

  it("computes chapter and overall progress accurately from saved state", () => {
    const saved: ProgressState = {
      section: "4.8",
      lastSectionByChapter: { "4": "4.8", "2": "2.2" },
      sectionProgress: { "2.1": 1, "2.2": 0.5, "2.3": 0, "4.8": 1 },
      answers: { "c48-check": { "c48-1": true, "c48-2": false } },
    };

    const ch2 = computeChapterProgress(CHAPTERS_META[1], saved);
    expect(ch2.pct).toBe(50);
    expect(ch2.completedSections).toBe(1);
    expect(ch2.lastSectionId).toBe("2.2");

    const overall = computeOverallProgress(saved);
    expect(overall.hasAnyProgress).toBe(true);
    expect(overall.completedSections).toBe(2);
    expect(overall.chaptersStarted).toBe(2);
    expect(overall.conceptChecksAnswered).toBe(2);
    expect(getSectionTitle("4.8")).toContain("Row Space");
  });
});
