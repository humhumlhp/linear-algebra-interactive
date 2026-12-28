import type { ChapterId } from "@/lib/courseMeta";
import type { Matrix, Vec } from "@/lib/linalg";

export type TechLabId = "T1" | "T2" | "T3" | "T4";

export interface TechLabMeta {
  readonly id: TechLabId;
  readonly chapter: ChapterId;
  readonly sectionRef: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly summary: string;
}

export const TECH_LABS: readonly TechLabMeta[] = [
  {
    id: "T1",
    chapter: "1",
    sectionRef: "Section 1.5 · Technology Lab T1",
    title: "Block Matrix Inversion via Schur Complement",
    shortTitle: "T1 · Block Inversion",
    summary:
      "Partition a 4×4 matrix into 2×2 blocks [[A, B], [C, D]], compute its inverse with the Schur-complement formula S = D − C A⁻¹ B, and verify against direct 4×4 Gauss–Jordan.",
  },
  {
    id: "T2",
    chapter: "2",
    sectionRef: "Section 2.3 · Technology Lab T2",
    title: "Numerical Conditioning (ε → 0) & 4×4 Decimal Determinant",
    shortTitle: "T2 · Conditioning & Det",
    summary:
      "Slide ε from 10⁻¹ down to 10⁻¹² in [[1, 1], [1, 1+ε]] to watch det(A) → 0 and A⁻¹, κ(A) blow up, plus evaluate the Anton §2.3 T1 4×4 decimal determinant.",
  },
  {
    id: "T3",
    chapter: "4",
    sectionRef: "Sections 4.3 & 4.9 · Technology Lab T3",
    title: "Polynomial Span via Ax & Submatrix Rank Criterion",
    shortTitle: "T3 · Span & Submatrix Rank",
    summary:
      "Test whether p(x) = 1 + x + x² + x³ lies in span{p₁, p₂, p₃} via Ax = p, and inspect all k×k submatrix determinants of the 4×5 matrix from Anton Ch. 4 T1 to verify rank(A) = k.",
  },
  {
    id: "T4",
    chapter: "6",
    sectionRef: "Section 6.4 · Technology Lab T4",
    title: "Overdetermined Quadratic-Fit Least Squares & Plot",
    shortTitle: "T4 · Quadratic Least Squares",
    summary:
      "Solve the 4×3 overdetermined quadratic-fit system via normal equations (AᵀA)x̂ = Aᵀb, inspect residuals and orthogonality, and plot the fitted parabola alongside the data points.",
  },
];

export function defaultLabForChapter(chapter: ChapterId): TechLabId {
  if (chapter === "1") return "T1";
  if (chapter === "2") return "T2";
  if (chapter === "4") return "T3";
  if (chapter === "6") return "T4";
  if (chapter === "3") return "T3";
  return "T2";
}

/* ---------- Lab T1 Presets (4×4 Partitioned Block Matrices) ---------- */

export const LAB_T1_PRESETS: readonly { readonly id: string; readonly label: string; readonly M: Matrix }[] = [
  {
    id: "symmetric-spd",
    label: "Well-conditioned 4×4 (SPD)",
    M: [
      [2, 1, 0, 1],
      [1, 3, 1, 0],
      [0, 1, 4, 1],
      [1, 0, 1, 2],
    ],
  },
  {
    id: "block-upper",
    label: "Block Upper-Triangular (C = 0)",
    M: [
      [1, 2, 3, 1],
      [0, 1, 2, -1],
      [0, 0, 2, 1],
      [0, 0, 1, 1],
    ],
  },
  {
    id: "singular-a",
    label: "Trap: Singular A block (fails Schur!)",
    M: [
      [1, 2, 0, 1],
      [2, 4, 1, 0],
      [0, 1, 2, 0],
      [1, 0, 0, 3],
    ],
  },
];

/* ---------- Lab T2 Preset (Anton §2.2 / §2.3 T1 4×4 Decimal Matrix) ---------- */

export const LAB_T2_DECIMAL_4X4: Matrix = [
  [4.2, -1.3, 1.1, 6.0],
  [0.0, 0.0, -3.2, 3.4],
  [4.5, 1.3, 0.0, 14.8],
  [4.7, 1.0, 3.4, 2.3],
];

/* ---------- Lab T3 Presets (Anton §4.3 T2 & §4.9 T1) ---------- */

export const LAB_T3_POLY_SPAN = {
  /** Columns are p1 = 8 - 2x + x^2 - 4x^3, p2 = -3 + 9x + 11x^2 + 6x^3, p3 = 13 - x + 2x^2 + 4x^3 */
  A: [
    [8, -3, 13],
    [-2, 9, -1],
    [1, 11, 2],
    [-4, 6, 4],
  ] as Matrix,
  /** Target polynomial p(x) = 1 + x + x^2 + x^3 */
  p: [1, 1, 1, 1] as Vec,
  /** A known in-span target: 6 p1 + 17 p2 - 9 p3 (Anton §4.3 T1) */
  inSpanTarget: [-120, 150, 175, 42] as Vec,
};

export const LAB_T3_SUBMATRIX_4X5: Matrix = [
  [3, -1, 3, 2, 5],
  [5, -3, 2, 3, 4],
  [1, -3, -5, 0, -7],
  [7, -5, 1, 4, 1],
];

/* ---------- Lab T4 Preset (Anton §6.4 Overdetermined 4×3 Quadratic Fit) ---------- */

export const LAB_T4_QUADRATIC_SYSTEM = {
  /** x1 t^2 + x2 t + x3 = y for t = 1, 2, 3, 4 */
  ts: [1, 2, 3, 4] as readonly number[],
  A: [
    [1, 1, 1],
    [4, 2, 1],
    [9, 3, 1],
    [16, 4, 1],
  ] as Matrix,
  b: [1, 10, 9, 16] as Vec,
};
