"use client";

import { fmt, type Matrix } from "@/lib/linalg";

export function MatrixGridInput({
 label,
 matrix,
 onChange,
 min = -15,
 max = 15,
 step = 1,
}: {
 label?: string;
 matrix: readonly (readonly number[])[];
 onChange: (next: number[][]) => void;
 min?: number;
 max?: number;
 step?: number;
}) {
 const cols = matrix[0]?.length ?? 0;
 return (
  <div className="inline-flex max-w-full flex-col gap-2">
   {label && <span className="font-sans text-xs font-semibold text-[#1A1A1A] dark:text-[#E4E4E7]">{label}</span>}
   <div className="inline-flex max-w-full items-stretch overflow-x-auto rounded-xl border border-[#E5E5E7] bg-white p-2.5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
     {matrix.map((row, i) =>
      row.map((val, j) => (
       <input
        key={`${i}-${j}`}
        type="number"
        step={step}
        min={min}
        max={max}
        value={Number.isFinite(val) ? Number(val.toFixed(2)) : 0}
        onChange={(e) => {
         const parsed = parseFloat(e.target.value);
         if (Number.isNaN(parsed)) return;
         const next = matrix.map((r) => [...r]);
         next[i][j] = Math.max(min, Math.min(max, parsed));
         onChange(next);
        }}
        className="num w-11 rounded-lg border border-[#E5E5E7] bg-[#FAFAF8] py-1 text-center font-mono text-xs font-semibold text-[#1A1A1A] transition-colors duration-200 focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#2A2A2E] dark:bg-[#111113] dark:text-white dark:focus:border-[#2563EB]"
       />
      )),
     )}
    </div>
   </div>
  </div>
 );
}

export function MatrixDisplay({
 label,
 matrix,
 pivotCols = [],
 dividerCol,
 digits = 2,
}: {
 label?: string;
 matrix: Matrix;
 pivotCols?: readonly number[];
 dividerCol?: number;
 digits?: number;
}) {
 const cols = matrix[0]?.length ?? 0;
 return (
  <div className="inline-flex max-w-full flex-col gap-2">
   {label && <span className="font-sans text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">{label}</span>}
   <div className="inline-flex max-w-full items-stretch overflow-x-auto rounded-xl border border-[#E5E5E7] bg-white px-3 py-2.5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
    <table className="border-collapse font-mono text-xs">
     <tbody>
      {matrix.map((row, i) => (
       <tr key={i}>
        {row.map((val, j) => {
         const isPivotCol = pivotCols.includes(j);
         const isLeadingOne =
          isPivotCol && Math.abs(val - 1) < 1e-6 && row.slice(0, j).every((x) => Math.abs(x) < 1e-6);
         const borderLeft =
          dividerCol !== undefined && j === dividerCol
           ? "border-l border-dashed border-[#1A1A1A]/40 pl-3 dark:border-white/30"
           : "";
         return (
          <td
           key={j}
           className={`px-2 py-1 text-right ${borderLeft} ${
            isLeadingOne
             ? "rounded-md bg-[#10B981]/20 font-bold text-[#059669] dark:text-[#6EE7B7]"
             : isPivotCol
              ? "font-semibold text-[#1A1A1A] dark:text-[#93C5FD]"
              : "text-[#555555] dark:text-[#D4D4D8]"
           }`}
          >
           {fmt(val, digits)}
          </td>
         );
        })}
       </tr>
      ))}
     </tbody>
    </table>
   </div>
   {cols > 0 && pivotCols.length > 0 && (
    <div className="font-mono text-[11px] font-semibold text-[#555555] dark:text-[#A1A1AA]">
     Pivot cols: {pivotCols.map((c) => c + 1).join(", ")}
    </div>
   )}
  </div>
 );
}
