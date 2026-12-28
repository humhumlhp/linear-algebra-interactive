"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Inline, Tex } from "@/components/math/Tex";
import { ChapterNavBar } from "@/components/ui/ChapterNavBar";
import { FormulaDrawer, type ChapterId } from "@/components/ui/FormulaDrawer";
import {
  CHEAT_SHEET_ITEMS,
  EQUIVALENT_STATEMENTS,
  FACT_CHECK_ENTRIES,
  LECTURE_MAPPINGS,
  STUDY_FLASHCARDS,
  STUDY_QUIZ_QUESTIONS,
  type CoreLectureBucket,
  type FactCheckStatus,
  type LectureGroup,
} from "@/data/studySystem";
import { CHAPTERS_META, computeChapterProgress, computeOverallProgress } from "@/lib/courseMeta";
import {
  loadProgress,
  loadStudyProgress,
  resetStudyProgress,
  saveStudyProgress,
  type ProgressState,
  type StudyHubProgress,
} from "@/lib/progress";

type StudyTab = "table" | "errata" | "flashcards" | "quiz" | "roadmap";

const STATUS_META: Record<
  FactCheckStatus,
  { label: string; badgeClass: string; borderClass: string }
> = {
  error_fixed: {
    label: "Error Fixed",
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300",
    borderClass: "border-l-4 border-l-rose-500",
  },
  blank_filled: {
    label: "Blank Filled",
    badgeClass:
      "border-[#2563EB]/30 bg-[#2563EB]/10 text-[#1D4ED8] dark:border-[#60A5FA]/30 dark:bg-[#2563EB]/20 dark:text-[#93C5FD]",
    borderClass: "border-l-4 border-l-[#2563EB]",
  },
  exam_trap: {
    label: "Exam Trap",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
    borderClass: "border-l-4 border-l-amber-500",
  },
  verified: {
    label: "Verified",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    borderClass: "border-l-4 border-l-emerald-500",
  },
};

export function StudyHub({
  onSelectChapter,
  onOpenSection,
  onGoHome,
}: {
  onSelectChapter: (ch: ChapterId) => void;
  onOpenSection: (sectionId: string) => void;
  onGoHome: () => void;
}) {
  const [tab, setTab] = useState<StudyTab>("table");
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Persistent study progress & full snapshot for live chapter bar completion %
  const [progress, setProgress] = useState<StudyHubProgress>({});
  const [fullSnapshot, setFullSnapshot] = useState<ProgressState>({});
  useEffect(() => {
    const full = loadProgress();
    const saved = loadStudyProgress();
    queueMicrotask(() => {
      setFullSnapshot(full);
      setProgress(saved);
    });
  }, []);

  // Table tab filters
  const [coreOnly, setCoreOnly] = useState(true);
  const [lectureFilter, setLectureFilter] = useState<LectureGroup | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<FactCheckStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Flashcards tab state
  const [cardBucket, setCardBucket] = useState<CoreLectureBucket | "ALL">("ALL");
  const [cardsDueOnly, setCardsDueOnly] = useState(false);
  const [cardsTrapsOnly, setCardsTrapsOnly] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Quiz tab state
  const [quizBucket, setQuizBucket] = useState<CoreLectureBucket | "ALL">("ALL");
  const [quizTrapsOnly, setQuizTrapsOnly] = useState(false);

  // Roadmap tab state
  const [equivFilter, setEquivFilter] = useState<string>("ALL");

  const flashcardBox = useMemo(() => progress.flashcardBox ?? {}, [progress.flashcardBox]);
  const quizAnswers = useMemo(() => progress.quizAnswers ?? {}, [progress.quizAnswers]);
  const reviewedEntries = useMemo(() => progress.reviewedEntries ?? {}, [progress.reviewedEntries]);
  const cheatSheetChecked = useMemo(() => progress.cheatSheetChecked ?? {}, [progress.cheatSheetChecked]);

  const toggleReviewed = (id: string) => {
    const next = { ...reviewedEntries, [id]: !reviewedEntries[id] };
    setProgress((p) => ({ ...p, reviewedEntries: next }));
    saveStudyProgress({ reviewedEntries: next });
  };

  const toggleCheatItem = (id: string) => {
    const next = { ...cheatSheetChecked, [id]: !cheatSheetChecked[id] };
    setProgress((p) => ({ ...p, cheatSheetChecked: next }));
    saveStudyProgress({ cheatSheetChecked: next });
  };

  const answerQuiz = (questionId: string, optionIndex: number) => {
    const next = { ...quizAnswers, [questionId]: optionIndex };
    setProgress((p) => ({ ...p, quizAnswers: next }));
    saveStudyProgress({ quizAnswers: next });
  };

  const handleResetQuiz = () => {
    setProgress((p) => ({ ...p, quizAnswers: {} }));
    saveStudyProgress({ quizAnswers: {} });
  };

  const handleResetAllStudy = () => {
    resetStudyProgress();
    setProgress({});
    setCardIndex(0);
    setCardFlipped(false);
  };

  // Filtered table rows
  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FACT_CHECK_ENTRIES.filter((entry) => {
      if (coreOnly && !entry.isCoreMission) return false;
      if (lectureFilter !== "ALL" && entry.lecture !== lectureFilter) return false;
      if (statusFilter !== "ALL" && entry.status !== statusFilter) return false;
      if (!q) return true;
      return (
        entry.topic.toLowerCase().includes(q) ||
        entry.antonRef.toLowerCase().includes(q) ||
        entry.notesClaim.toLowerCase().includes(q) ||
        entry.factCheckNote.toLowerCase().includes(q) ||
        entry.pages.toLowerCase().includes(q)
      );
    });
  }, [coreOnly, lectureFilter, statusFilter, searchQuery]);

  // Filtered flashcard deck
  const activeDeck = useMemo(() => {
    return STUDY_FLASHCARDS.filter((c) => {
      if (cardBucket !== "ALL" && c.bucket !== cardBucket) return false;
      if (cardsTrapsOnly && !c.isTrap) return false;
      if (cardsDueOnly && (flashcardBox[c.id] ?? 0) >= 3) return false;
      return true;
    });
  }, [cardBucket, cardsTrapsOnly, cardsDueOnly, flashcardBox]);

  const safeCardIndex = activeDeck.length > 0 ? Math.min(cardIndex, activeDeck.length - 1) : 0;
  const currentCard = activeDeck[safeCardIndex];

  const rateCard = useCallback(
    (box: 0 | 1 | 2 | 3) => {
      if (!currentCard) return;
      const next = { ...flashcardBox, [currentCard.id]: box };
      setProgress((p) => ({ ...p, flashcardBox: next }));
      saveStudyProgress({ flashcardBox: next });
      setCardFlipped(false);
      if (activeDeck.length > 1) {
        setCardIndex((prev) => (prev + 1) % activeDeck.length);
      }
    },
    [currentCard, flashcardBox, activeDeck.length],
  );

  // Keyboard shortcuts for flashcards tab
  useEffect(() => {
    if (tab !== "flashcards" || !currentCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setCardFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        setCardFlipped(false);
        setCardIndex((i) => (activeDeck.length > 0 ? (i + 1) % activeDeck.length : 0));
      } else if (e.key === "ArrowLeft") {
        setCardFlipped(false);
        setCardIndex((i) => (activeDeck.length > 0 ? (i - 1 + activeDeck.length) % activeDeck.length : 0));
      } else if (cardFlipped && (e.key === "1" || e.key === "2" || e.key === "3" || e.key === "4")) {
        const map: Record<string, 0 | 1 | 2 | 3> = { "1": 0, "2": 1, "3": 2, "4": 3 };
        rateCard(map[e.key]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab, currentCard, cardFlipped, activeDeck.length, rateCard]);

  // Filtered quiz questions
  const filteredQuiz = useMemo(() => {
    return STUDY_QUIZ_QUESTIONS.filter((q) => {
      if (quizBucket !== "ALL" && q.bucket !== quizBucket) return false;
      if (quizTrapsOnly && q.kind !== "trap") return false;
      return true;
    });
  }, [quizBucket, quizTrapsOnly]);

  // Aggregate KPI stats
  const coreEntries = useMemo(() => FACT_CHECK_ENTRIES.filter((e) => e.isCoreMission), []);
  const coreReviewedCount = coreEntries.filter((e) => reviewedEntries[e.id]).length;
  const errataCount = FACT_CHECK_ENTRIES.filter(
    (e) => e.status === "error_fixed" || e.status === "blank_filled",
  ).length;
  const masteredCardsCount = STUDY_FLASHCARDS.filter((c) => (flashcardBox[c.id] ?? 0) === 3).length;
  const quizCorrectCount = STUDY_QUIZ_QUESTIONS.filter(
    (q) => quizAnswers[q.id] === q.correctIndex,
  ).length;
  const quizAnsweredCount = STUDY_QUIZ_QUESTIONS.filter(
    (q) => quizAnswers[q.id] !== undefined,
  ).length;

  const boxCounts = useMemo(() => {
    const counts = [0, 0, 0, 0];
    for (const c of STUDY_FLASHCARDS) {
      counts[flashcardBox[c.id] ?? 0] += 1;
    }
    return counts;
  }, [flashcardBox]);

  const bucketQuizStats = useMemo(() => {
    const buckets: CoreLectureBucket[] = ["L3", "L4", "L5", "L6"];
    return buckets.map((b) => {
      const qs = STUDY_QUIZ_QUESTIONS.filter((q) => q.bucket === b);
      const right = qs.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
      const done = qs.filter((q) => quizAnswers[q.id] !== undefined).length;
      return { bucket: b, total: qs.length, right, done };
    });
  }, [quizAnswers]);

  const errataEntries = useMemo(
    () => FACT_CHECK_ENTRIES.filter((e) => e.status !== "verified"),
    [],
  );

  const chapterProgressMap = useMemo(() => {
    const map = {} as Record<ChapterId, number>;
    for (const ch of CHAPTERS_META) {
      map[ch.id] = computeChapterProgress(ch, fullSnapshot).pct;
    }
    return map;
  }, [fullSnapshot]);

  const studyMasteryPct = useMemo(
    () => computeOverallProgress({ ...fullSnapshot, study: progress }).studyMasteryPct,
    [fullSnapshot, progress],
  );

  return (
    <div className="flex min-h-screen flex-col">
      <div className="sticky top-0 z-30 bg-[#FAFAF8]/95 backdrop-blur-xs dark:bg-[#111113]/95">
        <ChapterNavBar
          activeView="study"
          contextTitle="Revision Hub · Fact-Checked Study System"
          contextBadge="Lectures 3 to 6"
          chapterProgressMap={chapterProgressMap}
          studyMasteryPct={studyMasteryPct}
          onGoHome={onGoHome}
          onSelectChapter={onSelectChapter}
          onOpenStudyHub={() => {}}
          onOpenFormulas={() => setDrawerOpen(true)}
          rightExtra={
            <button
              type="button"
              onClick={handleResetAllStudy}
              title="Reset flashcards, quiz, and checklist progress"
              className="rounded-lg border border-[#E7E7E9] bg-white px-2.5 py-1.5 font-sans text-xs font-semibold text-[#74747B] transition hover:bg-[#FAFAF8] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#232326] dark:hover:text-white"
            >
              Reset Study
            </button>
          }
        />
      </div>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-3 py-5 sm:px-5">
        {/* Hero + KPI Summary */}
        <section className="glass-panel p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#1C1C1E] px-3 py-0.5 font-mono text-[11px] font-semibold text-white dark:bg-white dark:text-[#111113]">
                  LA Theory Notes · 42 Pages Audited
                </span>
                <span className="rounded-full border border-[#2563EB]/30 bg-[#2563EB]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                  Mission: Lectures 3 → 6 (Exam Q2–Q4 · 75%)
                </span>
              </div>
              <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white sm:text-3xl">
                Linear Algebra Revision System
              </h2>
              <p className="mt-1.5 font-sans text-sm leading-relaxed text-[#74747B] dark:text-[#A1A1AA]">
                Every formula, theorem, and diagram in <code className="font-mono text-xs">LA Theory notes.pdf</code>{" "}
                fact-checked against <strong>Anton, Rorres &amp; Kaul (12th ed.)</strong> — including{" "}
                <strong className="text-rose-600 dark:text-rose-400">7 fixed errors/typos</strong>,{" "}
                <strong className="text-[#2563EB] dark:text-[#93C5FD]">2 filled blank pages</strong> (Change of Basis &amp; Nonstandard Bases),
                and active-recall tools for Lectures 3–6.
              </p>
            </div>

            {/* 4 Compact Mastery KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-[500px]">
              <button
                type="button"
                onClick={() => setTab("errata")}
                className="glass-tile p-3 text-left transition hover:border-rose-400/60"
              >
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Patches
                </div>
                <div className="font-display mt-1 text-xl font-bold text-[#1C1C1E] dark:text-white">
                  {errataCount}
                </div>
                <div className="font-sans text-[11px] text-[#74747B] dark:text-[#A1A1AA]">
                  Errors + Blanks
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTab("table")}
                className="glass-tile p-3 text-left transition hover:border-[#2563EB]/60"
              >
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#74747B] dark:text-[#A1A1AA]">
                  Table L3–L6
                </div>
                <div className="font-display mt-1 text-xl font-bold text-[#1C1C1E] dark:text-white">
                  {coreReviewedCount}/{coreEntries.length}
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all"
                    style={{ width: `${Math.round((coreReviewedCount / coreEntries.length) * 100)}%` }}
                  />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTab("flashcards")}
                className="glass-tile p-3 text-left transition hover:border-[#2563EB]/60"
              >
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#74747B] dark:text-[#A1A1AA]">
                  Cards Box 3
                </div>
                <div className="font-display mt-1 text-xl font-bold text-[#1C1C1E] dark:text-white">
                  {masteredCardsCount}/{STUDY_FLASHCARDS.length}
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all"
                    style={{ width: `${Math.round((masteredCardsCount / STUDY_FLASHCARDS.length) * 100)}%` }}
                  />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTab("quiz")}
                className="glass-tile p-3 text-left transition hover:border-emerald-500/60"
              >
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#74747B] dark:text-[#A1A1AA]">
                  Exam Quiz
                </div>
                <div className="font-display mt-1 text-xl font-bold text-[#1C1C1E] dark:text-white">
                  {quizCorrectCount}/{STUDY_QUIZ_QUESTIONS.length}
                </div>
                <div className="font-sans text-[11px] text-[#74747B] dark:text-[#A1A1AA]">
                  {quizAnsweredCount > 0
                    ? `${Math.round((quizCorrectCount / STUDY_QUIZ_QUESTIONS.length) * 100)}% ready`
                    : "Not started"}
                </div>
              </button>
            </div>
          </div>

          {/* 5 Workspace Mode Tabs */}
          <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#E7E7E9] pt-4 dark:border-[#2A2A2E]">
            {(
              [
                { id: "table", label: "1. Fact-Checked Table", badge: `${FACT_CHECK_ENTRIES.length}` },
                { id: "errata", label: "2. Errata & Blank Pages", badge: `${errataEntries.length}` },
                { id: "flashcards", label: "3. Spaced Flashcards", badge: `${STUDY_FLASHCARDS.length}` },
                { id: "quiz", label: "4. Exam Simulator (Q2–Q4)", badge: `${STUDY_QUIZ_QUESTIONS.length}` },
                { id: "roadmap", label: "5. Exam Map & A4 Cheat Sheet", badge: "90m" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 font-sans text-xs font-semibold transition ${
                  tab === t.id
                    ? "bg-[#1C1C1E] text-white dark:bg-white dark:text-[#111113]"
                    : "border border-[#E7E7E9] bg-[#FAFAF8] text-[#1C1C1E]/80 hover:border-[#1C1C1E]/40 hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#D4D4D8] dark:hover:text-white"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    tab === t.id
                      ? "bg-white/20 text-white dark:bg-[#111113]/15 dark:text-[#111113]"
                      : "bg-white text-[#74747B] dark:bg-white/10 dark:text-[#A1A1AA]"
                  }`}
                >
                  {t.badge}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ================================================================ */}
        {/* TAB 1: FACT-CHECKED MASTER TABLE                                 */}
        {/* ================================================================ */}
        {tab === "table" && (
          <section className="space-y-4">
            {/* Filter & Search Bar */}
            <div className="glass-panel space-y-3 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCoreOnly(true);
                      if (lectureFilter === "L1" || lectureFilter === "L2") setLectureFilter("ALL");
                    }}
                    className={`rounded-lg px-3 py-1.5 font-sans text-xs font-semibold transition ${
                      coreOnly
                        ? "bg-[#2563EB] text-white"
                        : "border border-[#E7E7E9] bg-[#FAFAF8] text-[#1C1C1E]/75 dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#A1A1AA]"
                    }`}
                  >
                    Focus: Lectures 3–6 (Core Mission)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoreOnly(false)}
                    className={`rounded-lg px-3 py-1.5 font-sans text-xs font-semibold transition ${
                      !coreOnly
                        ? "bg-[#1C1C1E] text-white dark:bg-white dark:text-[#111113]"
                        : "border border-[#E7E7E9] bg-[#FAFAF8] text-[#1C1C1E]/75 dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#A1A1AA]"
                    }`}
                  >
                    All Notes (L1–L6 · 42 pp.)
                  </button>
                </div>

                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search topic, Anton ref, typo, or formula (e.g. Wronskian, QR, 4.8.5)…"
                  className="w-full rounded-lg border border-[#E7E7E9] bg-[#FAFAF8] px-3.5 py-2 font-sans text-xs text-[#1C1C1E] placeholder:text-[#74747B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-white md:w-80"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-mono text-[10px] font-semibold uppercase text-[#74747B]">
                  Lecture:
                </span>
                {(
                  (coreOnly
                    ? ["ALL", "L3P1", "L3P2", "L3P3", "L4", "L5", "L6"]
                    : ["ALL", "L1", "L2", "L3P1", "L3P2", "L3P3", "L4", "L5", "L6"]) as readonly (
                    | LectureGroup
                    | "ALL"
                  )[]
                ).map((lec) => (
                  <button
                    key={lec}
                    type="button"
                    onClick={() => setLectureFilter(lec)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                      lectureFilter === lec
                        ? "bg-[#1C1C1E] text-white dark:bg-white dark:text-[#111113]"
                        : "border border-[#E7E7E9] bg-white text-[#74747B] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {lec === "ALL" ? "All" : lec}
                  </button>
                ))}

                <span className="ml-3 mr-1 font-mono text-[10px] font-semibold uppercase text-[#74747B]">
                  Verdict:
                </span>
                {(
                  [
                    { id: "ALL", label: "All" },
                    { id: "error_fixed", label: "Error Fixed" },
                    { id: "blank_filled", label: "Blank Filled" },
                    { id: "exam_trap", label: "Exam Trap" },
                    { id: "verified", label: "Verified" },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`rounded-full px-2.5 py-1 font-sans text-[11px] font-semibold transition ${
                      statusFilter === st.id
                        ? "bg-[#2563EB] text-white"
                        : "border border-[#E7E7E9] bg-white text-[#74747B] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Fact-Checked Entries List */}
            {filteredEntries.length === 0 ? (
              <div className="glass-panel p-8 text-center font-sans text-sm text-[#74747B]">
                No entries match your current filter.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEntries.map((entry) => {
                  const meta = STATUS_META[entry.status];
                  const isReviewed = !!reviewedEntries[entry.id];
                  return (
                    <article
                      key={entry.id}
                      className={`glass-panel overflow-hidden p-4 sm:p-5 ${meta.borderClass}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleReviewed(entry.id)}
                            aria-label={`Mark ${entry.topic} as reviewed`}
                            className={`inline-flex h-5 w-5 items-center justify-center rounded border font-mono text-[11px] font-bold transition ${
                              isReviewed
                                ? "border-[#10B981] bg-[#10B981] text-white"
                                : "border-[#74747B]/40 bg-white text-transparent hover:border-[#10B981] dark:bg-[#111113]"
                            }`}
                          >
                            ✓
                          </button>
                          <span className="rounded bg-[#FAFAF8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1C1C1E] dark:bg-white/10 dark:text-white">
                            {entry.lecture} · {entry.pages}
                          </span>
                          <span className="rounded-full border border-[#E7E7E9] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#74747B] dark:border-[#2A2A2E] dark:text-[#A1A1AA]">
                            {entry.examQuestion}
                          </span>
                          <span className="rounded-full border border-[#E7E7E9] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#2563EB] dark:border-[#2A2A2E] dark:text-[#93C5FD]">
                            Anton {entry.antonRef}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>

                        {entry.labSection && (
                          <button
                            type="button"
                            onClick={() => onOpenSection(entry.labSection!)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E7E7E9] bg-[#FAFAF8] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1C1C1E] transition hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:text-[#93C5FD]"
                          >
                            Open §{entry.labSection} Lab →
                          </button>
                        )}
                      </div>

                      <h3 className="font-display mt-2.5 text-base font-bold text-[#1C1C1E] dark:text-white">
                        {entry.topic}
                      </h3>

                      <div className="mt-2">
                        <Tex display className="text-sm">
                          {entry.verifiedFormula}
                        </Tex>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-lg border border-[#E7E7E9] bg-[#FAFAF8] p-3 dark:border-[#2A2A2E] dark:bg-[#111113]">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#74747B]">
                            In LA Theory Notes ({entry.pages})
                          </div>
                          <p className="mt-1 font-sans text-xs leading-relaxed text-[#1C1C1E]/85 dark:text-[#D4D4D8]">
                            <Inline>{entry.notesClaim}</Inline>
                          </p>
                        </div>

                        <div className="rounded-lg border border-[#E7E7E9] bg-white p-3 dark:border-[#2A2A2E] dark:bg-[#18181B]">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
                            Anton 12th Ed. Fact-Check &amp; Exam Note
                          </div>
                          <p className="mt-1 font-sans text-xs leading-relaxed text-[#1C1C1E] dark:text-[#F4F4F5]">
                            <Inline>{entry.factCheckNote}</Inline>
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ================================================================ */}
        {/* TAB 2: ERRATA RADAR & FILLED BLANK PAGES                         */}
        {/* ================================================================ */}
        {tab === "errata" && (
          <section className="space-y-5">
            {/* Two Filled Blank Pages (Complete Textbook Reference!) */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Filled Page 30: Coordinates & Change of Basis */}
              <div className="glass-panel border-l-4 border-l-[#2563EB] p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    FILLED BLANK PAGE · Notes p. 30
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenSection("4.7")}
                    className="font-mono text-xs font-semibold text-[#2563EB] hover:underline dark:text-[#93C5FD]"
                  >
                    Open §4.7 Lab →
                  </button>
                </div>
                <h3 className="font-display mt-2.5 text-lg font-bold text-[#1C1C1E] dark:text-white">
                  Coordinates &amp; Change of Basis (Anton §4.5 &amp; §4.7)
                </h3>
                <p className="mt-1 font-sans text-xs text-[#74747B] dark:text-[#A1A1AA]">
                  Left blank in your notes, yet explicitly listed on BOTH Final Exam Q2 and Q3!
                </p>

                <div className="mt-3 space-y-2.5 font-sans text-xs leading-relaxed text-[#1C1C1E] dark:text-[#E4E4E7]">
                  <p>
                    <strong>1. Coordinate Vector (Thm 4.5.1):</strong> For ordered basis{" "}
                    <Inline>{"$B = \\{\\mathbf{u}_1,\\dots,\\mathbf{u}_n\\}$"}</Inline>, every{" "}
                    <Inline>{"$\\mathbf{v}\\in V$"}</Inline> has a <em>unique</em> representation{" "}
                    <Inline>{"$\\mathbf{v}=c_1\\mathbf{u}_1+\\cdots+c_n\\mathbf{u}_n$"}</Inline>, giving{" "}
                    <Inline>{"$[\\mathbf{v}]_B = (c_1,\\dots,c_n)^T$"}</Inline>.
                  </p>
                  <Tex display className="text-xs">
                    {String.raw`[\mathbf{v}]_B = P_{B'\to B}[\mathbf{v}]_{B'},\qquad P_{B'\to B}=\big[[\mathbf{u}'_1]_B\mid\cdots\mid[\mathbf{u}'_n]_B\big]`}
                  </Tex>
                  <p>
                    <strong>2. Inverse Rule (Thm 4.7.1):</strong> Every transition matrix is invertible, with{" "}
                    <Inline>{"$P_{B\\to B'} = (P_{B'\\to B})^{-1}$"}</Inline>.
                  </p>
                  <p>
                    <strong>3. Fast Gauss–Jordan Procedure in <Inline>{"$\\mathbb{R}^n$"}</Inline> (p. 257):</strong> Put the{" "}
                    <strong>new basis on the LEFT</strong> and the <strong>old basis on the RIGHT</strong>:
                  </p>
                  <Tex display className="text-xs">
                    {String.raw`\big[\, B_{\text{new}} \;\big|\; B_{\text{old}} \,\big] \xrightarrow{\;\text{RREF}\;} \big[\, I_n \;\big|\; P_{\text{old}\to\text{new}} \,\big]`}
                  </Tex>
                </div>
              </div>

              {/* Filled Pages 36–37: Matrices for Nonstandard Bases */}
              <div className="glass-panel border-l-4 border-l-[#2563EB] p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    FILLED BLANK PAGE · Notes pp. 36–37
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#74747B]">
                    Anton §8.4–8.5
                  </span>
                </div>
                <h3 className="font-display mt-2.5 text-lg font-bold text-[#1C1C1E] dark:text-white">
                  Matrices Relative to Nonstandard Bases (Anton §8.4)
                </h3>
                <p className="mt-1 font-sans text-xs text-[#74747B] dark:text-[#A1A1AA]">
                  <Inline>{"Left blank at the end of Lecture 5 — essential for linear transformations between general spaces ($P_n, M_{mn}, \\mathbb{R}^n$)."}</Inline>
                </p>

                <div className="mt-3 space-y-2.5 font-sans text-xs leading-relaxed text-[#1C1C1E] dark:text-[#E4E4E7]">
                  <p>
                    <strong>1. Construction (Eq. 4–5):</strong> Given domain basis{" "}
                    <Inline>{"$B=\\{\\mathbf{u}_1,\\dots,\\mathbf{u}_n\\}$"}</Inline> of <Inline>{"$V$"}</Inline> and codomain basis <Inline>{"$B'$"}</Inline> of <Inline>{"$W$"}</Inline>:
                  </p>
                  <Tex display className="text-xs">
                    {String.raw`[T]_{B',B}=\big[[T(\mathbf{u}_1)]_{B'}\mid\cdots\mid[T(\mathbf{u}_n)]_{B'}\big],\qquad [T]_{B',B}[\mathbf{x}]_B = [T(\mathbf{x})]_{B'}`}
                  </Tex>
                  <p>
                    <strong>2. Subscript Rule:</strong> Right subscript = <strong>domain</strong> (<Inline>{"$B$"}</Inline>); left subscript ={" "}
                    <strong>codomain</strong> (<Inline>{"$B'$"}</Inline>). Inner subscripts cancel in composition (Thm 8.4.1):
                  </p>
                  <Tex display className="text-xs">
                    {String.raw`[T_2\circ T_1]_{B',B} = [T_2]_{B',B''}\,[T_1]_{B'',B},\qquad [T^{-1}]_B = ([T]_B)^{-1}`}
                  </Tex>
                  <p>
                    <strong>3. Similarity for Operators (<Inline>{"$V=W$"}</Inline>, Thm 8.5.1):</strong> Changing from basis <Inline>{"$B$"}</Inline> to <Inline>{"$B'$"}</Inline> gives{" "}
                    <Inline>{"$[T]_{B'} = P^{-1}[T]_B P$"}</Inline> where <Inline>{"$P = P_{B'\\to B}$"}</Inline>.
                  </p>
                </div>
              </div>
            </div>

            {/* All Errors & Traps Compact Audit */}
            <div className="glass-panel p-5">
              <h3 className="font-display text-base font-bold text-[#1C1C1E] dark:text-white">
                All Errors Fixed &amp; Exam Traps Caught in LA Theory Notes ({errataEntries.length} items)
              </h3>
              <p className="mt-1 font-sans text-xs text-[#74747B] dark:text-[#A1A1AA]">
                Patch these directly in your PDF notes before copying formulas onto your A4 exam sheet.
              </p>

              <div className="mt-4 space-y-3">
                {errataEntries.map((item) => {
                  const meta = STATUS_META[item.status];
                  return (
                    <div
                      key={item.id}
                      className={`rounded-lg border border-[#E7E7E9] bg-[#FAFAF8] p-3.5 dark:border-[#2A2A2E] dark:bg-[#111113] ${meta.borderClass}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full border px-2 py-0.5 font-sans text-[10px] font-bold ${meta.badgeClass}`}>
                            {meta.label}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#1C1C1E] dark:text-white">
                            {item.lecture} ({item.pages}) — {item.topic}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-[#74747B]">Anton {item.antonRef}</span>
                      </div>
                      <p className="mt-2 font-sans text-xs leading-relaxed text-[#1C1C1E]/90 dark:text-[#E4E4E7]">
                        <Inline>{item.factCheckNote}</Inline>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* TAB 3: SPACED-REPETITION FLASHCARDS (LEITNER SYSTEM)             */}
        {/* ================================================================ */}
        {tab === "flashcards" && (
          <section className="space-y-4">
            {/* Deck Controls + Leitner Box Stats */}
            <div className="glass-panel flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {(["ALL", "L3", "L4", "L5", "L6"] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      setCardBucket(b);
                      setCardIndex(0);
                      setCardFlipped(false);
                    }}
                    className={`rounded-full px-3 py-1 font-mono text-xs font-semibold transition ${
                      cardBucket === b
                        ? "bg-[#1C1C1E] text-white dark:bg-white dark:text-[#111113]"
                        : "border border-[#E7E7E9] bg-white text-[#74747B] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {b === "ALL" ? "All L3–L6" : b}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setCardsDueOnly((v) => !v);
                    setCardIndex(0);
                    setCardFlipped(false);
                  }}
                  className={`rounded-full px-3 py-1 font-sans text-xs font-semibold transition ${
                    cardsDueOnly
                      ? "bg-[#2563EB] text-white"
                      : "border border-[#E7E7E9] bg-white text-[#74747B] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                  }`}
                >
                  Due Only (Box &lt; 3)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardsTrapsOnly((v) => !v);
                    setCardIndex(0);
                    setCardFlipped(false);
                  }}
                  className={`rounded-full px-3 py-1 font-sans text-xs font-semibold transition ${
                    cardsTrapsOnly
                      ? "bg-amber-600 text-white"
                      : "border border-[#E7E7E9] bg-white text-[#74747B] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                  }`}
                >
                  Traps &amp; Errata Only
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  New: {boxCounts[0]}
                </span>
                <span className="rounded bg-amber-500/15 px-2 py-0.5 text-amber-700 dark:text-amber-300">
                  Hard: {boxCounts[1]}
                </span>
                <span className="rounded bg-[#2563EB]/15 px-2 py-0.5 text-[#1D4ED8] dark:text-[#93C5FD]">
                  Good: {boxCounts[2]}
                </span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                  Mastered: {boxCounts[3]}
                </span>
              </div>
            </div>

            {/* Active Flashcard Stage */}
            {!currentCard ? (
              <div className="glass-panel p-10 text-center">
                <p className="font-display text-lg font-bold text-[#1C1C1E] dark:text-white">
                  All cards in this filter are Mastered!
                </p>
                <p className="mt-1 font-sans text-xs text-[#74747B]">
                  Turn off &ldquo;Due Only&rdquo; or switch lectures to keep practicing.
                </p>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-4">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setCardFlipped((f) => !f)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setCardFlipped((f) => !f);
                  }}
                  className="glass-panel min-h-[290px] cursor-pointer p-6 transition hover:border-[#2563EB]/60 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#1C1C1E] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white dark:bg-white dark:text-[#111113]">
                        {currentCard.lectureTag}
                      </span>
                      <span className="rounded-full border border-[#E7E7E9] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#2563EB] dark:border-[#2A2A2E] dark:text-[#93C5FD]">
                        Anton {currentCard.antonRef}
                      </span>
                      {currentCard.isTrap && (
                        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-sans text-[10px] font-bold text-amber-800 dark:text-amber-300">
                          Exam Trap / Errata
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#74747B]">
                      Card {safeCardIndex + 1} / {activeDeck.length} · Box {flashcardBox[currentCard.id] ?? 0}
                    </span>
                  </div>

                  {/* Front Prompt */}
                  <div className="mt-6">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#74747B]">
                      Recall Prompt
                    </div>
                    <p className="font-display mt-2 text-lg font-bold leading-snug text-[#1C1C1E] dark:text-white sm:text-xl">
                      <Inline>{currentCard.front}</Inline>
                    </p>
                  </div>

                  {/* Back Answer */}
                  {cardFlipped ? (
                    <div className="mt-6 border-t border-[#E7E7E9] pt-5 dark:border-[#2A2A2E]">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        Verified Anton 12th Ed. Answer
                      </div>
                      {currentCard.backFormula && (
                        <div className="mt-2">
                          <Tex display className="text-sm">
                            {currentCard.backFormula}
                          </Tex>
                        </div>
                      )}
                      <p className="mt-3 font-sans text-sm leading-relaxed text-[#1C1C1E] dark:text-[#E4E4E7]">
                        <Inline>{currentCard.backText}</Inline>
                      </p>
                    </div>
                  ) : (
                    <div className="mt-10 flex items-center justify-center rounded-lg border border-dashed border-[#E7E7E9] bg-[#FAFAF8] py-4 font-sans text-xs font-medium text-[#74747B] dark:border-[#2A2A2E] dark:bg-[#111113]">
                      Click anywhere on the card (or press Space) to reveal the textbook-verified answer
                    </div>
                  )}
                </div>

                {/* Grading & Navigation Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCardFlipped(false);
                        setCardIndex((i) => (i - 1 + activeDeck.length) % activeDeck.length);
                      }}
                      className="rounded-lg border border-[#E7E7E9] bg-white px-3 py-2 font-sans text-xs font-semibold text-[#1C1C1E] hover:bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white"
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCardFlipped(false);
                        setCardIndex((i) => (i + 1) % activeDeck.length);
                      }}
                      className="rounded-lg border border-[#E7E7E9] bg-white px-3 py-2 font-sans text-xs font-semibold text-[#1C1C1E] hover:bg-[#FAFAF8] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-white"
                    >
                      Next →
                    </button>
                  </div>

                  {cardFlipped ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => rateCard(0)}
                        className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-sans text-xs font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                      >
                        1 · Again
                      </button>
                      <button
                        type="button"
                        onClick={() => rateCard(1)}
                        className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 font-sans text-xs font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
                      >
                        2 · Hard
                      </button>
                      <button
                        type="button"
                        onClick={() => rateCard(2)}
                        className="rounded-lg border border-[#2563EB]/40 bg-[#2563EB]/10 px-3 py-2 font-sans text-xs font-semibold text-[#1D4ED8] hover:bg-[#2563EB]/20 dark:text-[#93C5FD]"
                      >
                        3 · Good
                      </button>
                      <button
                        type="button"
                        onClick={() => rateCard(3)}
                        className="rounded-lg bg-[#10B981] px-3.5 py-2 font-sans text-xs font-semibold text-white hover:brightness-105"
                      >
                        4 · Mastered ✓
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCardFlipped(true)}
                      className="rounded-lg bg-[#2563EB] px-4 py-2 font-sans text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      Show Answer (Space)
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================================================================ */}
        {/* TAB 4: EXAM SIMULATOR & TRAP DIAGNOSTIC QUIZ (Q2–Q4)             */}
        {/* ================================================================ */}
        {tab === "quiz" && (
          <section className="space-y-4">
            {/* Per-Lecture Readiness Bars */}
            <div className="glass-panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#1C1C1E] dark:text-white">
                    Per-Lecture Readiness Breakdown (Exam Q2–Q4)
                  </h3>
                  <p className="font-sans text-xs text-[#74747B] dark:text-[#A1A1AA]">
                    Includes trap-spotter problems built directly from errors caught in LA Theory notes.pdf.
                  </p>
                </div>
                {quizAnsweredCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="rounded-lg border border-[#E7E7E9] bg-white px-3 py-1.5 font-sans text-xs font-semibold text-[#74747B] hover:text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                  >
                    Reset Quiz Answers
                  </button>
                )}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {bucketQuizStats.map((st) => {
                  const pct = st.total > 0 ? Math.round((st.right / st.total) * 100) : 0;
                  return (
                    <div key={st.bucket} className="glass-tile p-3">
                      <div className="flex items-center justify-between font-mono text-xs font-bold text-[#1C1C1E] dark:text-white">
                        <span>{st.bucket}</span>
                        <span>
                          {st.right}/{st.total}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#10B981] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-1 font-sans text-[10px] text-[#74747B]">
                        {st.done === 0 ? "Unattempted" : `${pct}% accurate`}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Filter Pills */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#E7E7E9] pt-3 dark:border-[#2A2A2E]">
                {(["ALL", "L3", "L4", "L5", "L6"] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setQuizBucket(b)}
                    className={`rounded-full px-3 py-1 font-mono text-xs font-semibold transition ${
                      quizBucket === b
                        ? "bg-[#1C1C1E] text-white dark:bg-white dark:text-[#111113]"
                        : "border border-[#E7E7E9] bg-white text-[#74747B] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {b === "ALL" ? "All L3–L6" : b}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setQuizTrapsOnly((v) => !v)}
                  className={`rounded-full px-3 py-1 font-sans text-xs font-semibold transition ${
                    quizTrapsOnly
                      ? "bg-amber-600 text-white"
                      : "border border-[#E7E7E9] bg-white text-[#74747B] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                  }`}
                >
                  Trap-Spotter Only
                </button>
              </div>
            </div>

            {/* Question Cards */}
            <div className="space-y-4">
              {filteredQuiz.map((q, idx) => {
                const picked = quizAnswers[q.id];
                const isAnswered = picked !== undefined;
                const isCorrect = picked === q.correctIndex;

                return (
                  <div key={q.id} className="glass-panel p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1C1C1E] font-mono text-[11px] font-bold text-white dark:bg-white dark:text-[#111113]">
                          {idx + 1}
                        </span>
                        <span className="rounded bg-[#FAFAF8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1C1C1E] dark:bg-white/10 dark:text-white">
                          {q.bucket} · {q.examQ}
                        </span>
                        <span className="rounded-full border border-[#E7E7E9] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#2563EB] dark:border-[#2A2A2E] dark:text-[#93C5FD]">
                          Anton {q.antonRef}
                        </span>
                        {q.kind === "trap" && (
                          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-sans text-[10px] font-bold text-amber-800 dark:text-amber-300">
                            Trap Spotter
                          </span>
                        )}
                      </div>
                      {isAnswered && (
                        <span
                          className={`font-mono text-xs font-bold ${
                            isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isCorrect ? "✓ Correct" : "✗ Review Explanation"}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 font-sans text-sm font-medium leading-relaxed text-[#1C1C1E] dark:text-white">
                      <Inline>{q.prompt}</Inline>
                    </p>

                    <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const selected = picked === oIdx;
                        const isRightOpt = oIdx === q.correctIndex;
                        let optClass =
                          "border-[#E7E7E9] bg-[#FAFAF8] text-[#1C1C1E] hover:border-[#2563EB] hover:bg-white dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#E4E4E7] dark:hover:border-[#60A5FA]";
                        if (isAnswered) {
                          if (selected && isRightOpt) {
                            optClass =
                              "border-emerald-500 bg-emerald-500/15 text-emerald-950 dark:text-emerald-200";
                          } else if (selected && !isRightOpt) {
                            optClass =
                              "border-rose-500 bg-rose-500/15 text-rose-950 dark:text-rose-200";
                          } else if (isRightOpt) {
                            optClass =
                              "border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200";
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => answerQuiz(q.id, oIdx)}
                            className={`flex items-start gap-2.5 rounded-lg border p-3 text-left font-sans text-xs leading-relaxed transition ${optClass}`}
                          >
                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current/25 font-mono text-[10px] font-bold">
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="min-w-0 flex-1">
                              <Inline>{opt}</Inline>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`mt-3.5 rounded-lg border p-3 font-sans text-xs leading-relaxed ${
                          isCorrect
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200"
                            : "border-rose-500/30 bg-rose-500/10 text-rose-950 dark:text-rose-200"
                        }`}
                      >
                        <strong className="mr-1.5">
                          {isCorrect ? "Spot on." : `Correct answer: ${String.fromCharCode(65 + q.correctIndex)}.`}
                        </strong>
                        <Inline>{q.explanation}</Inline>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* TAB 5: EXAM ROADMAP, EQUIVALENCES & A4 CHEAT SHEET               */}
        {/* ================================================================ */}
        {tab === "roadmap" && (
          <section className="space-y-5">
            {/* 90-Minute Final Exam Time Budget */}
            <div className="glass-panel p-5">
              <h3 className="font-display text-base font-bold text-[#1C1C1E] dark:text-white">
                90-Minute Final Exam Blueprint &amp; Lecture ↔ Anton 12th Ed. Map
              </h3>
              <p className="mt-1 font-sans text-xs text-[#74747B] dark:text-[#A1A1AA]">
                From Page 2 of your notes: 4 equal questions (25% each), 1 A4 double-page handwritten cheat sheet.
                Notice how Lectures 4 &amp; 5 map to Anton Chapters 6 &amp; 8 (your slides used Larson&apos;s chapter numbering).
              </p>

              {/* Visual 90-min proportional bar */}
              <div className="mt-4 flex overflow-hidden rounded-lg border border-[#E7E7E9] font-mono text-[11px] font-bold dark:border-[#2A2A2E]">
                <div className="flex-[20] bg-slate-200 px-2 py-2 text-center text-slate-800 dark:bg-white/10 dark:text-slate-200">
                  Q1 · L1 (20m)
                </div>
                <div className="flex-[25] bg-[#2563EB] px-2 py-2 text-center text-white">
                  Q2 · L2+L3 (25m)
                </div>
                <div className="flex-[25] bg-[#1C1C1E] px-2 py-2 text-center text-white dark:bg-emerald-600">
                  Q3 · L4+L5 (25m)
                </div>
                <div className="flex-[20] bg-amber-500 px-2 py-2 text-center text-white">
                  Q4 · L6P1 (20m)
                </div>
              </div>

              {/* Mapping Cards */}
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {LECTURE_MAPPINGS.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-lg border p-3.5 ${
                      m.isCoreMission
                        ? "border-[#2563EB]/30 bg-white dark:border-[#2563EB]/35 dark:bg-[#18181B]"
                        : "border-[#E7E7E9] bg-[#FAFAF8] opacity-85 dark:border-[#2A2A2E] dark:bg-[#111113]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#1C1C1E] dark:text-white">
                        {m.label}
                      </span>
                      <span className="rounded bg-[#FAFAF8] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#74747B] dark:bg-white/10 dark:text-[#D4D4D8]">
                        {m.pages} · {m.examQuestion}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] font-semibold text-[#2563EB] dark:text-[#93C5FD]">
                      Anton 12th ed.: {m.antonRef}
                    </div>
                    <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#74747B] dark:text-[#A1A1AA]">
                      {m.summary}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.labSections.map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => onOpenSection(sec)}
                          className="rounded-full border border-[#E7E7E9] bg-[#FAFAF8] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1C1C1E] transition hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-[#F4F4F5]"
                        >
                          §{sec} Lab →
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Equivalent Statements Crescendo (Anton Theorem 8.2.4) */}
            <div className="glass-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#1C1C1E] dark:text-white">
                    The Grand Unifying Theorem: Equivalent Statements (Anton Thm 8.2.4)
                  </h3>
                  <p className="mt-0.5 font-sans text-xs text-[#74747B] dark:text-[#A1A1AA]">
                    <Inline>{"For any square $n \\times n$ matrix $A$, ALL of the following statements are simultaneously True or simultaneously False:"}</Inline>
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {["ALL", ...EQUIVALENT_STATEMENTS.map((g) => g.chapter)].map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setEquivFilter(ch)}
                      className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                        equivFilter === ch
                          ? "bg-[#1C1C1E] text-white dark:bg-white dark:text-[#111113]"
                          : "border border-[#E7E7E9] bg-white text-[#74747B] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {EQUIVALENT_STATEMENTS.filter(
                  (g) => equivFilter === "ALL" || g.chapter === equivFilter,
                ).map((group) => (
                  <div
                    key={group.chapter}
                    className="rounded-lg border border-[#E7E7E9] bg-[#FAFAF8] p-3.5 dark:border-[#2A2A2E] dark:bg-[#111113]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
                        {group.chapter} ({group.lecture})
                      </span>
                      <span className="font-mono text-[10px] text-[#74747B]">{group.thmRef}</span>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {group.statements.map((st) => (
                        <li
                          key={st.letter}
                          className="flex items-start gap-2 font-sans text-xs leading-snug text-[#1C1C1E] dark:text-[#E4E4E7]"
                        >
                          <span className="mt-0.5 shrink-0 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#74747B] dark:bg-white/10 dark:text-[#A1A1AA]">
                            ({st.letter})
                          </span>
                          <span>
                            <Inline>{st.text}</Inline>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* 1-Page A4 Handwritten Cheat-Sheet Checklist */}
            <div className="glass-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#1C1C1E] dark:text-white">
                    A4 Double-Sided Exam Cheat-Sheet Checklist
                  </h3>
                  <p className="mt-0.5 font-sans text-xs text-[#74747B] dark:text-[#A1A1AA]">
                    Tick off each verified formula block as you write it onto your handwritten A4 sheet.
                  </p>
                </div>
                <span className="rounded-full border border-[#E7E7E9] bg-[#FAFAF8] px-3 py-1 font-mono text-xs font-bold text-[#1C1C1E] dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-white">
                  {CHEAT_SHEET_ITEMS.filter((i) => cheatSheetChecked[i.id]).length}/{CHEAT_SHEET_ITEMS.length} ready
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {CHEAT_SHEET_ITEMS.map((item) => {
                  const checked = !!cheatSheetChecked[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCheatItem(item.id)}
                      className={`rounded-lg border p-3.5 text-left transition ${
                        checked
                          ? "border-emerald-500/40 bg-emerald-500/10"
                          : "border-[#E7E7E9] bg-[#FAFAF8] hover:border-[#2563EB]/50 dark:border-[#2A2A2E] dark:bg-[#111113]"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border font-mono text-[11px] font-bold ${
                            checked
                              ? "border-[#10B981] bg-[#10B981] text-white"
                              : "border-[#74747B]/40 bg-white text-transparent dark:bg-[#18181B]"
                          }`}
                        >
                          ✓
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#74747B]">
                            {item.group}
                          </div>
                          <div className="mt-0.5 font-sans text-xs font-semibold text-[#1C1C1E] dark:text-white">
                            <Inline>{item.label}</Inline>
                          </div>
                          <div className="mt-2">
                            <Tex display className="text-xs">
                              {item.formula}
                            </Tex>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      <FormulaDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeChapter="4"
        activeSection="4.8"
      />
    </div>
  );
}
