/**
 * Chapter 5 — Eigenvalues and Eigenvectors.
 * Curriculum metadata, quick-reference formulas/theorems, concept checks, and textbook presets
 * (Anton, Rorres & Kaul, Elementary Linear Algebra, 12th ed.).
 */
import type { ConceptCheck, FormulaEntry, LabMeta, TopicMeta } from "./chapter3";

export type Section5Id = "5.1" | "5.2" | "5.3" | "5.4" | "5.5";

export interface Section5Meta {
  readonly id: Section5Id;
  readonly title: string;
  readonly short: string;
  readonly blurb: string;
  readonly topics: readonly TopicMeta[];
  readonly labs: readonly LabMeta[];
}

export const SECTIONS_CH5: readonly Section5Meta[] = [
  {
    id: "5.1",
    title: "Eigenvalues and Eigenvectors",
    short: "Eigenvalues & Eigenvectors",
    blurb: "Invariant eigenspace directions Ax = λx, characteristic equation det(λI − A) = 0, triangular shortcut, and invertibility.",
    topics: [
      { id: "t51-def", title: "Definition of Ax = λx" },
      { id: "t51-char", title: "Characteristic equation & Thm 5.1.1" },
      { id: "t51-tri", title: "Triangular matrices & eigenspaces" },
      { id: "t51-check", title: "Concept check" },
    ],
    labs: [
      { id: "geo2d", title: "2D Eigenvector Explorer", kind: "2D" },
      { id: "charpoly", title: "Characteristic Polynomial", kind: "2D" },
    ],
  },
  {
    id: "5.2",
    title: "Diagonalization",
    short: "Diagonalization",
    blurb: "Similarity P⁻¹AP = D, diagonalizable vs. defective matrices (algebraic vs. geometric multiplicity), and fast matrix powers Aᵏ = PDᵏP⁻¹.",
    topics: [
      { id: "t52-def", title: "Diagonalization (Thm 5.2.1)" },
      { id: "t52-mult", title: "Distinct eigenvalues & defectiveness" },
      { id: "t52-pow", title: "Fast matrix powers (Thm 5.2.3)" },
      { id: "t52-check", title: "Concept check" },
    ],
    labs: [
      { id: "pipeline", title: "A = PDP⁻¹ Pipeline", kind: "3D" },
      { id: "powers", title: "Matrix Power Speedup", kind: "3D" },
    ],
  },
  {
    id: "5.3",
    title: "Complex Vector Spaces",
    short: "Complex Vector Spaces",
    blurb: "Complex Euclidean inner product on Cⁿ, complex conjugate eigenvalue/eigenvector pairs, and rotation-scaling spirals.",
    topics: [
      { id: "t53-cn", title: "Cⁿ & complex inner product" },
      { id: "t53-conj", title: "Conjugate eigenpairs (Thm 5.3.4)" },
      { id: "t53-spiral", title: "Rotation-scaling (Thm 5.3.7–5.3.8)" },
      { id: "t53-check", title: "Concept check" },
    ],
    labs: [
      { id: "complex", title: "Complex Plane Inspector", kind: "2D" },
      { id: "spiral", title: "Rotation-Scaling Spiral", kind: "2D" },
    ],
  },
  {
    id: "5.4",
    title: "Differential Equations",
    short: "Differential Equations",
    blurb: "Solving coupled first-order linear systems y' = Ay via diagonalization y = Pu ⇒ u' = Du and phase portrait geometry.",
    topics: [
      { id: "t54-diag", title: "Diagonal systems (Ex. 1)" },
      { id: "t54-coupled", title: "4-step decoupling procedure" },
      { id: "t54-phase", title: "Phase portraits & stability" },
      { id: "t54-check", title: "Concept check" },
    ],
    labs: [
      { id: "phase", title: "Phase Portrait & Curves", kind: "2D" },
      { id: "ex1", title: "3D Diagonal System (Ex. 1)", kind: "3D" },
    ],
  },
  {
    id: "5.5",
    title: "Dynamical Systems and Markov Chains",
    short: "Markov Chains",
    blurb: "Stochastic matrices, state evolution x(k+1) = Px(k), regular chains, and convergence to the steady-state eigenvector q.",
    topics: [
      { id: "t55-markov", title: "Markov chains & state vectors" },
      { id: "t55-regular", title: "Regularity & steady state (Thm 5.5.1)" },
      { id: "t55-examples", title: "Market share, migration & periodic" },
      { id: "t55-check", title: "Concept check" },
    ],
    labs: [{ id: "sim", title: "Markov Chain Simulator", kind: "2D" }],
  },
];

export interface FormulaGroupCh5 {
  readonly section: Section5Id;
  readonly title: string;
  readonly entries: readonly FormulaEntry[];
}

export const FORMULAS_CH5: readonly FormulaGroupCh5[] = [
  {
    section: "5.1",
    title: "Eigenvalues & Eigenvectors",
    entries: [
      { name: "Eigenvalue equation", tex: String.raw`A\mathbf{x} = \lambda\mathbf{x} \quad(\mathbf{x} \ne \mathbf{0})` },
      { name: "Characteristic equation", ref: "Thm 5.1.1", tex: String.raw`\det(\lambda I - A) = 0` },
      { name: "Triangular matrices", ref: "Thm 5.1.2", tex: String.raw`\text{If }A\text{ is triangular, its eigenvalues are its main diagonal entries}` },
      { name: "Eigenspace", tex: String.raw`E_\lambda = \operatorname{null}(\lambda I - A)` },
      { name: "Invertibility criterion", ref: "Thm 5.1.4", tex: String.raw`A\text{ is invertible} \iff \lambda = 0\text{ is not an eigenvalue of }A` },
    ],
  },
  {
    section: "5.2",
    title: "Diagonalization",
    entries: [
      { name: "Diagonalizability criterion", ref: "Thm 5.2.1", tex: String.raw`A\text{ is diagonalizable} \iff P^{-1}AP = D \iff A\text{ has }n\text{ linearly indep. eigenvectors}` },
      { name: "Distinct eigenvalues", ref: "Thm 5.2.2", tex: String.raw`n\text{ distinct eigenvalues} \implies A\text{ is diagonalizable}` },
      { name: "Powers of a matrix", ref: "Thm 5.2.3", tex: String.raw`A^k = P D^k P^{-1},\qquad A\mathbf{x}=\lambda\mathbf{x}\implies A^k\mathbf{x}=\lambda^k\mathbf{x}` },
      { name: "Multiplicity criterion", ref: "Thm 5.2.4", tex: String.raw`\text{geom. mult.}(\lambda) \le \text{alg. mult.}(\lambda);\quad \text{diagonalizable iff equal for all }\lambda` },
    ],
  },
  {
    section: "5.3",
    title: "Complex Vector Spaces",
    entries: [
      { name: "Complex Euclidean inner product", tex: String.raw`\mathbf{u}\cdot\mathbf{v} = u_1\overline{v}_1 + u_2\overline{v}_2 + \cdots + u_n\overline{v}_n,\qquad \mathbf{u}\cdot\mathbf{v} = \overline{\mathbf{v}\cdot\mathbf{u}}` },
      { name: "Conjugate eigenpairs", ref: "Thm 5.3.4", tex: String.raw`A\in M_{nn}(\mathbb{R}),\ A\mathbf{x}=\lambda\mathbf{x} \implies A\overline{\mathbf{x}}=\overline{\lambda}\,\overline{\mathbf{x}}` },
      {
        name: "Rotation-scaling factorization",
        ref: "Thm 5.3.7",
        tex: String.raw`C=\begin{bmatrix}a&-b\\b&a\end{bmatrix}=\begin{bmatrix}|\lambda|&0\\0&|\lambda|\end{bmatrix}\begin{bmatrix}\cos\phi&-\sin\phi\\\sin\phi&\cos\phi\end{bmatrix},\quad \lambda=a\pm bi`,
      },
      { name: "Real canonical form", ref: "Thm 5.3.8", tex: String.raw`A = P\begin{bmatrix}a&-b\\b&a\end{bmatrix}P^{-1},\qquad P=[\operatorname{Re}(\mathbf{x})\ \ \operatorname{Im}(\mathbf{x})]` },
    ],
  },
  {
    section: "5.4",
    title: "Differential Equations",
    entries: [
      { name: "Decoupling substitution", tex: String.raw`\mathbf{y}' = A\mathbf{y},\quad \mathbf{y}=P\mathbf{u}\implies \mathbf{u}'=D\mathbf{u}\implies u_i(t)=c_i e^{\lambda_i t}` },
      { name: "General solution", tex: String.raw`\mathbf{y}(t) = c_1 e^{\lambda_1 t}\mathbf{p}_1 + c_2 e^{\lambda_2 t}\mathbf{p}_2 + \cdots + c_n e^{\lambda_n t}\mathbf{p}_n` },
    ],
  },
  {
    section: "5.5",
    title: "Dynamical Systems & Markov Chains",
    entries: [
      { name: "Markov recurrence", tex: String.raw`\mathbf{x}^{(k+1)} = P\mathbf{x}^{(k)} = P^{k+1}\mathbf{x}^{(0)}` },
      { name: "Steady-state vector", ref: "Thm 5.5.1", tex: String.raw`P\mathbf{q}=\mathbf{q}\iff (I-P)\mathbf{q}=\mathbf{0},\quad \sum q_i = 1,\quad P^k \to [\mathbf{q}\ \cdots\ \mathbf{q}]` },
    ],
  },
];

export const CONCEPT_CHECKS_CH5: Readonly<Record<Section5Id, readonly ConceptCheck[]>> = {
  "5.1": [
    {
      id: "c51-1",
      statement: String.raw`The zero vector $\mathbf{0}$ can be an eigenvector of a matrix $A$.`,
      answer: false,
      explanation: String.raw`By definition, an eigenvector must be a **nonzero** vector satisfying $A\mathbf{x}=\lambda\mathbf{x}$ (though $\mathbf{0}$ is included in every eigenspace).`,
    },
    {
      id: "c51-2",
      statement: String.raw`A square matrix $A$ is singular (not invertible) if and only if $\lambda = 0$ is an eigenvalue of $A$.`,
      answer: true,
      explanation: String.raw`Theorem 5.1.4: $\lambda = 0$ is an eigenvalue iff $A\mathbf{x} = \mathbf{0}$ has a nontrivial solution, iff $A$ is not invertible.`,
    },
    {
      id: "c51-3",
      statement: String.raw`The eigenvalues of any upper or lower triangular matrix are the entries on its main diagonal.`,
      answer: true,
      explanation: String.raw`Theorem 5.1.2: $\det(\lambda I - A) = (\lambda - a_{11})(\lambda - a_{22})\cdots(\lambda - a_{nn})$.`,
    },
  ],
  "5.2": [
    {
      id: "c52-1",
      statement: String.raw`An $n\times n$ matrix with fewer than $n$ distinct eigenvalues is never diagonalizable.`,
      answer: false,
      explanation: String.raw`False! The identity matrix $I_n$ (or Example 1 with $\lambda=2$ repeated twice) has fewer than $n$ distinct eigenvalues yet is diagonalizable because geometric multiplicity equals algebraic multiplicity.`,
    },
    {
      id: "c52-2",
      statement: String.raw`If $A$ has $n$ distinct eigenvalues, then $A$ is guaranteed to be diagonalizable.`,
      answer: true,
      explanation: String.raw`Theorem 5.2.2(b): eigenvectors corresponding to distinct eigenvalues are linearly independent, giving $n$ independent eigenvectors.`,
    },
    {
      id: "c52-3",
      statement: String.raw`If $A = PDP^{-1}$, then $A^k = PD^kP^{-1}$ for every positive integer $k$.`,
      answer: true,
      explanation: String.raw`Adjacent $P^{-1}P = I$ factors cancel in $(PDP^{-1})(PDP^{-1})\cdots(PDP^{-1}) = PD^kP^{-1}$.`,
    },
  ],
  "5.3": [
    {
      id: "c53-1",
      statement: String.raw`For the complex Euclidean inner product on $\mathbb{C}^n$, $\mathbf{u}\cdot\mathbf{v} = \mathbf{v}\cdot\mathbf{u}$ always holds.`,
      answer: false,
      explanation: String.raw`On $\mathbb{C}^n$, the inner product is conjugate-symmetric (Hermitian): $\mathbf{u}\cdot\mathbf{v} = \overline{\mathbf{v}\cdot\mathbf{u}}$ (Theorem 5.3.3).`,
    },
    {
      id: "c53-2",
      statement: String.raw`If $A$ is a real matrix and $\lambda = a + bi$ is an eigenvalue with eigenvector $\mathbf{x}$, then $\overline{\lambda} = a - bi$ is also an eigenvalue with eigenvector $\overline{\mathbf{x}}$.`,
      answer: true,
      explanation: String.raw`Theorem 5.3.4: taking conjugates of $A\mathbf{x} = \lambda\mathbf{x}$ with real $A = \overline{A}$ yields $A\overline{\mathbf{x}} = \overline{\lambda}\,\overline{\mathbf{x}}$.`,
    },
    {
      id: "c53-3",
      statement: String.raw`For $C = \begin{bmatrix}a & -b\\ b & a\end{bmatrix}$ with $|\lambda| = \sqrt{a^2+b^2} < 1$, repeated application $C^k\mathbf{x}$ spirals inward toward the origin.`,
      answer: true,
      explanation: String.raw`Theorem 5.3.7: $C$ scales lengths by $|\lambda| < 1$ and rotates by $\phi = \arg(a+bi)$ at every step.`,
    },
  ],
  "5.4": [
    {
      id: "c54-1",
      statement: String.raw`Every system $\mathbf{y}' = A\mathbf{y}$ has a solution.`,
      answer: true,
      explanation: String.raw`At minimum, the trivial function $\mathbf{y}(t) = \mathbf{0}$ always satisfies $\mathbf{y}' = A\mathbf{y}$ (and by existence theory, every initial value problem $\mathbf{y}(0)=\mathbf{y}_0$ has a unique solution).`,
    },
    {
      id: "c54-2",
      statement: String.raw`If $\mathbf{x}' = A\mathbf{x}$ and $\mathbf{y}' = A\mathbf{y}$, then $(c\mathbf{x} + d\mathbf{y})' = A(c\mathbf{x} + d\mathbf{y})$.`,
      answer: true,
      explanation: String.raw`By linearity of differentiation and matrix multiplication, $(c\mathbf{x} + d\mathbf{y})' = c\mathbf{x}' + d\mathbf{y}' = cA\mathbf{x} + dA\mathbf{y} = A(c\mathbf{x} + d\mathbf{y})$ (superposition principle).`,
    },
    {
      id: "c54-3",
      statement: String.raw`If $A$ and $B$ are similar matrices ($B = P^{-1}AP$), then $\mathbf{y}' = A\mathbf{y}$ and $\mathbf{u}' = B\mathbf{u}$ have the exact same solutions.`,
      answer: false,
      explanation: String.raw`Their solutions are related by the coordinate change $\mathbf{y}(t) = P\mathbf{u}(t)$, not identical — unless $P$ commutes appropriately or $\mathbf{u}=\mathbf{0}$.`,
    },
  ],
  "5.5": [
    {
      id: "c55-1",
      statement: String.raw`Every column of a stochastic transition matrix $P$ has nonnegative entries that sum to $1$.`,
      answer: true,
      explanation: String.raw`Each column $j$ gives the probability distribution of transitioning *from* state $j$ to all possible next states.`,
    },
    {
      id: "c55-2",
      statement: String.raw`Every stochastic matrix $P$ converges to a unique steady-state vector $\mathbf{q}$ regardless of the initial distribution $\mathbf{x}_0$.`,
      answer: false,
      explanation: String.raw`Only **regular** Markov chains are guaranteed to converge (Theorem 5.5.1). Non-regular chains like $P = \begin{bmatrix}0&1\\1&0\end{bmatrix}$ oscillate forever (Example 6).`,
    },
    {
      id: "c55-3",
      statement: String.raw`The steady-state vector $\mathbf{q}$ of a regular Markov chain is an eigenvector of $P$ corresponding to the eigenvalue $\lambda = 1$.`,
      answer: true,
      explanation: String.raw`$P\mathbf{q} = \mathbf{q} \iff (I - P)\mathbf{q} = \mathbf{0}$ with entries summing to $1$.`,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Chapter 5 Textbook Presets                                            */
/* ------------------------------------------------------------------ */

export const EX51_PRESETS = {
  ex2: {
    label: "Ex. 2: A = [[3, 0], [8, −1]] (λ = 3, −1)",
    A: [
      [3, 0],
      [8, -1],
    ],
  },
  sym: {
    label: "Symmetric: [[2, 1], [1, 2]] (λ = 3, 1)",
    A: [
      [2, 1],
      [1, 2],
    ],
  },
  upperTri: {
    label: "Triangular (Thm 5.1.2): [[2, 3], [0, −1]]",
    A: [
      [2, 3],
      [0, -1],
    ],
  },
  shear: {
    label: "Shear (1 eigenspace): [[1, 2], [0, 1]]",
    A: [
      [1, 2],
      [0, 1],
    ],
  },
} as const;

export const EX52_PRESETS = {
  ex1: {
    label: "Ex. 1 & 6: Diagonalizable 3×3 (λ = 2, 2, 1)",
    A: [
      [0, 0, -2],
      [1, 2, 1],
      [1, 0, 3],
    ],
  },
  ex2: {
    label: "Ex. 2: Defective 3×3 (Not Diagonalizable)",
    A: [
      [1, 0, 0],
      [1, 2, 0],
      [-3, 5, 2],
    ],
  },
  distinct: {
    label: "3 Distinct Eigenvalues (Thm 5.2.2)",
    A: [
      [2, 0, 0],
      [1, 3, 0],
      [0, 1, -1],
    ],
  },
} as const;

export const EX53_COMPLEX_PRESETS = {
  ex3: {
    label: "Ex. 3: [[−2, −1], [5, 2]] (λ = ±i)",
    A: [
      [-2, -1],
      [5, 2],
    ],
  },
  outward: {
    label: "Outward Spiral: [[1, −1], [1, 1]] (|λ| = √2)",
    A: [
      [1, -1],
      [1, 1],
    ],
  },
  inward: {
    label: "Inward Spiral: [[0.7, −0.5], [0.5, 0.7]] (|λ| ≈ 0.86)",
    A: [
      [0.7, -0.5],
      [0.5, 0.7],
    ],
  },
} as const;

export const EX54_ODE_PRESETS = {
  ex2: {
    label: "Ex. 2 (Coupled): y₁'=y₁+y₂, y₂'=4y₁−2y₂, y(0)=(1,6)",
    A: [
      [1, 1],
      [4, -2],
    ],
    y0: [1, 6] as readonly [number, number],
  },
  sink: {
    label: "Stable Sink (λ = −1, −3)",
    A: [
      [-2, 1],
      [1, -2],
    ],
    y0: [3, 1] as readonly [number, number],
  },
  source: {
    label: "Unstable Source (λ = 2, 0.5)",
    A: [
      [1.25, 0.75],
      [0.75, 1.25],
    ],
    y0: [0.6, -0.2] as readonly [number, number],
  },
} as const;

export const EX54_EX1_DIAGONAL = {
  lambdas: [3, -2, 5] as const,
  y0: [1, 4, -2] as const,
};

export const EX55_MARKOV_PRESETS = {
  ex8: {
    label: "Ex. 8: 2-State Market Share (Regular)",
    states: ["Company A", "Company B"],
    P: [
      [0.8, 0.1],
      [0.2, 0.9],
    ],
    x0: [1, 0],
    note: String.raw`Regular chain: converges to $\mathbf{q} = (1/3,\ 2/3)^T \approx (0.333,\ 0.667)^T$ from any $\mathbf{x}_0$.`,
  },
  ex9: {
    label: "Ex. 9: 3-State Wildlife Migration (Regular)",
    states: ["Region 1", "Region 2", "Region 3"],
    P: [
      [0.5, 0.4, 0.6],
      [0.2, 0.2, 0.3],
      [0.3, 0.4, 0.1],
    ],
    x0: [0.5, 0.3, 0.2],
    note: String.raw`Regular 3-state chain: converges rapidly to unique $\mathbf{q}$ solving $(I-P)\mathbf{q}=\mathbf{0}$.`,
  },
  ex7: {
    label: "Ex. 6 & 7: Periodic Swap (Non-Regular)",
    states: ["State 1", "State 2"],
    P: [
      [0, 1],
      [1, 0],
    ],
    x0: [0.8, 0.2],
    note: String.raw`Non-regular periodic chain ($P^2=I$): oscillates forever between $(0.8, 0.2)$ and $(0.2, 0.8)$!`,
  },
} as const;
