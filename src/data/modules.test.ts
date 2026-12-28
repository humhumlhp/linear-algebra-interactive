import { describe, expect, it } from "vitest";
import katex from "katex";
import { ANNOTATED_PROOFS, PARSONS_PROOFS } from "./proofs";
import { CH1_MATRIX_EQUATIONS, CH1_PARAM_SYSTEMS, TRUE_FALSE_DECK } from "./exercises";
import { TECH_LABS } from "./techLabs";

function assertInlineKatex(src: string) {
  for (const m of src.matchAll(/\$([^$]+?)\$/g)) {
    expect(
      () => katex.renderToString(m[1], { displayMode: false, throwOnError: true, strict: "ignore" }),
      `Inline KaTeX error in: ${m[1]}`,
    ).not.toThrow();
  }
}

function assertDisplayKatex(tex: string) {
  expect(
    () => katex.renderToString(tex, { displayMode: true, throwOnError: true, strict: "ignore" }),
    `Display KaTeX error in: ${tex}`,
  ).not.toThrow();
}

describe("Proofs, Practice & Technology Labs data integrity", () => {
  it("covers all 6 chapters across annotated proofs, Parsons problems, and True/False items", () => {
    for (const ch of ["1", "2", "3", "4", "5", "6"] as const) {
      expect(ANNOTATED_PROOFS.some((p) => p.chapter === ch)).toBe(true);
      expect(PARSONS_PROOFS.some((p) => p.chapter === ch)).toBe(true);
      expect(TRUE_FALSE_DECK.some((t) => t.chapter === ch)).toBe(true);
    }
    expect(TECH_LABS).toHaveLength(4);
  });

  it("has valid Parsons solution orders and distractors", () => {
    for (const ex of PARSONS_PROOFS) {
      const stepIds = new Set(ex.steps.map((s) => s.id));
      for (const sid of ex.solutionOrder) {
        expect(stepIds.has(sid)).toBe(true);
        const step = ex.steps.find((s) => s.id === sid)!;
        expect(step.isDistractor).not.toBe(true);
      }
      expect(ex.steps.some((s) => s.isDistractor)).toBe(true);
    }
  });

  it("parses every display and inline KaTeX expression cleanly", () => {
    for (const p of ANNOTATED_PROOFS) {
      assertInlineKatex(p.title);
      assertInlineKatex(p.hypothesis);
      assertInlineKatex(p.conclusion);
      for (const s of p.steps) {
        assertInlineKatex(s.statement);
        if (s.tex) assertDisplayKatex(s.tex);
        for (const t of s.tags) assertInlineKatex(t.detail);
      }
    }
    for (const p of PARSONS_PROOFS) {
      assertInlineKatex(p.title);
      assertInlineKatex(p.goal);
      for (const s of p.steps) {
        assertInlineKatex(s.text);
        if (s.tex) assertDisplayKatex(s.tex);
        if (s.distractorReason) assertInlineKatex(s.distractorReason);
      }
    }
    for (const tf of TRUE_FALSE_DECK) {
      assertInlineKatex(tf.statement);
      assertInlineKatex(tf.takeaway);
      expect(tf.correctJustificationIndex).toBeGreaterThanOrEqual(0);
      expect(tf.correctJustificationIndex).toBeLessThan(tf.justifications.length);
      for (const j of tf.justifications) assertInlineKatex(j);
    }
    for (const eq of CH1_MATRIX_EQUATIONS) {
      assertDisplayKatex(eq.equation);
      assertDisplayKatex(eq.solutionTex);
      for (const opt of eq.options) assertDisplayKatex(opt);
    }
    for (const ps of CH1_PARAM_SYSTEMS) {
      assertDisplayKatex(ps.systemTex);
      assertDisplayKatex(ps.rrefTex);
    }
  });
});
