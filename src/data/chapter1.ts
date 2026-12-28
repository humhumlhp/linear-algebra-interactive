/**
 * Chapter 1 — Systems of Linear Equations and Matrices.
 * Curriculum metadata, quick-reference formulas/theorems, concept checks, and textbook presets
 * (Anton, Rorres & Kaul, Elementary Linear Algebra, 12th ed.).
 */
import type { ConceptCheck, FormulaEntry, LabMeta, TopicMeta } from "./chapter3";

export type Section1Id = "1.1" | "1.3" | "1.5" | "1.7" | "1.8";

export interface Section1Meta {
  readonly id: Section1Id;
  readonly title: string;
  readonly short: string;
  readonly blurb: string;
  readonly topics: readonly TopicMeta[];
  readonly labs: readonly LabMeta[];
}

export const SECTIONS_CH1: readonly Section1Meta[] = [
  {
    id: "1.1",
    title: "1.1–1.2 · Linear Systems & Gaussian Elimination",
    short: "1.1–1.2 Systems & RREF",
    blurb: "Geometric intersections of lines and planes, augmented matrices [A | b], elementary row operations, REF, and RREF.",
    topics: [
      { id: "t11-geom", title: "Linear systems & geometry" },
      { id: "t11-rref", title: "REF / RREF & 4 rules" },
      { id: "t11-check", title: "Concept check" },
    ],
    labs: [
      { id: "intersect", title: "2D/3D Intersections", kind: "2D/3D" },
      { id: "rref", title: "REF / RREF Sandbox", kind: "R⁴" },
    ],
  },
  {
    id: "1.3",
    title: "1.3–1.4 · Matrix Operations & Algebraic Properties",
    short: "1.3–1.4 Matrix Ops & A⁻¹",
    blurb: "Matrix multiplication (row × column), non-commutativity AB ≠ BA, transposes, and the 2×2 inverse formula.",
    topics: [
      { id: "t13-mul", title: "Matrix multiplication & AB ≠ BA" },
      { id: "t13-inv2", title: "2×2 inverse (Thm 1.4.5)" },
      { id: "t13-check", title: "Concept check" },
    ],
    labs: [
      { id: "mult", title: "Interactive Multiplier", kind: "2D" },
      { id: "inv2", title: "2×2 Determinant & Inverse", kind: "2D" },
    ],
  },
  {
    id: "1.5",
    title: "1.5–1.6 · Elementary Matrices, A⁻¹ & Equivalence",
    short: "1.5–1.6 Elem. Matrices",
    blurb: "Elementary matrices E, Gauss–Jordan inversion [A | I] → [I | A⁻¹], Theorem 1.5.3 equivalences, and x = A⁻¹b.",
    topics: [
      { id: "t15-elem", title: "Elementary matrices (Thm 1.5.1)" },
      { id: "t15-inv", title: "Inversion & Equivalence (Thm 1.5.3)" },
      { id: "t15-solve", title: "Solving Ax = b via A⁻¹" },
      { id: "t15-check", title: "Concept check" },
    ],
    labs: [
      { id: "elem", title: "Elementary Playground", kind: "3D" },
      { id: "invlab", title: "[A | I] → [I | A⁻¹] Lab", kind: "3D" },
    ],
  },
  {
    id: "1.7",
    title: "1.7 · Diagonal, Triangular, and Symmetric Matrices",
    short: "1.7 Special Matrices",
    blurb: "Structure, inverses, and products of diagonal, upper/lower triangular (Thm 1.7.1), and symmetric (A = Aᵀ) matrices.",
    topics: [
      { id: "t17-diag", title: "Diagonal & triangular (Thm 1.7.1)" },
      { id: "t17-sym", title: "Symmetric matrices & AAᵀ" },
      { id: "t17-check", title: "Concept check" },
    ],
    labs: [{ id: "anatomy", title: "Matrix Anatomy Inspector", kind: "3D" }],
  },
  {
    id: "1.8",
    title: "1.8–1.9 · Matrix Transformations & Geometric Operators",
    short: "1.8–1.9 Linear Transforms",
    blurb: "2D matrix operators acting on the unit square and basis e₁, e₂: rotations, reflections, scaling, shears, and composition.",
    topics: [
      { id: "t18-ops", title: "Standard 2D matrix operators" },
      { id: "t18-comp", title: "Composition T₁ ∘ T₂ & order" },
      { id: "t18-check", title: "Concept check" },
    ],
    labs: [{ id: "trans2d", title: "2D Transform Sandbox", kind: "2D" }],
  },
];

export interface FormulaGroupCh1 {
  readonly section: Section1Id;
  readonly title: string;
  readonly entries: readonly FormulaEntry[];
}

export const FORMULAS_CH1: readonly FormulaGroupCh1[] = [
  {
    section: "1.1",
    title: "Linear Systems & Gaussian Elimination",
    entries: [
      { name: "Solution trichotomy", ref: "Thm 1.6.1", tex: String.raw`\text{Every linear system has } 0,\ 1,\ \text{or }\infty\text{ solutions}` },
      { name: "Elementary row operations", tex: String.raw`R_i \leftrightarrow R_j,\qquad kR_i\ (k\ne0),\qquad R_j + kR_i \to R_j` },
    ],
  },
  {
    section: "1.3",
    title: "Matrix Operations & Properties",
    entries: [
      { name: "Matrix multiplication", tex: String.raw`(AB)_{ij} = \sum_{k=1}^{r} a_{ik}b_{kj},\qquad AB \ne BA\text{ in general}` },
      { name: "Transpose & inverse reversal", ref: "Thm 1.4.6–1.4.8", tex: String.raw`(AB)^T = B^TA^T,\qquad (AB)^{-1} = B^{-1}A^{-1}` },
      { name: "2×2 inverse formula", ref: "Thm 1.4.5", tex: String.raw`A^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}\quad(ad-bc\ne0)` },
    ],
  },
  {
    section: "1.5",
    title: "Elementary Matrices & Equivalences",
    entries: [
      { name: "Row op via elementary matrix", ref: "Thm 1.5.1", tex: String.raw`\text{RowOp}(A) = E A,\qquad E = \text{RowOp}(I)` },
      { name: "Equivalent statements", ref: "Thm 1.5.3", tex: String.raw`A\text{ invertible}\iff A\mathbf{x}=\mathbf{0}\text{ has only }\mathbf{0}\iff \text{RREF}(A)=I\iff A=E_1\cdots E_k` },
      { name: "Unique solution via inverse", ref: "Thm 1.6.2", tex: String.raw`A\text{ invertible}\implies A\mathbf{x}=\mathbf{b}\text{ has unique solution }\mathbf{x}=A^{-1}\mathbf{b}` },
    ],
  },
  {
    section: "1.7",
    title: "Diagonal, Triangular & Symmetric",
    entries: [
      { name: "Triangular closure", ref: "Thm 1.7.1", tex: String.raw`\text{Products and inverses of upper (or lower) triangular matrices stay upper (lower) triangular}` },
      { name: "Symmetric matrices", ref: "Thm 1.7.2–1.7.4", tex: String.raw`A=A^T;\qquad AA^T\text{ and }A^TA\text{ are always symmetric}` },
    ],
  },
  {
    section: "1.8",
    title: "Matrix Transformations",
    entries: [
      { name: "Standard matrix", ref: "Thm 1.8.3", tex: String.raw`A = \begin{bmatrix}T(\mathbf{e}_1) & T(\mathbf{e}_2) & \cdots & T(\mathbf{e}_n)\end{bmatrix}` },
      { name: "2D rotation by θ", tex: String.raw`R_\theta = \begin{bmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{bmatrix}` },
      { name: "Composition", tex: String.raw`(T_1\circ T_2)(\mathbf{x}) = A_1(A_2\mathbf{x}) = (A_1A_2)\mathbf{x}` },
    ],
  },
];

export const CONCEPT_CHECKS_CH1: Readonly<Record<Section1Id, readonly ConceptCheck[]>> = {
  "1.1": [
    {
      id: "c11-1",
      statement: String.raw`A system of linear equations can have exactly two distinct solutions.`,
      answer: false,
      explanation: String.raw`Theorem 1.6.1: every linear system over $\mathbb{R}$ has either $0$, $1$, or infinitely many solutions.`,
    },
    {
      id: "c11-2",
      statement: String.raw`The reduced row echelon form (RREF) of a given matrix is unique.`,
      answer: true,
      explanation: String.raw`While row echelon forms (REF) can vary depending on the sequence of operations, the RREF of any matrix is uniquely determined.`,
    },
    {
      id: "c11-3",
      statement: String.raw`A homogeneous linear system $A\mathbf{x} = \mathbf{0}$ is always consistent.`,
      answer: true,
      explanation: String.raw`The trivial solution $\mathbf{x} = \mathbf{0}$ always satisfies $A\mathbf{0} = \mathbf{0}$.`,
    },
  ],
  "1.3": [
    {
      id: "c13-1",
      statement: String.raw`For all $n \times n$ matrices $A$ and $B$, $(A + B)^2 = A^2 + 2AB + B^2$.`,
      answer: false,
      explanation: String.raw`$(A+B)^2 = A^2 + AB + BA + B^2$, which equals $A^2 + 2AB + B^2$ only when $AB = BA$.`,
    },
    {
      id: "c13-2",
      statement: String.raw`If $A$ and $B$ are invertible $n \times n$ matrices, then $(AB)^{-1} = B^{-1}A^{-1}$.`,
      answer: true,
      explanation: String.raw`Theorem 1.4.6 (socks-and-shoes rule): $(AB)(B^{-1}A^{-1}) = A(BB^{-1})A^{-1} = I$.`,
    },
    {
      id: "c13-3",
      statement: String.raw`A $2 \times 2$ matrix $\begin{bmatrix}a&b\\c&d\end{bmatrix}$ is invertible if and only if $ad - bc \ne 0$.`,
      answer: true,
      explanation: String.raw`Theorem 1.4.5 gives the explicit inverse $A^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$.`,
    },
  ],
  "1.5": [
    {
      id: "c15-1",
      statement: String.raw`Every elementary matrix is invertible, and its inverse is also an elementary matrix.`,
      answer: true,
      explanation: String.raw`Theorem 1.5.2: every elementary row operation can be undone by a single elementary row operation of the same type.`,
    },
    {
      id: "c15-2",
      statement: String.raw`By Theorem 1.5.3, an $n \times n$ matrix $A$ is invertible if and only if $A$ can be expressed as a product of elementary matrices.`,
      answer: true,
      explanation: String.raw`Row-reducing $A$ to $I$ gives $E_k\cdots E_1 A = I \implies A = E_1^{-1}\cdots E_k^{-1}$.`,
    },
    {
      id: "c15-3",
      statement: String.raw`If $A\mathbf{x} = \mathbf{0}$ has a nontrivial solution, then $A$ is still invertible as long as $A$ is square.`,
      answer: false,
      explanation: String.raw`Theorem 1.5.3: $A$ is invertible iff $A\mathbf{x} = \mathbf{0}$ has **only** the trivial solution.`,
    },
  ],
  "1.7": [
    {
      id: "c17-1",
      statement: String.raw`The product of two $n \times n$ upper triangular matrices is always upper triangular.`,
      answer: true,
      explanation: String.raw`Theorem 1.7.1(b): both products and inverses preserve upper (and lower) triangularity.`,
    },
    {
      id: "c17-2",
      statement: String.raw`For any $m \times n$ matrix $A$ (even non-square), both $AA^T$ and $A^TA$ are symmetric.`,
      answer: true,
      explanation: String.raw`$(AA^T)^T = (A^T)^T A^T = AA^T$ and $(A^TA)^T = A^T A$.`,
    },
    {
      id: "c17-3",
      statement: String.raw`The product $AB$ of two symmetric matrices is always symmetric.`,
      answer: false,
      explanation: String.raw`$(AB)^T = B^TA^T = BA$, which equals $AB$ if and only if $A$ and $B$ commute.`,
    },
  ],
  "1.8": [
    {
      id: "c18-1",
      statement: String.raw`The columns of the standard matrix $A$ of a linear transformation $T:\mathbb{R}^2\to\mathbb{R}^2$ are $T(\mathbf{e}_1)$ and $T(\mathbf{e}_2)$.`,
      answer: true,
      explanation: String.raw`Theorem 1.8.3: $A = [T(\mathbf{e}_1)\ \ T(\mathbf{e}_2)]$.`,
    },
    {
      id: "c18-2",
      statement: String.raw`Composing a reflection and a rotation in $\mathbb{R}^2$ gives the same result regardless of the order.`,
      answer: false,
      explanation: String.raw`Composition corresponds to matrix multiplication $A_1 A_2$, which is generally non-commutative ($A_1A_2 \ne A_2A_1$).`,
    },
    {
      id: "c18-3",
      statement: String.raw`Every matrix transformation $T(\mathbf{x}) = A\mathbf{x}$ maps the origin $\mathbf{0}$ to $\mathbf{0}$.`,
      answer: true,
      explanation: String.raw`$A\mathbf{0} = \mathbf{0}$ for every matrix $A$.`,
    },
  ],
};

/* Chapter 1 Presets */
export const EX12_PRESETS = {
  ex3: {
    label: "Ex. 3: Unique solution (3, −1, 0, 5)",
    M: [
      [1, 0, 0, 0, 3],
      [0, 1, 0, 0, -1],
      [0, 0, 1, 0, 0],
      [0, 0, 0, 1, 5],
    ],
    unreduced: [
      [1, 1, 0, 1, 7],
      [0, 1, 2, 0, -1],
      [0, 0, 1, 1, 5],
      [0, 0, 0, 2, 10],
    ],
  },
  ex4inconsistent: {
    label: "Ex. 4(a): Inconsistent (0 = 1 row)",
    M: [
      [1, 2, -1, 3],
      [2, 4, -2, 7],
      [1, 1, 1, 2],
    ],
  },
  ex4parametric: {
    label: "Ex. 4(b): Infinitely many (parametric)",
    M: [
      [1, 2, -1, 3],
      [2, 4, -2, 6],
      [1, 1, 1, 2],
    ],
  },
} as const;
