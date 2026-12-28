"use client";

import type { ReactNode } from "react";

export type CalloutKind = "theorem" | "definition" | "example" | "remark";

/** Minimalist callout: one hairline card per kind; the label carries the meaning, not color. */
const SHELL = "border border-[#E7E7E9] bg-white dark:border-[#2A2A2E] dark:bg-[#18181B]";
const BADGE = "bg-[#1C1C1E] text-white dark:bg-white dark:text-[#1C1C1E]";
const STYLES: Record<CalloutKind, { shell: string; badge: string; dot: string; label: string }> = {
 theorem: { shell: SHELL, badge: BADGE, dot: "bg-white dark:bg-[#111113]", label: "Theorem" },
 definition: { shell: SHELL, badge: BADGE, dot: "bg-white dark:bg-[#111113]", label: "Definition" },
 example: { shell: SHELL, badge: BADGE, dot: "bg-white dark:bg-[#111113]", label: "Example" },
 remark: { shell: SHELL, badge: BADGE, dot: "bg-white dark:bg-[#111113]", label: "Note" },
};

export function Callout({
 kind,
 title,
 tag,
 action,
 children,
}: {
 kind: CalloutKind;
 title: string;
 tag?: string;
 action?: { label: string; onClick: () => void };
 children: ReactNode;
}) {
 const s = STYLES[kind];
 return (
  <div className={`my-6 rounded-lg p-4 sm:p-5 ${s.shell}`}>
   <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-wrap items-center gap-2">
     <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${s.badge}`}
     >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {tag ?? s.label}
     </span>
     <h4 className="font-display text-[0.95rem] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
      {title}
     </h4>
    </div>
    {action && (
     <button
      type="button"
      onClick={action.onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E7E9] bg-white px-3 py-1 font-sans text-[11px] font-semibold text-[#2563EB] transition hover:bg-[#2563EB] hover:text-white active:scale-[0.98] dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#6BA1FF] dark:hover:bg-[#2563EB] dark:hover:text-white"
     >
      <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
       <path d="M6.3 2.84A1.5 1.5 0 0 0 4 4.11v11.78a1.5 1.5 0 0 0 2.3 1.27l9.344-5.891a1.5 1.5 0 0 0 0-2.538L6.3 2.84Z" />
      </svg>
      {action.label}
     </button>
    )}
   </div>
   <div className="prose-lecture text-[0.92rem] leading-relaxed">{children}</div>
  </div>
 );
}
