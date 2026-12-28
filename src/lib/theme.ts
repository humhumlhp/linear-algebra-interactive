"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const listeners = new Set<() => void>();

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

export function setTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Minimalist canvas palette: paper/ink chrome, muted data hues for vectors. */
export interface Palette {
  bg: string;
  grid: string;
  gridMajor: string;
  axis: string;
  text: string;
  muted: string;
  u: string;
  v: string;
  w: string;
  r: string;
  x: string;
  accent: string;
  good: string;
  bad: string;
  warn: string;
  fill: string;
}

const LIGHT: Palette = {
  bg: "#FFFFFF",
  grid: "#EFEFF0",
  gridMajor: "#E2E2E4",
  axis: "#74747B",
  text: "#1C1C1E",
  muted: "#74747B",
  u: "#2563EB",
  v: "#B45309",
  w: "#0F766E",
  r: "#BE123C",
  x: "#74747B",
  accent: "#1C1C1E",
  good: "#0F766E",
  bad: "#B91C1C",
  warn: "#B45309",
  fill: "rgba(28, 28, 30, 0.06)",
};

const DARK: Palette = {
  bg: "#18181B",
  grid: "#232326",
  gridMajor: "#2E2E33",
  axis: "#A1A1AA",
  text: "#F4F4F5",
  muted: "#A1A1AA",
  u: "#6BA1FF",
  v: "#FBBF24",
  w: "#5EEAD4",
  r: "#F87171",
  x: "#A1A1AA",
  accent: "#F4F4F5",
  good: "#34D399",
  bad: "#F87171",
  warn: "#FBBF24",
  fill: "rgba(244, 244, 245, 0.06)",
};

export function paletteFor(theme: Theme): Palette {
  return theme === "dark" ? DARK : LIGHT;
}

export function usePalette(): Palette {
  return paletteFor(useTheme());
}
