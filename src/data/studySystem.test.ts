import { describe, expect, it } from "vitest";
import katex from "katex";
import { SECTIONS_CH1 } from "./chapter1";
import { SECTIONS_CH2 } from "./chapter2";
import { SECTIONS as SECTIONS_CH3 } from "./chapter3";
import { SECTIONS_CH4 } from "./chapter4";
import { SECTIONS_CH5 } from "./chapter5";
import { SECTIONS_CH6 } from "./chapter6";
import {
  CHEAT_SHEET_ITEMS,
  EQUIVALENT_STATEMENTS,
  FACT_CHECK_ENTRIES,
  LECTURE_MAPPINGS,
  STUDY_FLASHCARDS,
  STUDY_QUIZ_QUESTIONS,
} from "./studySystem";

const VALID_SECTIONS = new Set<string>([
  ...SECTIONS_CH1.map((s) => s.id),
  ...SECTIONS_CH2.map((s) => s.id),
  ...SECTIONS_CH3.map((s) => s.id),
  ...SECTIONS_CH4.map((s) => s.id),
  ...SECTIONS_CH5.map((s) => s.id),
  ...SECTIONS_CH6.map((s) => s.id),
]);

describe("studySystem fact-checked dataset integrity", () => {
  it("has unique IDs across all tables, flashcards, quiz questions, and cheat-sheet items", () => {
    const checkUnique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);
    checkUnique(FACT_CHECK_ENTRIES.map((e) => e.id));
    checkUnique(STUDY_FLASHCARDS.map((c) => c.id));
    checkUnique(STUDY_QUIZ_QUESTIONS.map((q) => q.id));
    checkUnique(CHEAT_SHEET_ITEMS.map((i) => i.id));
  });

  it("links only to existing interactive chapter sections", () => {
    for (const entry of FACT_CHECK_ENTRIES) {
      if (entry.labSection) {
        expect(VALID_SECTIONS.has(entry.labSection), `Invalid labSection ${entry.labSection}`).toBe(true);
      }
    }
    for (const mapping of LECTURE_MAPPINGS) {
      for (const sec of mapping.labSections) {
        expect(VALID_SECTIONS.has(sec), `Invalid mapping section ${sec}`).toBe(true);
      }
    }
  });

  it("covers all four core revision buckets (L3, L4, L5, L6) in table, flashcards, and quiz", () => {
    for (const bucket of ["L3", "L4", "L5", "L6"] as const) {
      expect(FACT_CHECK_ENTRIES.some((e) => e.bucket === bucket && e.isCoreMission)).toBe(true);
      expect(STUDY_FLASHCARDS.some((c) => c.bucket === bucket)).toBe(true);
      expect(STUDY_QUIZ_QUESTIONS.some((q) => q.bucket === bucket)).toBe(true);
    }
  });

  it("has valid answer indices and non-empty explanations for every quiz question", () => {
    for (const q of STUDY_QUIZ_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(q.explanation.trim().length).toBeGreaterThan(20);
    }
  });

  it("captures the critical errata fixes and both filled blank pages", () => {
    const errors = FACT_CHECK_ENTRIES.filter((e) => e.status === "error_fixed");
    const blanks = FACT_CHECK_ENTRIES.filter((e) => e.status === "blank_filled");
    expect(errors.length).toBeGreaterThanOrEqual(6);
    expect(blanks.length).toBe(2);
    expect(EQUIVALENT_STATEMENTS.length).toBe(5);
  });

  it("renders every display and inline KaTeX formula without syntax errors", () => {
    const checkDisplay = (tex: string) => {
      expect(() => katex.renderToString(tex, { displayMode: true, throwOnError: true, strict: "ignore" })).not.toThrow();
    };
    const checkInlineText = (src: string) => {
      for (const m of src.matchAll(/\$([^$]+?)\$/g)) {
        expect(() => katex.renderToString(m[1], { displayMode: false, throwOnError: true, strict: "ignore" })).not.toThrow();
      }
    };

    for (const e of FACT_CHECK_ENTRIES) {
      checkDisplay(e.verifiedFormula);
      checkInlineText(e.notesClaim);
      checkInlineText(e.factCheckNote);
    }
    for (const c of STUDY_FLASHCARDS) {
      checkInlineText(c.front);
      if (c.backFormula) checkDisplay(c.backFormula);
      checkInlineText(c.backText);
    }
    for (const q of STUDY_QUIZ_QUESTIONS) {
      checkInlineText(q.prompt);
      for (const opt of q.options) checkInlineText(opt);
      checkInlineText(q.explanation);
    }
    for (const g of EQUIVALENT_STATEMENTS) {
      for (const st of g.statements) checkInlineText(st.text);
    }
    for (const item of CHEAT_SHEET_ITEMS) {
      checkInlineText(item.label);
      checkDisplay(item.formula);
    }
  });
});
