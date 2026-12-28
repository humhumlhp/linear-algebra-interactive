import { SECTIONS_CH1 } from "@/data/chapter1";
import { SECTIONS_CH2 } from "@/data/chapter2";
import { SECTIONS as SECTIONS_CH3 } from "@/data/chapter3";
import { SECTIONS_CH4 } from "@/data/chapter4";
import { SECTIONS_CH5 } from "@/data/chapter5";
import { SECTIONS_CH6 } from "@/data/chapter6";
import {
  CHEAT_SHEET_ITEMS,
  FACT_CHECK_ENTRIES,
  STUDY_FLASHCARDS,
  STUDY_QUIZ_QUESTIONS,
} from "@/data/studySystem";
import type { ProgressState } from "./progress";

export type ChapterId = "1" | "2" | "3" | "4" | "5" | "6";

export interface ChapterOverviewMeta {
  readonly id: ChapterId;
  readonly label: string;
  readonly fullTitle: string;
  readonly navTitle: string;
  readonly description: string;
  readonly sectionIds: readonly string[];
  readonly sectionTitles: Readonly<Record<string, string>>;
}

function toTitleMap(items: readonly { readonly id: string; readonly title: string }[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const item of items) map[item.id] = item.title;
  return map;
}

export const CHAPTERS_META: readonly ChapterOverviewMeta[] = [
  {
    id: "1",
    label: "Chapter 1",
    fullTitle: "Linear Systems & Matrices",
    navTitle: "Linear Systems",
    description: "Gaussian elimination, matrix algebra, elementary matrices, inverses, and matrix transformations.",
    sectionIds: SECTIONS_CH1.map((s) => s.id),
    sectionTitles: toTitleMap(SECTIONS_CH1),
  },
  {
    id: "2",
    label: "Chapter 2",
    fullTitle: "Determinants",
    navTitle: "Determinants",
    description: "Cofactor expansion, row reduction for determinants, adjoint inverses, and Cramer's Rule.",
    sectionIds: SECTIONS_CH2.map((s) => s.id),
    sectionTitles: toTitleMap(SECTIONS_CH2),
  },
  {
    id: "3",
    label: "Chapter 3",
    fullTitle: "Euclidean Vector Spaces",
    navTitle: "Euclidean Spaces",
    description: "Vectors in Rⁿ, norms, dot products, projections, geometry of systems, and cross products.",
    sectionIds: SECTIONS_CH3.map((s) => s.id),
    sectionTitles: toTitleMap(SECTIONS_CH3),
  },
  {
    id: "4",
    label: "Chapter 4",
    fullTitle: "General Vector Spaces",
    navTitle: "Vector Spaces",
    description: "Subspaces, span, linear independence, coordinates, change of basis, rank, nullity, and 4 spaces.",
    sectionIds: SECTIONS_CH4.map((s) => s.id),
    sectionTitles: toTitleMap(SECTIONS_CH4),
  },
  {
    id: "5",
    label: "Chapter 5",
    fullTitle: "Eigenvalues & Eigenvectors",
    navTitle: "Eigenvalues",
    description: "Characteristic polynomials, diagonalization, complex eigenpairs, ODE systems, and Markov chains.",
    sectionIds: SECTIONS_CH5.map((s) => s.id),
    sectionTitles: toTitleMap(SECTIONS_CH5),
  },
  {
    id: "6",
    label: "Chapter 6",
    fullTitle: "Inner Product Spaces",
    navTitle: "Inner Products",
    description: "General inner products, orthogonality, Gram–Schmidt, QR-decomposition, least squares, and Fourier.",
    sectionIds: SECTIONS_CH6.map((s) => s.id),
    sectionTitles: toTitleMap(SECTIONS_CH6),
  },
];

export function getChapterMeta(id: ChapterId): ChapterOverviewMeta {
  return CHAPTERS_META.find((c) => c.id === id) ?? CHAPTERS_META[0];
}

export function getSectionTitle(sectionId: string): string {
  for (const ch of CHAPTERS_META) {
    if (sectionId in ch.sectionTitles) return ch.sectionTitles[sectionId];
  }
  return `Section ${sectionId}`;
}

export interface ChapterProgressSummary {
  readonly id: ChapterId;
  readonly pct: number;
  readonly completedSections: number;
  readonly totalSections: number;
  readonly lastSectionId: string;
}

export function computeChapterProgress(
  chapter: ChapterOverviewMeta,
  saved: ProgressState,
): ChapterProgressSummary {
  const sp = saved.sectionProgress ?? {};
  const total = chapter.sectionIds.length;
  const sum = chapter.sectionIds.reduce((acc, id) => acc + (sp[id] ?? 0), 0);
  const completedSections = chapter.sectionIds.filter((id) => (sp[id] ?? 0) >= 0.99).length;
  const pct = total > 0 ? Math.min(100, Math.round((sum / total) * 100)) : 0;
  const savedLast = saved.lastSectionByChapter?.[chapter.id];
  const lastSectionId =
    savedLast && chapter.sectionIds.includes(savedLast) ? savedLast : chapter.sectionIds[0];

  return {
    id: chapter.id,
    pct,
    completedSections,
    totalSections: total,
    lastSectionId,
  };
}

export interface OverallProgressSummary {
  readonly chapters: readonly ChapterProgressSummary[];
  readonly totalSections: number;
  readonly completedSections: number;
  readonly coursePct: number;
  readonly conceptChecksAnswered: number;
  readonly studyTableReviewed: number;
  readonly studyTableCoreTotal: number;
  readonly flashcardsMastered: number;
  readonly flashcardsTotal: number;
  readonly quizCorrect: number;
  readonly quizAnswered: number;
  readonly quizTotal: number;
  readonly cheatSheetDone: number;
  readonly cheatSheetTotal: number;
  readonly studyMasteryPct: number;
  readonly hasAnyProgress: boolean;
}

export function computeOverallProgress(saved: ProgressState): OverallProgressSummary {
  const chapters = CHAPTERS_META.map((c) => computeChapterProgress(c, saved));
  const totalSections = chapters.reduce((acc, c) => acc + c.totalSections, 0);
  const completedSections = chapters.reduce((acc, c) => acc + c.completedSections, 0);
  const sp = saved.sectionProgress ?? {};
  const allSectionIds = CHAPTERS_META.flatMap((c) => c.sectionIds);
  const rawCourseSum = allSectionIds.reduce((acc, id) => acc + (sp[id] ?? 0), 0);
  const coursePct = totalSections > 0 ? Math.min(100, Math.round((rawCourseSum / totalSections) * 100)) : 0;

  let conceptChecksAnswered = 0;
  if (saved.answers) {
    for (const sectionAnswers of Object.values(saved.answers)) {
      conceptChecksAnswered += Object.keys(sectionAnswers).length;
    }
  }

  const study = saved.study ?? {};
  const coreEntries = FACT_CHECK_ENTRIES.filter((e) => e.isCoreMission);
  const studyTableReviewed = coreEntries.filter((e) => study.reviewedEntries?.[e.id]).length;
  const flashcardsMastered = STUDY_FLASHCARDS.filter((c) => (study.flashcardBox?.[c.id] ?? 0) === 3).length;
  const quizCorrect = STUDY_QUIZ_QUESTIONS.filter((q) => study.quizAnswers?.[q.id] === q.correctIndex).length;
  const quizAnswered = STUDY_QUIZ_QUESTIONS.filter((q) => study.quizAnswers?.[q.id] !== undefined).length;
  const cheatSheetDone = CHEAT_SHEET_ITEMS.filter((i) => study.cheatSheetChecked?.[i.id]).length;

  const studyTotalUnits = coreEntries.length + STUDY_FLASHCARDS.length + STUDY_QUIZ_QUESTIONS.length + CHEAT_SHEET_ITEMS.length;
  const studyDoneUnits = studyTableReviewed + flashcardsMastered + quizCorrect + cheatSheetDone;
  const studyMasteryPct = studyTotalUnits > 0 ? Math.min(100, Math.round((studyDoneUnits / studyTotalUnits) * 100)) : 0;

  const hasAnyProgress =
    rawCourseSum > 0 ||
    conceptChecksAnswered > 0 ||
    studyTableReviewed > 0 ||
    flashcardsMastered > 0 ||
    quizAnswered > 0 ||
    cheatSheetDone > 0 ||
    Boolean(saved.section);

  return {
    chapters,
    totalSections,
    completedSections,
    coursePct,
    conceptChecksAnswered,
    studyTableReviewed,
    studyTableCoreTotal: coreEntries.length,
    flashcardsMastered,
    flashcardsTotal: STUDY_FLASHCARDS.length,
    quizCorrect,
    quizAnswered,
    quizTotal: STUDY_QUIZ_QUESTIONS.length,
    cheatSheetDone,
    cheatSheetTotal: CHEAT_SHEET_ITEMS.length,
    studyMasteryPct,
    hasAnyProgress,
  };
}
