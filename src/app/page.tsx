"use client";

import { useEffect, useState } from "react";
import { clearProgress, loadProgress, saveProgress } from "@/lib/progress";
import type { Section1Id } from "@/data/chapter1";
import type { Section2Id } from "@/data/chapter2";
import type { SectionId } from "@/data/chapter3";
import type { Section4Id } from "@/data/chapter4";
import type { Section5Id } from "@/data/chapter5";
import type { Section6Id } from "@/data/chapter6";
import { LectureShell } from "@/components/ui/LectureShell";
import type { ChapterId } from "@/components/ui/FormulaDrawer";
import { useSection11 } from "@/components/sections/ch1/Section11";
import { useSection13 } from "@/components/sections/ch1/Section13";
import { useSection15 } from "@/components/sections/ch1/Section15";
import { useSection17 } from "@/components/sections/ch1/Section17";
import { useSection18 } from "@/components/sections/ch1/Section18";
import { useSection21 } from "@/components/sections/ch2/Section21";
import { useSection22 } from "@/components/sections/ch2/Section22";
import { useSection23 } from "@/components/sections/ch2/Section23";
import { useSection31 } from "@/components/sections/Section31";
import { useSection32 } from "@/components/sections/Section32";
import { useSection33 } from "@/components/sections/Section33";
import { useSection34 } from "@/components/sections/Section34";
import { useSection35 } from "@/components/sections/Section35";
import { useSection41 } from "@/components/sections/Section41";
import { useSection42 } from "@/components/sections/Section42";
import { useSection43 } from "@/components/sections/Section43";
import { useSection44 } from "@/components/sections/Section44";
import { useSection45 } from "@/components/sections/Section45";
import { useSection46 } from "@/components/sections/Section46";
import { useSection47 } from "@/components/sections/Section47";
import { useSection48 } from "@/components/sections/Section48";
import { useSection49 } from "@/components/sections/Section49";
import { useSection51 } from "@/components/sections/ch5/Section51";
import { useSection52 } from "@/components/sections/ch5/Section52";
import { useSection53 } from "@/components/sections/ch5/Section53";
import { useSection54 } from "@/components/sections/ch5/Section54";
import { useSection55 } from "@/components/sections/ch5/Section55";
import { useSection61 } from "@/components/sections/Section61";
import { useSection62 } from "@/components/sections/Section62";
import { useSection63 } from "@/components/sections/Section63";
import { useSection64 } from "@/components/sections/Section64";
import { useSection65 } from "@/components/sections/Section65";
import { useSection66 } from "@/components/sections/Section66";

type AnySectionId = Section1Id | Section2Id | SectionId | Section4Id | Section5Id | Section6Id;

interface ViewProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onSelectChapter: (ch: ChapterId) => void;
  onSelectSection: (id: string) => void;
  onResetProgress: () => void;
}

function makeView(
  chapter: ChapterId,
  section: AnySectionId,
  useSection: () => { leftPane: React.ReactNode; rightPane: React.ReactNode },
) {
  return function SectionView({
    sidebarOpen,
    onToggleSidebar,
    onSelectChapter,
    onSelectSection,
    onResetProgress,
  }: ViewProps) {
    const { leftPane, rightPane } = useSection();
    return (
      <LectureShell
        activeChapter={chapter}
        activeSection={section}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={onToggleSidebar}
        onSelectChapter={onSelectChapter}
        onSelectSection={onSelectSection}
        onResetProgress={onResetProgress}
        leftPane={leftPane}
        rightPane={rightPane}
      />
    );
  };
}

const VIEWS: Record<AnySectionId, React.ComponentType<ViewProps>> = {
  "1.1": makeView("1", "1.1", useSection11),
  "1.3": makeView("1", "1.3", useSection13),
  "1.5": makeView("1", "1.5", useSection15),
  "1.7": makeView("1", "1.7", useSection17),
  "1.8": makeView("1", "1.8", useSection18),
  "2.1": makeView("2", "2.1", useSection21),
  "2.2": makeView("2", "2.2", useSection22),
  "2.3": makeView("2", "2.3", useSection23),
  "3.1": makeView("3", "3.1", useSection31),
  "3.2": makeView("3", "3.2", useSection32),
  "3.3": makeView("3", "3.3", useSection33),
  "3.4": makeView("3", "3.4", useSection34),
  "3.5": makeView("3", "3.5", useSection35),
  "4.1": makeView("4", "4.1", useSection41),
  "4.2": makeView("4", "4.2", useSection42),
  "4.3": makeView("4", "4.3", useSection43),
  "4.4": makeView("4", "4.4", useSection44),
  "4.5": makeView("4", "4.5", useSection45),
  "4.6": makeView("4", "4.6", useSection46),
  "4.7": makeView("4", "4.7", useSection47),
  "4.8": makeView("4", "4.8", useSection48),
  "4.9": makeView("4", "4.9", useSection49),
  "5.1": makeView("5", "5.1", useSection51),
  "5.2": makeView("5", "5.2", useSection52),
  "5.3": makeView("5", "5.3", useSection53),
  "5.4": makeView("5", "5.4", useSection54),
  "5.5": makeView("5", "5.5", useSection55),
  "6.1": makeView("6", "6.1", useSection61),
  "6.2": makeView("6", "6.2", useSection62),
  "6.3": makeView("6", "6.3", useSection63),
  "6.4": makeView("6", "6.4", useSection64),
  "6.5": makeView("6", "6.5", useSection65),
  "6.6": makeView("6", "6.6", useSection66),
};

export default function Page() {
  const [section, setSection] = useState<AnySectionId>("5.1");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Restore saved progress & sidebar preference after mount (client-only: first render must match SSR).
  useEffect(() => {
    const saved = loadProgress();
    queueMicrotask(() => {
      if (saved.section && saved.section in VIEWS) {
        setSection((prev) => (prev === saved.section ? prev : (saved.section as AnySectionId)));
      }
      if (typeof saved.sidebarOpen === "boolean") {
        setSidebarOpen(saved.sidebarOpen);
      }
    });
  }, []);

  const [resetCount, setResetCount] = useState(0);

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      saveProgress({ sidebarOpen: next });
      return next;
    });
  };

  const selectSection = (id: string) => {
    const ch = id.split(".")[0];
    setSection(id as AnySectionId);
    saveProgress({ section: id, lastSectionByChapter: { [ch]: id } });
  };

  // Reset: wipe stored progress AND remount the view so in-memory state
  // (visited topics, section scroll progress, check answers) clears with it.
  const handleResetProgress = () => {
    clearProgress();
    setSection("3.1");
    setResetCount((c) => c + 1);
  };

  const handleSelectChapter = (ch: ChapterId) => {
    if (section.startsWith(`${ch}.`)) return;
    const savedForCh = loadProgress().lastSectionByChapter?.[ch];
    const target = savedForCh && savedForCh in VIEWS ? savedForCh : `${ch}.1`;
    selectSection(target);
  };

  const ActiveView = VIEWS[section];
  return (
    <ActiveView
      key={resetCount}
      sidebarOpen={sidebarOpen}
      onToggleSidebar={handleToggleSidebar}
      onSelectChapter={handleSelectChapter}
      onSelectSection={selectSection}
      onResetProgress={handleResetProgress}
    />
  );
}
