/**
 * Chapter 4 — General Vector Spaces.
 * Curriculum metadata, quick-reference formulas/theorems, concept checks, and textbook presets
 * (Anton, Rorres & Kaul, Elementary Linear Algebra, 12th ed.).
 */
import type { ConceptCheck, FormulaEntry, LabMeta, TopicMeta } from "./chapter3";

export type Section4Id = "4.1" | "4.2" | "4.3" | "4.4" | "4.5" | "4.6" | "4.7" | "4.8" | "4.9";

export interface Section4Meta {
  readonly id: Section4Id;
  readonly title: string;
  readonly short: string;
  readonly blurb: string;
  readonly topics: readonly TopicMeta[];
  readonly labs: readonly LabMeta[];
}

export const SECTIONS_CH4: readonly Section4Meta[] = [
  {
    id: "4.1",
    title: "Real Vector Spaces",
    short: "Real Vector Spaces",
    blurb: "The 10 vector space axioms, standard spaces (Rⁿ, Mₘₙ, Pₙ, F(−∞, ∞)), and unusual vector spaces.",
    topics: [
      { id: "t41-axioms", title: "Vector space axioms" },
      { id: "t41-examples", title: "Standard & unusual examples" },
      { id: "t41-thm", title: "Theorem 4.1.1" },
      { id: "t41-check", title: "Concept check" },
    ],
    labs: [{ id: "axioms", title: "10-Axiom Lab", kind: "2D" }],
  },
  {
    id: "4.2",
    title: "Subspaces",
    short: "Subspaces",
    blurb: "The Subspace Test (closure under addition & scalar multiplication), geometric subspaces, and solution spaces.",
    topics: [
      { id: "t42-test", title: "Subspace Test (Thm 4.2.1)" },
      { id: "t42-geom", title: "Subspaces of R² and R³" },
      { id: "t42-alg", title: "Subspaces of Mₘₙ, Pₙ & Ax = 0" },
      { id: "t42-check", title: "Concept check" },
    ],
    labs: [
      { id: "geom", title: "Closure Sandbox", kind: "2D/3D" },
      { id: "alg", title: "Algebraic Subspaces", kind: "3D" },
    ],
  },
  {
    id: "4.3",
    title: "Spanning Sets",
    short: "Spanning Sets",
    blurb: "Linear combinations, span(S) as the smallest subspace containing S, and testing for spanning.",
    topics: [
      { id: "t43-span", title: "Span of a set (Thm 4.3.1)" },
      { id: "t43-geom", title: "Geometry of spanning" },
      { id: "t43-test", title: "Testing for spanning" },
      { id: "t43-check", title: "Concept check" },
    ],
    labs: [
      { id: "geom", title: "Span Explorer", kind: "2D/3D" },
      { id: "test", title: "Spanning Test (RREF)", kind: "3D" },
    ],
  },
  {
    id: "4.4",
    title: "Linear Independence",
    short: "Linear Independence",
    blurb: "Independent vs. dependent sets, geometric criteria, r > n in Rⁿ, and the Wronskian for functions.",
    topics: [
      { id: "t44-def", title: "Definition & Thm 4.4.1" },
      { id: "t44-geom", title: "Geometric & r > n tests" },
      { id: "t44-wronskian", title: "Wronskian (Thm 4.4.4)" },
      { id: "t44-check", title: "Concept check" },
    ],
    labs: [
      { id: "geom", title: "Independence Sandbox", kind: "2D/3D" },
      { id: "wronskian", title: "Wronskian Explorer", kind: "2D" },
    ],
  },
  {
    id: "4.5",
    title: "Coordinates and Basis",
    short: "Coordinates & Basis",
    blurb: "Bases for finite-dimensional spaces, standard bases, and unique coordinate vectors [v]_S.",
    topics: [
      { id: "t45-basis", title: "Basis & standard bases" },
      { id: "t45-coords", title: "Coordinate vectors (Thm 4.5.1)" },
      { id: "t45-examples", title: "Nonstandard basis coordinates" },
      { id: "t45-check", title: "Concept check" },
    ],
    labs: [
      { id: "grid2d", title: "2D Skew-Grid Basis", kind: "2D" },
      { id: "basis3d", title: "3D Basis & Coordinates", kind: "3D" },
    ],
  },
  {
    id: "4.6",
    title: "Dimension",
    short: "Dimension",
    blurb: "Invariance of basis size, Plus/Minus Theorem, bases by inspection, and dim(W) ≤ dim(V).",
    topics: [
      { id: "t46-dim", title: "Dimension (Thm 4.6.1–4.6.2)" },
      { id: "t46-pm", title: "Plus/Minus Theorem (4.6.3)" },
      { id: "t46-sub", title: "Extending, reducing & subspaces" },
      { id: "t46-check", title: "Concept check" },
    ],
    labs: [
      { id: "builder", title: "Basis Builder (3D)", kind: "3D" },
      { id: "solspace", title: "Solution Space Dim (Ex. 3)", kind: "R⁴" },
    ],
  },
  {
    id: "4.7",
    title: "Change of Basis",
    short: "Change of Basis",
    blurb: "Transition matrices P_{B'→B}, invertibility P_{B→B'} = P_{B'→B}⁻¹, and Gauss–Jordan computation.",
    topics: [
      { id: "t47-trans", title: "Transition matrices" },
      { id: "t47-inv", title: "Invertibility (Thm 4.7.1–4.7.2)" },
      { id: "t47-gj", title: "Gauss–Jordan method" },
      { id: "t47-check", title: "Concept check" },
    ],
    labs: [{ id: "dual", title: "Dual-Grid Basis Switcher", kind: "2D" }],
  },
  {
    id: "4.8",
    title: "Row Space, Column Space, and Null Space",
    short: "Row, Col & Null Space",
    blurb: "Consistency via col(A), invariance under row operations, and finding bases for row(A), col(A), null(A).",
    topics: [
      { id: "t48-spaces", title: "Row, column & null spaces" },
      { id: "t48-rowops", title: "Effect of row operations" },
      { id: "t48-bases", title: "Bases from RREF (Thm 4.8.4–4.8.5)" },
      { id: "t48-check", title: "Concept check" },
    ],
    labs: [{ id: "workbench", title: "Fundamental Bases Workbench", kind: "R⁴" }],
  },
  {
    id: "4.9",
    title: "Rank, Nullity, and the Fundamental Matrix Spaces",
    short: "Rank, Nullity & 4 Spaces",
    blurb: "Rank-Nullity Theorem, the four fundamental matrix spaces, orthogonal complements, and Theorem 4.9.8.",
    topics: [
      { id: "t49-rn", title: "Rank-Nullity (Thm 4.9.1–4.9.4)" },
      { id: "t49-ortho", title: "Orthogonal complements (4.9.7)" },
      { id: "t49-equiv", title: "Equivalent statements (4.9.8)" },
      { id: "t49-check", title: "Concept check" },
    ],
    labs: [
      { id: "ortho3d", title: "Orthogonal Complements", kind: "3D" },
      { id: "rank4x6", title: "Rank-Nullity & 4 Spaces", kind: "R⁴" },
    ],
  },
];

export interface FormulaGroupCh4 {
  readonly section: Section4Id;
  readonly title: string;
  readonly entries: readonly FormulaEntry[];
}

export const FORMULAS_CH4: readonly FormulaGroupCh4[] = [
  {
    section: "4.1",
    title: "Real Vector Spaces",
    entries: [
      {
        name: "Vector space properties",
        ref: "Thm 4.1.1",
        tex: String.raw`0\mathbf{u}=\mathbf{0},\quad k\mathbf{0}=\mathbf{0},\quad (-1)\mathbf{u}=-\mathbf{u},\quad k\mathbf{u}=\mathbf{0}\implies k=0\text{ or }\mathbf{u}=\mathbf{0}`,
      },
      { name: "Unusual vector space (Ex. 8)", tex: String.raw`V=\mathbb{R}^+:\ \ u\oplus v = uv,\quad k\odot u = u^k,\quad \mathbf{0}_V=1,\quad -u=1/u` },
    ],
  },
  {
    section: "4.2",
    title: "Subspaces",
    entries: [
      {
        name: "Subspace Test",
        ref: "Thm 4.2.1",
        tex: String.raw`\emptyset\ne W\subseteq V\text{ is a subspace}\iff \mathbf{u}+\mathbf{v}\in W\text{ and }k\mathbf{u}\in W`,
      },
      { name: "Intersection of subspaces", ref: "Thm 4.2.2", tex: String.raw`W_1\cap W_2\cap\cdots\cap W_r\text{ is a subspace of }V` },
      { name: "Solution space of Ax = 0", ref: "Thm 4.2.3", tex: String.raw`\{\mathbf{x}\in\mathbb{R}^n : A\mathbf{x}=\mathbf{0}\}\text{ is a subspace of }\mathbb{R}^n` },
    ],
  },
  {
    section: "4.3",
    title: "Spanning Sets",
    entries: [
      { name: "Span of S", ref: "Thm 4.3.1", tex: String.raw`\operatorname{span}(S)=\{k_1\mathbf{v}_1+\cdots+k_r\mathbf{v}_r : k_i\in\mathbb{R}\}` },
      { name: "Equal spans", ref: "Thm 4.3.2", tex: String.raw`\operatorname{span}(S)=\operatorname{span}(S')\iff\text{each set lies in the span of the other}` },
    ],
  },
  {
    section: "4.4",
    title: "Linear Independence",
    entries: [
      { name: "Linear independence", tex: String.raw`k_1\mathbf{v}_1+\cdots+k_r\mathbf{v}_r=\mathbf{0}\implies k_1=\cdots=k_r=0` },
      { name: "Too many vectors in Rⁿ", ref: "Thm 4.4.3", tex: String.raw`S=\{\mathbf{v}_1,\dots,\mathbf{v}_r\}\subset\mathbb{R}^n,\ r>n\implies S\text{ is linearly dependent}` },
      {
        name: "Wronskian test",
        ref: "Thm 4.4.4",
        tex: String.raw`W(x)=\det\begin{bmatrix}f_1&f_2&\cdots&f_n\\f_1'&f_2'&\cdots&f_n'\\\vdots&\vdots&&\vdots\\f_1^{(n-1)}&f_2^{(n-1)}&\cdots&f_n^{(n-1)}\end{bmatrix}\not\equiv 0\implies\text{independent}`,
      },
    ],
  },
  {
    section: "4.5",
    title: "Coordinates & Basis",
    entries: [
      { name: "Uniqueness of coordinates", ref: "Thm 4.5.1", tex: String.raw`\mathbf{v}=c_1\mathbf{v}_1+\cdots+c_n\mathbf{v}_n\implies [\mathbf{v}]_S=(c_1,\dots,c_n)^T\text{ is unique}` },
      { name: "Standard dimensions", tex: String.raw`\dim(\mathbb{R}^n)=n,\quad \dim(P_n)=n+1,\quad \dim(M_{mn})=mn` },
    ],
  },
  {
    section: "4.6",
    title: "Dimension",
    entries: [
      { name: "All bases have equal size", ref: "Thm 4.6.1", tex: String.raw`|B_1|=|B_2|=\dim(V)` },
      { name: "Plus/Minus Theorem", ref: "Thm 4.6.3", tex: String.raw`\text{Add }\mathbf{v}\notin\operatorname{span}(S)\text{ keeps indep.; remove redundant }\mathbf{v}\text{ keeps span}` },
      { name: "Half-check for basis", ref: "Thm 4.6.4", tex: String.raw`\dim(V)=n,\ |S|=n:\quad S\text{ independent}\iff S\text{ spans }V\iff S\text{ is a basis}` },
      { name: "Subspace dimension", ref: "Thm 4.6.6", tex: String.raw`W\subseteq V\implies \dim(W)\le\dim(V),\quad \dim(W)=\dim(V)\iff W=V` },
    ],
  },
  {
    section: "4.7",
    title: "Change of Basis",
    entries: [
      { name: "Change-of-basis equation", tex: String.raw`[\mathbf{v}]_B = P_{B'\to B}[\mathbf{v}]_{B'},\qquad P_{B'\to B}=\begin{bmatrix}[\mathbf{u}'_1]_B&\cdots&[\mathbf{u}'_n]_B\end{bmatrix}` },
      { name: "Inverse transition matrix", ref: "Thm 4.7.1", tex: String.raw`P_{B\to B'} = \left(P_{B'\to B}\right)^{-1}` },
      { name: "Gauss–Jordan method", tex: String.raw`\begin{bmatrix}B_{\text{new}} & \mid & B_{\text{old}}\end{bmatrix}\xrightarrow{\text{RREF}}\begin{bmatrix}I & \mid & P_{\text{old}\to\text{new}}\end{bmatrix}` },
    ],
  },
  {
    section: "4.8",
    title: "Row, Column & Null Space",
    entries: [
      { name: "Consistency criterion", ref: "Thm 4.8.1", tex: String.raw`A\mathbf{x}=\mathbf{b}\text{ is consistent}\iff \mathbf{b}\in\operatorname{col}(A)` },
      { name: "Bases from RREF", ref: "Thm 4.8.4–4.8.5", tex: String.raw`\text{Nonzero rows of }R\to\operatorname{row}(A);\quad\text{pivot columns of }A\to\operatorname{col}(A)` },
    ],
  },
  {
    section: "4.9",
    title: "Rank, Nullity & 4 Spaces",
    entries: [
      { name: "Row rank = Column rank", ref: "Thm 4.9.1", tex: String.raw`\dim(\operatorname{row}(A))=\dim(\operatorname{col}(A))=\operatorname{rank}(A)` },
      { name: "Dimension (Rank-Nullity) Theorem", ref: "Thm 4.9.2", tex: String.raw`\operatorname{rank}(A)+\operatorname{nullity}(A)=n\quad(A\text{ is }m\times n)` },
      { name: "Orthogonal complements", ref: "Thm 4.9.7", tex: String.raw`\operatorname{row}(A)^\perp=\operatorname{null}(A),\qquad \operatorname{col}(A)^\perp=\operatorname{null}(A^T)` },
      { name: "Consistency Theorem", ref: "Thm 4.9.9", tex: String.raw`A\mathbf{x}=\mathbf{b}\text{ consistent}\iff \operatorname{rank}(A)=\operatorname{rank}([A\mid\mathbf{b}])` },
    ],
  },
];

export const CONCEPT_CHECKS_CH4: Readonly<Record<Section4Id, readonly ConceptCheck[]>> = {
  "4.1": [
    {
      id: "c41-1",
      statement: String.raw`A vector space may contain only a single vector.`,
      answer: true,
      explanation: String.raw`The zero vector space $V = \{\mathbf{0}\}$ satisfies all 10 axioms (Example 1).`,
    },
    {
      id: "c41-2",
      statement: String.raw`The set of positive real numbers with $u \oplus v = uv$ and $k \odot u = u^k$ is a real vector space whose zero vector is $1$.`,
      answer: true,
      explanation: String.raw`Example 8 verifies all 10 axioms: $u \oplus 1 = u\cdot 1 = u$ and $u \oplus (1/u) = 1$.`,
    },
    {
      id: "c41-3",
      statement: String.raw`In any vector space, if $k\mathbf{u} = \mathbf{0}$ then either $k = 0$ or $\mathbf{u} = \mathbf{0}$.`,
      answer: true,
      explanation: String.raw`This is part (d) of Theorem 4.1.1.`,
    },
  ],
  "4.2": [
    {
      id: "c42-1",
      statement: String.raw`Every line in $\mathbb{R}^2$ is a subspace of $\mathbb{R}^2$.`,
      answer: false,
      explanation: String.raw`Only lines **through the origin** contain $\mathbf{0}$ and are closed under addition and scalar multiplication.`,
    },
    {
      id: "c42-2",
      statement: String.raw`The intersection of any two subspaces of $V$ is also a subspace of $V$.`,
      answer: true,
      explanation: String.raw`Theorem 4.2.2: if $\mathbf{u}, \mathbf{v}$ lie in both $W_1$ and $W_2$, then so do $\mathbf{u}+\mathbf{v}$ and $k\mathbf{u}$.`,
    },
    {
      id: "c42-3",
      statement: String.raw`The union of two subspaces of $V$ is always a subspace of $V$.`,
      answer: false,
      explanation: String.raw`For example, the union of the $x$-axis and $y$-axis in $\mathbb{R}^2$ contains $(1,0)$ and $(0,1)$ but not their sum $(1,1)$.`,
    },
  ],
  "4.3": [
    {
      id: "c43-1",
      statement: String.raw`For any nonempty subset $S$ of a vector space $V$, $\operatorname{span}(S)$ is the smallest subspace of $V$ containing $S$.`,
      answer: true,
      explanation: String.raw`Theorem 4.3.1 guarantees $\operatorname{span}(S)$ is a subspace and is contained in every subspace that contains $S$.`,
    },
    {
      id: "c43-2",
      statement: String.raw`Two nonzero vectors in $\mathbb{R}^3$ can span all of $\mathbb{R}^3$.`,
      answer: false,
      explanation: String.raw`Two vectors in $\mathbb{R}^3$ span at most a plane through the origin (dimension $\le 2$).`,
    },
    {
      id: "c43-3",
      statement: String.raw`Adding a linear combination of vectors in $S$ to $S$ does not change $\operatorname{span}(S)$.`,
      answer: true,
      explanation: String.raw`By Theorem 4.3.2, both sets lie in each other's span, so their spans are equal.`,
    },
  ],
  "4.4": [
    {
      id: "c44-1",
      statement: String.raw`Any set of vectors containing the zero vector $\mathbf{0}$ is linearly dependent.`,
      answer: true,
      explanation: String.raw`Theorem 4.4.2(a): $1\cdot\mathbf{0} + 0\cdot\mathbf{v}_2 + \cdots = \mathbf{0}$ is a nontrivial relation.`,
    },
    {
      id: "c44-2",
      statement: String.raw`A set of 4 vectors in $\mathbb{R}^3$ can be linearly independent.`,
      answer: false,
      explanation: String.raw`Theorem 4.4.3: any set of $r > n$ vectors in $\mathbb{R}^n$ is linearly dependent.`,
    },
    {
      id: "c44-3",
      statement: String.raw`If the Wronskian $W(x)$ is identically zero on $(-\infty, \infty)$, the functions must be linearly dependent.`,
      answer: false,
      explanation: String.raw`Theorem 4.4.4 is one-way: $W(x) \not\equiv 0$ implies independence, but the converse is false in general.`,
    },
  ],
  "4.5": [
    {
      id: "c45-1",
      statement: String.raw`Every vector in a vector space $V$ has a unique representation as a linear combination of the vectors in a given basis $S$.`,
      answer: true,
      explanation: String.raw`Theorem 4.5.1 (Uniqueness of Basis Representation).`,
    },
    {
      id: "c45-2",
      statement: String.raw`The polynomial space $P_n$ has dimension $n$.`,
      answer: false,
      explanation: String.raw`The standard basis $\{1, x, x^2, \dots, x^n\}$ has $n + 1$ vectors, so $\dim(P_n) = n + 1$.`,
    },
    {
      id: "c45-3",
      statement: String.raw`The vector space $P_\infty$ of all polynomials is finite-dimensional.`,
      answer: false,
      explanation: String.raw`No finite set of polynomials can span polynomials of arbitrarily high degree (Example 5).`,
    },
  ],
  "4.6": [
    {
      id: "c46-1",
      statement: String.raw`If $\dim(V) = n$, then any $n$ linearly independent vectors in $V$ automatically form a basis for $V$.`,
      answer: true,
      explanation: String.raw`Theorem 4.6.4: when $|S| = \dim(V)$, independence alone (or spanning alone) suffices.`,
    },
    {
      id: "c46-2",
      statement: String.raw`If $W$ is a subspace of a finite-dimensional space $V$ and $\dim(W) = \dim(V)$, then $W = V$.`,
      answer: true,
      explanation: String.raw`Theorem 4.6.6(b): any basis for $W$ has size $\dim(V)$ and thus spans all of $V$.`,
    },
    {
      id: "c46-3",
      statement: String.raw`Every spanning set of a finite-dimensional vector space can be reduced to a basis by removing redundant vectors.`,
      answer: true,
      explanation: String.raw`Theorem 4.6.5(a), proved directly by repeatedly applying the Plus/Minus Theorem (4.6.3).`,
    },
  ],
  "4.7": [
    {
      id: "c47-1",
      statement: String.raw`Every transition matrix $P_{B' \to B}$ between two bases of $\mathbb{R}^n$ is invertible.`,
      answer: true,
      explanation: String.raw`Theorem 4.7.1: $P_{B' \to B}$ is invertible and its inverse is $P_{B \to B'}$.`,
    },
    {
      id: "c47-2",
      statement: String.raw`The columns of $P_{B' \to B}$ are the coordinate vectors of the $B$-basis vectors relative to $B'$.`,
      answer: false,
      explanation: String.raw`It is the reverse: the columns of $P_{B' \to B}$ are the coordinate vectors of the **old ($B'$)** basis vectors relative to the **new ($B$)** basis.`,
    },
    {
      id: "c47-3",
      statement: String.raw`Row-reducing $[B_{\text{new}} \mid B_{\text{old}}]$ to $[I \mid P]$ yields the transition matrix $P = P_{\text{old} \to \text{new}}$.`,
      answer: true,
      explanation: String.raw`Gauss–Jordan simultaneously solves $B_{\text{new}} [\mathbf{u}'_j]_{B_{\text{new}}} = \mathbf{u}'_j$ for every column.`,
    },
  ],
  "4.8": [
    {
      id: "c48-1",
      statement: String.raw`A linear system $A\mathbf{x} = \mathbf{b}$ is consistent if and only if $\mathbf{b}$ is in the column space of $A$.`,
      answer: true,
      explanation: String.raw`Theorem 4.8.1: $A\mathbf{x}$ is a linear combination of the columns of $A$.`,
    },
    {
      id: "c48-2",
      statement: String.raw`Elementary row operations leave the column space of $A$ unchanged.`,
      answer: false,
      explanation: String.raw`Row operations preserve $\operatorname{row}(A)$ and $\operatorname{null}(A)$, but **can change** $\operatorname{col}(A)$! Always take pivot columns from the *original* matrix $A$.`,
    },
    {
      id: "c48-3",
      statement: String.raw`The nonzero rows of any row echelon form $R$ of $A$ form a basis for $\operatorname{row}(A)$.`,
      answer: true,
      explanation: String.raw`Theorems 4.8.3(a) and 4.8.4.`,
    },
  ],
  "4.9": [
    {
      id: "c49-1",
      statement: String.raw`For any $m \times n$ matrix $A$, $\operatorname{rank}(A) + \operatorname{nullity}(A) = m$.`,
      answer: false,
      explanation: String.raw`Theorem 4.9.2: $\operatorname{rank}(A) + \operatorname{nullity}(A) = n$, the number of **columns** of $A$.`,
    },
    {
      id: "c49-2",
      statement: String.raw`The row space and null space of $A$ are orthogonal complements in $\mathbb{R}^n$.`,
      answer: true,
      explanation: String.raw`Theorem 4.9.7(a): $\operatorname{row}(A)^\perp = \operatorname{null}(A)$, and similarly $\operatorname{col}(A)^\perp = \operatorname{null}(A^T)$ in $\mathbb{R}^m$.`,
    },
    {
      id: "c49-3",
      statement: String.raw`An $n \times n$ matrix $A$ is invertible if and only if $\operatorname{rank}(A) = n$ (equivalently $\operatorname{nullity}(A) = 0$).`,
      answer: true,
      explanation: String.raw`Theorem 4.9.8 (Equivalent Statements).`,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Chapter 4 Textbook Presets                                            */
/* ------------------------------------------------------------------ */

/** §4.8 & §4.9 Example 1 / Example 5: 4×6 matrix with rank 2, nullity 4. */
export const EX49_MATRIX_4X6: readonly (readonly number[])[] = [
  [-1, 2, 0, 4, 5, -3],
  [3, -7, 2, 0, 1, 4],
  [2, -5, 2, 4, 6, 1],
  [4, -9, 2, -4, -4, 7],
];

/** §4.8 Example 4 / 5: 4×6 matrix for row/col space basis extraction. */
export const EX48_MATRIX_4X6: readonly (readonly number[])[] = [
  [1, -3, 4, -2, 5, 4],
  [2, -6, 9, -1, 8, 2],
  [2, -6, 9, -1, 9, 7],
  [-1, 3, -4, 2, -5, -4],
];

/** §4.8 Example 2: consistent Ax = b with b in col(A). */
export const EX48_CONSISTENT = {
  A: [
    [-1, 3, 2],
    [1, 2, -3],
    [2, 1, -2],
  ],
  b: [1, -9, -3],
};

/** §4.7 Examples 1–3: Change of basis in R². */
export const EX47_BASIS_PRESETS = {
  ex1: {
    label: "Ex. 1–3: B = {(1,0),(0,1)}, B' = {(1,1),(2,1)}",
    B: [
      [1, 0],
      [0, 1],
    ] as readonly [readonly [number, number], readonly [number, number]],
    Bp: [
      [1, 1],
      [2, 1],
    ] as readonly [readonly [number, number], readonly [number, number]],
    v: [-3, 5] as readonly [number, number],
  },
  rotated: {
    label: "Rotated 45° orthonormal basis",
    B: [
      [1, 0],
      [0, 1],
    ] as readonly [readonly [number, number], readonly [number, number]],
    Bp: [
      [0.71, 0.71],
      [-0.71, 0.71],
    ] as readonly [readonly [number, number], readonly [number, number]],
    v: [3, 1] as readonly [number, number],
  },
  nonstandard: {
    label: "Two nonstandard bases",
    B: [
      [2, 1],
      [-1, 2],
    ] as readonly [readonly [number, number], readonly [number, number]],
    Bp: [
      [1, 2],
      [2, -1],
    ] as readonly [readonly [number, number], readonly [number, number]],
    v: [3, 4] as readonly [number, number],
  },
};

/** §4.5 Example 9: Coordinates in R³ relative to nonstandard basis. */
export const EX45_BASIS_3D = {
  basis: [
    [1, 2, 1],
    [2, 9, 0],
    [3, 3, 4],
  ] as readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]],
  v: [5, -1, 9] as readonly [number, number, number],
};
