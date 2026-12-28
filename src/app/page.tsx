"use client";

import { useEffect, useState } from "react";
import { clearProgress, loadProgress, saveProgress } from "@/lib/progress";
import type { SectionId } from "@/data/chapter3";
import type { Section4Id } from "@/data/chapter4";
import type { Section6Id } from "@/data/chapter6";
import { LectureShell } from "@/components/ui/LectureShell";
import type { ChapterId } from "@/components/ui/FormulaDrawer";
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
import { useSection61 } from "@/components/sections/Section61";
import { useSection62 } from "@/components/sections/Section62";
import { useSection63 } from "@/components/sections/Section63";
import { useSection64 } from "@/components/sections/Section64";
import { useSection65 } from "@/components/sections/Section65";
import { useSection66 } from "@/components/sections/Section66";

type AnySectionId = SectionId | Section4Id | Section6Id;

interface ViewProps {
  onSelectChapter: (ch: ChapterId) => void;
  onSelectSection: (id: string) => void;
  onResetProgress: () => void;
}

function makeView(
  chapter: ChapterId,
  section: AnySectionId,
  useSection: () => { leftPane: React.ReactNode; rightPane: React.ReactNode },
) {
  return function SectionView({ onSelectChapter, onSelectSection, onResetProgress }: ViewProps) {
    const { leftPane, rightPane } = useSection();
    return (
      <LectureShell
        activeChapter={chapter}
        activeSection={section}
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
  "6.1": makeView("6", "6.1", useSection61),
  "6.2": makeView("6", "6.2", useSection62),
  "6.3": makeView("6", "6.3", useSection63),
  "6.4": makeView("6", "6.4", useSection64),
  "6.5": makeView("6", "6.5", useSection65),
  "6.6": makeView("6", "6.6", useSection66),
};

export default function Page() {
  const [section, setSection] = useState<AnySectionId>("6.1");

  // Restore saved progress after mount (client-only: first render must match SSR).
  useEffect(() => {
    const saved = loadProgress().section;
    if (saved && saved in VIEWS && saved !== section) setSection(saved as AnySectionId);
  }, []);

  const [resetCount, setResetCount] = useState(0);

  const selectSection = (id: string) => {
    setSection(id as AnySectionId);
    saveProgress({ section: id });
  };

  // Reset: wipe stored progress AND remount the view so in-memory state
  // (visited topics, check answers) clears with it.
  const handleResetProgress = () => {
    clearProgress();
    setSection("6.1");
    setResetCount((c) => c + 1);
  };

  const handleSelectChapter = (ch: ChapterId) => {
    if (ch === "3" && !section.startsWith("3.")) selectSection("3.1");
    if (ch === "4" && !section.startsWith("4.")) selectSection("4.1");
    if (ch === "6" && !section.startsWith("6.")) selectSection("6.1");
  };

  const ActiveView = VIEWS[section];
  return (
    <ActiveView
      key={resetCount}
      onSelectChapter={handleSelectChapter}
      onSelectSection={selectSection}
      onResetProgress={handleResetProgress}
    />
  );
}
