/**
 * Chapter 2 — Determinants.
 * Curriculum metadata, quick-reference formulas/theorems, concept checks, and textbook presets
 * (Anton, Rorres & Kaul, Elementary Linear Algebra, 12th ed.).
 */
import type { ConceptCheck, FormulaEntry, LabMeta, TopicMeta } from "./chapter3";

export type Section2Id = "2.1" | "2.2" | "2.3";

export interface Section2Meta {
  readonly id: Section2Id;
  readonly title: string;
  readonly short: string;
  readonly blurb: string;
  readonly topics: readonly TopicMeta[];
  readonly labs: readonly LabMeta[];
}

export const SECTIONS_CH2: readonly Section2Meta[] = [
  {
    id: "2.1",
    title: "2.1 · Determinants by Cofactor Expansion",
    short: "2.1 Cofactor Expansion",
    blurb: "Minors Mᵢⱼ, cofactors Cᵢⱼ = (−1)ⁱ⁺ʲ Mᵢⱼ, checkerboard signs, 2×2/3×3 arrow rule, and triangular shortcut.",
    topics: [
      { id: "t21-cofactor", title: "Minors, cofactors & Thm 2.1.1" },
      { id: "t21-arrow", title: "2×2 & 3×3 arrow rule" },
      { id: "t21-tri", title: "Triangular shortcut (Thm 2.1.2)" },
      { id: "t21-check", title: "Concept check" },
    ],
    labs: [
      { id: "cofactor", title: "Cofactor & Minor Explorer", kind: "3D" },
      { id: "arrow", title: "2×2 / 3×3 Arrow Rule", kind: "2D" },
    ],
  },
  {
    id: "2.2",
    title: "2.2 · Evaluating Determinants by Row Reduction",
    short: "2.2 Row Reduction",
    blurb: "How row swaps (×−1), row scaling (×k), and row replacements (×1) affect det(A), plus column operations.",
    topics: [
      { id: "t22-ops", title: "Row operations & det (Thm 2.2.3)" },
      { id: "t22-ex", title: "Examples 3 & 4 (Row & Col ops)" },
      { id: "t22-check", title: "Concept check" },
    ],
    labs: [{ id: "tracker", title: "Row-Op Det Tracker", kind: "3D" }],
  },
  {
    id: "2.3",
    title: "2.3 · Properties of Determinants, Adjoint & Cramer's Rule",
    short: "2.3 Adjoint & Cramer",
    blurb: "det(AB) = det(A)det(B), det(Aᵀ) = det(A), invertibility, adjoint inverse A⁻¹ = adj(A)/det(A), and Cramer's Rule.",
    topics: [
      { id: "t23-props", title: "Determinant properties & traps" },
      { id: "t23-adj", title: "Adjoint inverse (Thm 2.3.6)" },
      { id: "t23-cramer", title: "Cramer's Rule (Thm 2.3.8)" },
      { id: "t23-check", title: "Concept check" },
    ],
    labs: [
      { id: "adj", title: "Adjoint Inverse & Props", kind: "3D" },
      { id: "cramer", title: "Cramer's Rule Visualizer", kind: "3D" },
    ],
  },
];

export interface FormulaGroupCh2 {
  readonly section: Section2Id;
  readonly title: string;
  readonly entries: readonly FormulaEntry[];
}

export const FORMULAS_CH2: readonly FormulaGroupCh2[] = [
  {
    section: "2.1",
    title: "Cofactor Expansion",
    entries: [
      { name: "Cofactor definition", tex: String.raw`C_{ij} = (-1)^{i+j} M_{ij}` },
      { name: "Cofactor expansion", ref: "Thm 2.1.1", tex: String.raw`\det(A) = \sum_{j=1}^n a_{ij}C_{ij} = \sum_{i=1}^n a_{ij}C_{ij}` },
      { name: "Triangular determinant", ref: "Thm 2.1.2", tex: String.raw`\det(A) = a_{11}a_{22}\cdots a_{nn}\quad(A\text{ triangular})` },
    ],
  },
  {
    section: "2.2",
    title: "Row Reduction & Determinants",
    entries: [
      {
        name: "Effect of row operations",
        ref: "Thm 2.2.3",
        tex: String.raw`R_i\leftrightarrow R_j \Rightarrow -\det(A),\quad kR_i \Rightarrow k\det(A),\quad R_j+kR_i \Rightarrow \det(A)`,
      },
      { name: "Zero determinant tests", ref: "Thm 2.2.1 & 2.2.5", tex: String.raw`\text{Zero row/col or proportional rows/cols} \implies \det(A) = 0` },
    ],
  },
  {
    section: "2.3",
    title: "Properties, Adjoint & Cramer's Rule",
    entries: [
      { name: "Product, transpose & inverse", ref: "Thm 2.3.3–2.3.5", tex: String.raw`\det(AB)=\det(A)\det(B),\quad \det(A^T)=\det(A),\quad \det(A^{-1})=\frac{1}{\det(A)}` },
      { name: "Scalar multiple trap", ref: "Thm 2.3.1", tex: String.raw`\det(kA) = k^n \det(A),\qquad \det(A+B) \ne \det(A)+\det(B)\text{ in general}` },
      { name: "Adjoint inverse", ref: "Thm 2.3.6", tex: String.raw`\operatorname{adj}(A) = C^T,\qquad A^{-1} = \frac{1}{\det(A)}\operatorname{adj}(A)` },
      { name: "Cramer's Rule", ref: "Thm 2.3.8", tex: String.raw`x_j = \frac{\det(A_j)}{\det(A)}\quad(j=1,\dots,n)` },
    ],
  },
];

export const CONCEPT_CHECKS_CH2: Readonly<Record<Section2Id, readonly ConceptCheck[]>> = {
  "2.1": [
    {
      id: "c21-1",
      statement: String.raw`The diagonal arrow trick works for computing determinants of $4 \times 4$ matrices.`,
      answer: false,
      explanation: String.raw`The arrow trick works **only** for $2 \times 2$ and $3 \times 3$ matrices; for $n \ge 4$ it misses terms and fails!`,
    },
    {
      id: "c21-2",
      statement: String.raw`Cofactor expansion yields the exact same determinant regardless of which row or column is chosen.`,
      answer: true,
      explanation: String.raw`Theorem 2.1.1: pick whichever row or column has the most zeros to save arithmetic.`,
    },
    {
      id: "c21-3",
      statement: String.raw`The determinant of a $4 \times 4$ lower triangular matrix is the product of its four main diagonal entries.`,
      answer: true,
      explanation: String.raw`Theorem 2.1.2 applies to all upper triangular, lower triangular, and diagonal matrices.`,
    },
  ],
  "2.2": [
    {
      id: "c22-1",
      statement: String.raw`Adding a multiple of one row of $A$ to another row changes $\det(A)$.`,
      answer: false,
      explanation: String.raw`Theorem 2.2.3(c): row replacement leaves the determinant completely **unchanged** ($\times 1$).`,
    },
    {
      id: "c22-2",
      statement: String.raw`Swapping two rows of a matrix multiplies its determinant by $-1$.`,
      answer: true,
      explanation: String.raw`Theorem 2.2.3(b): each row interchange reverses the sign of $\det(A)$.`,
    },
    {
      id: "c22-3",
      statement: String.raw`If two rows of a square matrix are proportional, then $\det(A) = 0$.`,
      answer: true,
      explanation: String.raw`Theorem 2.2.5: one row replacement creates a row of zeros, forcing $\det(A) = 0$.`,
    },
  ],
  "2.3": [
    {
      id: "c23-1",
      statement: String.raw`For all $n \times n$ matrices $A$ and $B$, $\det(A + B) = \det(A) + \det(B)$.`,
      answer: false,
      explanation: String.raw`Classic trap (Example 1)! For $A = B = I_2$, $\det(I_2 + I_2) = \det(2I_2) = 4 \ne 1 + 1 = 2$.`,
    },
    {
      id: "c23-2",
      statement: String.raw`If $A$ is an invertible $3 \times 3$ matrix with $\det(A) = 5$, then $\det(2A) = 40$ and $\det(A^{-1}) = 1/5$.`,
      answer: true,
      explanation: String.raw`$\det(2A) = 2^3\det(A) = 8(5) = 40$ and $\det(A^{-1}) = 1/\det(A) = 1/5$.`,
    },
    {
      id: "c23-3",
      statement: String.raw`Cramer's Rule can be used to solve $A\mathbf{x} = \mathbf{b}$ whenever $\det(A) \ne 0$.`,
      answer: true,
      explanation: String.raw`Theorem 2.3.8: when $\det(A) \ne 0$, the unique solution is $x_j = \det(A_j)/\det(A)$.`,
    },
  ],
};

/* Chapter 2 Textbook Presets */
export const EX21_TRIANGULAR_4X4 = [
  [2, 0, 0, 0],
  [5, -3, 0, 0],
  [1, 4, 5, 0],
  [-2, 7, 1, 2],
];

export const EX22_EX3_MATRIX = [
  [0, 1, 5],
  [3, -6, 9],
  [2, 6, 1],
];

export const EX22_EX4_MATRIX = [
  [1, 0, 0, 3],
  [2, 7, 0, 6],
  [0, 6, 3, 0],
  [7, 3, 1, -5],
];

export const EX23_ADJOINT_MATRIX = [
  [3, 2, -1],
  [1, 6, 3],
  [2, -4, 0],
];

export const EX23_CRAMER = {
  A: [
    [1, 0, 2],
    [-3, 4, 6],
    [-1, -2, 3],
  ],
  b: [6, 30, 8],
};
