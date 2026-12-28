"use client";

import type { ReactNode } from "react";
import { fmt } from "@/lib/linalg";

export function Slider({
 label,
 value,
 min,
 max,
 step = 0.1,
 onChange,
 display,
 color,
}: {
 label: ReactNode;
 value: number;
 min: number;
 max: number;
 step?: number;
 onChange: (v: number) => void;
 display?: string;
 color?: string;
}) {
 return (
  <label className="glass-tile flex flex-col gap-1.5 px-3 py-2">
   <div className="flex items-center justify-between gap-2 font-sans text-xs">
    <span className="font-semibold text-[#1C1C1E]/85 dark:text-slate-200" style={color ? { color } : undefined}>
     {label}
    </span>
    <span className="rounded-md border border-[#74747B]/30 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#1C1C1E] dark:border-white/15 dark:bg-white/10 dark:text-white">
     {display ?? fmt(value, 2)}
    </span>
   </div>
   <input
    type="range"
    className="slider"
    min={min}
    max={max}
    step={step}
    value={value}
    onChange={(e) => onChange(parseFloat(e.target.value))}
   />
  </label>
 );
}

export function VecInput<T extends readonly number[]>({
 label,
 value,
 onChange,
 color,
 step = 1,
 min = -10,
 max = 10,
 axisNames = ["x", "y", "z", "w"],
}: {
 label: ReactNode;
 value: T;
 onChange: (next: T) => void;
 color?: string;
 step?: number;
 min?: number;
 max?: number;
 axisNames?: readonly string[];
}) {
 return (
  <div className="glass-tile inline-flex max-w-full flex-wrap items-center gap-1.5 px-2.5 py-1.5">
   <span className="min-w-[2rem] font-sans text-xs font-bold" style={color ? { color } : undefined}>
    {label}
   </span>
   <span className="font-mono text-xs text-slate-400">(</span>
   {value.map((comp, i) => (
    <div key={i} className="flex items-center gap-0.5">
     <span className="font-mono text-[10px] text-slate-400">{axisNames[i] ?? i + 1}</span>
     <input
      type="number"
      className="num w-12 rounded-lg border border-[#74747B]/30 bg-white px-1 py-0.5 text-center font-mono text-xs font-semibold tabular-nums text-[#1C1C1E] focus:border-[#1C1C1E] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-white/10 dark:text-white"
      value={Number.isFinite(comp) ? Number(comp.toFixed(2)) : 0}
      step={step}
      min={min}
      max={max}
      onChange={(e) => {
       const parsed = parseFloat(e.target.value);
       if (Number.isNaN(parsed)) return;
       const next = [...value];
       next[i] = Math.max(min, Math.min(max, parsed));
       onChange(next as unknown as T);
      }}
     />
     {i < value.length - 1 && <span className="font-mono text-xs text-slate-400">,</span>}
    </div>
   ))}
   <span className="font-mono text-xs text-slate-400">)</span>
  </div>
 );
}

export function PillTabs<T extends string>({
 options,
 value,
 onChange,
}: {
 options: readonly { id: T; label: string; badge?: string }[];
 value: T;
 onChange: (v: T) => void;
}) {
 return (
  <div className="inline-flex max-w-full flex-wrap gap-1 rounded-full border border-[#E7E7E9] bg-white p-1 dark:border-[#2A2A2E] dark:bg-[#18181B]">
   {options.map((opt) => {
    const active = opt.id === value;
    return (
     <button
      key={opt.id}
      type="button"
      onClick={() => onChange(opt.id)}
      className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-sans text-xs font-semibold transition active:scale-[0.98] ${
       active
        ? "bg-[#1C1C1E] text-white "
        : "text-[#1C1C1E]/80 hover:bg-[#FAFAF8] hover:text-[#1C1C1E] dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white"
      }`}
     >
      <span>{opt.label}</span>
      {opt.badge && (
       <span
        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
         active ? "bg-white/20 text-white" : "bg-[#FAFAF8] text-slate-600 dark:bg-white/10 dark:text-slate-300"
        }`}
       >
        {opt.badge}
       </span>
      )}
     </button>
    );
   })}
  </div>
 );
}

export function PresetBar({
 presets,
 activeId,
 onSelect,
}: {
 presets: readonly { id: string; label: string }[];
 activeId?: string;
 onSelect: (id: string) => void;
}) {
 return (
  <div className="flex flex-wrap items-center gap-1.5">
   <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">Presets</span>
   {presets.map((p) => (
    <button
     key={p.id}
     type="button"
     onClick={() => onSelect(p.id)}
     className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-semibold transition ${
      activeId === p.id
       ? "border-[#1C1C1E]/40 bg-[#1C1C1E]/15 text-[#1C1C1E] dark:border-white/30 dark:bg-white/20 dark:text-white"
       : "border-[#74747B]/30 bg-white text-[#1C1C1E]/75 hover:bg-[#FAFAF8] hover:text-[#1C1C1E] dark:border-white/15 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/20 dark:hover:text-white"
     }`}
    >
     {p.label}
    </button>
   ))}
  </div>
 );
}

export function Toggle({
 label,
 checked,
 onChange,
}: {
 label: string;
 checked: boolean;
 onChange: (v: boolean) => void;
}) {
 return (
  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#74747B]/30 bg-white px-3 py-1 font-sans text-[11px] font-semibold text-[#1C1C1E]/85 transition hover:bg-white/85 dark:border-white/15 dark:bg-white/10 dark:text-slate-200">
   <input
    type="checkbox"
    checked={checked}
    onChange={(e) => onChange(e.target.checked)}
    className="h-3.5 w-3.5 accent-[#1C1C1E]"
   />
   <span>{label}</span>
  </label>
 );
}

export function MetricCard({
 label,
 children,
 accent,
}: {
 label: string;
 children: ReactNode;
 accent?: string;
}) {
 return (
  <div className="glass-tile px-3 py-2.5">
   <div className="flex items-center gap-1.5">
    {accent && <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: accent }} />}
    <span className="font-sans text-[10px] font-semibold uppercase leading-snug tracking-wider text-slate-500 dark:text-slate-400">
     {label}
    </span>
   </div>
   <div
    className="mt-1 font-mono text-xs font-semibold tabular-nums text-[#1C1C1E] dark:text-white"
    style={accent ? { color: accent } : undefined}
   >
    {children}
   </div>
  </div>
 );
}
