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
  <div className="inline-flex max-w-full flex-col gap-1.5">
   {label && <span className="font-sans text-xs font-semibold text-[#1C1C1E]/85 dark:text-slate-200">{label}</span>}
   <div className="inline-flex max-w-full items-stretch overflow-x-auto rounded-lg border border-[#E7E7E9] bg-white px-2 py-1.5 dark:border-[#2A2A2E] dark:bg-[#18181B]">
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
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
        className="num w-10 rounded-lg border border-[#74747B]/30 bg-white py-0.5 text-center font-mono text-xs font-semibold text-[#1C1C1E] focus:border-[#1C1C1E] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-white/10 dark:text-white sm:w-11"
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
  <div className="inline-flex max-w-full flex-col gap-1.5">
   {label && <span className="font-sans text-[11px] font-semibold text-slate-500 dark:text-slate-400">{label}</span>}
   <div className="inline-flex max-w-full items-stretch overflow-x-auto rounded-lg border border-[#E7E7E9] bg-white px-2.5 py-2 dark:border-[#2A2A2E] dark:bg-[#18181B]">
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
           ? "border-l border-dashed border-[#1C1C1E]/50 pl-2.5"
           : "";
         return (
          <td
           key={j}
           className={`px-1.5 py-0.5 text-right ${borderLeft} ${
            isLeadingOne
             ? "rounded-md bg-[#10B981]/20 font-bold text-[#059669] dark:text-[#6EE7B7]"
             : isPivotCol
              ? "font-semibold text-[#1C1C1E] dark:text-[#74747B]"
              : "text-[#1C1C1E]/85 dark:text-slate-300"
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
    <div className="font-mono text-[10px] font-semibold text-[#1C1C1E] dark:text-[#74747B]">
     Pivot cols: {pivotCols.map((c) => c + 1).join(", ")}
    </div>
   )}
  </div>
 );
}
