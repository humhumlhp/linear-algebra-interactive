/**
 * Chapter 6 — Inner Product Spaces.
 * Curriculum metadata, quick-reference formulas/theorems, concept checks, and textbook presets
 * (Anton, Rorres & Kaul, Elementary Linear Algebra, 12th ed.).
 */
import type { ConceptCheck, FormulaEntry, LabMeta, TopicMeta } from "./chapter3";
import type { Vec2, Vec3 } from "@/lib/linalg";

export type Section6Id = "6.1" | "6.2" | "6.3" | "6.4" | "6.5" | "6.6";

export interface Section6Meta {
  readonly id: Section6Id;
  readonly title: string;
  readonly short: string;
  readonly blurb: string;
  readonly topics: readonly TopicMeta[];
  readonly labs: readonly LabMeta[];
}

export const SECTIONS_CH6: readonly Section6Meta[] = [
  {
    id: "6.1",
    title: "Inner Products",
    short: "Inner Products",
    blurb: "The 4 inner product axioms, weighted Euclidean inner products, unusual unit circles, and inner products on Mₙₙ, Pₙ, and C[a, b].",
    topics: [
      { id: "t61-axioms", title: "Inner product axioms" },
      { id: "t61-weighted", title: "Weighted IP & unit circles" },
      { id: "t61-spaces", title: "Matrix, polynomial & integral IPs" },
      { id: "t61-check", title: "Concept check" },
    ],
    labs: [{ id: "unit-circle", title: "Weighted Unit Circle", kind: "2D" }],
  },
  {
    id: "6.2",
    title: "Angle and Orthogonality in Inner Product Spaces",
    short: "Angle & Orthogonality",
    blurb: "Cauchy–Schwarz, Triangle Inequality, Generalized Pythagoras, orthogonality dependence on inner product, and orthogonal complements.",
    topics: [
      { id: "t62-cs", title: "Cauchy–Schwarz & angle" },
      { id: "t62-ortho", title: "Orthogonality & Pythagoras" },
      { id: "t62-comp", title: "Orthogonal complements" },
      { id: "t62-check", title: "Concept check" },
    ],
    labs: [{ id: "angle-comp", title: "Weighted Angle Comparator", kind: "2D" }],
  },
  {
    id: "6.3",
    title: "Gram–Schmidt Process; QR-Decomposition",
    short: "Gram–Schmidt & QR",
    blurb: "Orthogonal/orthonormal bases, projections onto subspaces, the Gram–Schmidt process, and QR-decomposition A = QR.",
    topics: [
      { id: "t63-ortho", title: "Orthonormal bases & coordinates" },
      { id: "t63-gs", title: "Gram–Schmidt process (Thm 6.3.5)" },
      { id: "t63-qr", title: "QR-Decomposition (Thm 6.3.7)" },
      { id: "t63-check", title: "Concept check" },
    ],
    labs: [
      { id: "gs3d", title: "3D Gram–Schmidt Stepper", kind: "3D" },
      { id: "qr", title: "QR-Decomposition (Ex. 10)", kind: "3D" },
    ],
  },
  {
    id: "6.4",
    title: "Best Approximation; Least Squares",
    short: "Best Approx & Least Squares",
    blurb: "Best Approximation Theorem, normal equations AᵀAx = Aᵀb, orthogonal projection onto col(A), and QR least squares.",
    topics: [
      { id: "t64-best", title: "Best Approximation (Thm 6.4.1)" },
      { id: "t64-normal", title: "Normal equations (Thm 6.4.2)" },
      { id: "t64-proj", title: "Projection matrix & QR method" },
      { id: "t64-check", title: "Concept check" },
    ],
    labs: [
      { id: "ls3d", title: "3D Projection & Error", kind: "3D" },
      { id: "normal", title: "Normal Equations Solver", kind: "3D" },
    ],
  },
  {
    id: "6.5",
    title: "Mathematical Modeling Using Least Squares",
    short: "Least Squares Modeling",
    blurb: "Fitting straight lines and polynomials to experimental data by minimizing the sum of squared vertical residuals.",
    topics: [
      { id: "t65-line", title: "Least squares line fit (Thm 6.5.1)" },
      { id: "t65-poly", title: "Quadratic & polynomial fits" },
      { id: "t65-check", title: "Concept check" },
    ],
    labs: [{ id: "reg2d", title: "Interactive Regression Lab", kind: "2D" }],
  },
  {
    id: "6.6",
    title: "Function Approximation; Fourier Series",
    short: "Fourier Series",
    blurb: "Best approximation in C[a, b], trigonometric polynomials, Fourier coefficients on [0, 2π], and Gibbs phenomenon.",
    topics: [
      { id: "t66-best", title: "Approximation in C[a, b]" },
      { id: "t66-fourier", title: "Fourier series (Thm 6.6.1)" },
      { id: "t66-check", title: "Concept check" },
    ],
    labs: [{ id: "fourier2d", title: "Fourier Series Explorer", kind: "2D" }],
  },
];

export interface FormulaGroupCh6 {
  readonly section: Section6Id;
  readonly title: string;
  readonly entries: readonly FormulaEntry[];
}

export const FORMULAS_CH6: readonly FormulaGroupCh6[] = [
  {
    section: "6.1",
    title: "Inner Products",
    entries: [
      {
        name: "Inner product axioms",
        tex: String.raw`\langle\mathbf{u},\mathbf{v}\rangle=\langle\mathbf{v},\mathbf{u}\rangle,\quad \langle\mathbf{u}+\mathbf{v},\mathbf{w}\rangle=\langle\mathbf{u},\mathbf{w}\rangle+\langle\mathbf{v},\mathbf{w}\rangle,\quad \langle k\mathbf{u},\mathbf{v}\rangle=k\langle\mathbf{u},\mathbf{v}\rangle,\quad \langle\mathbf{v},\mathbf{v}\rangle\ge 0`,
      },
      { name: "Norm & distance", tex: String.raw`\|\mathbf{v}\|=\sqrt{\langle\mathbf{v},\mathbf{v}\rangle},\qquad d(\mathbf{u},\mathbf{v})=\|\mathbf{u}-\mathbf{v}\|` },
      { name: "Weighted Euclidean IP", tex: String.raw`\langle\mathbf{u},\mathbf{v}\rangle = w_1u_1v_1 + w_2u_2v_2 + \cdots + w_nu_nv_n \quad(w_i>0)` },
      { name: "Integral IP on C[a, b]", tex: String.raw`\langle f, g\rangle = \int_a^b f(x)g(x)\,dx` },
    ],
  },
  {
    section: "6.2",
    title: "Angle & Orthogonality",
    entries: [
      { name: "Cauchy–Schwarz inequality", ref: "Thm 6.2.1", tex: String.raw`|\langle\mathbf{u},\mathbf{v}\rangle| \le \|\mathbf{u}\|\,\|\mathbf{v}\|` },
      { name: "Angle between vectors", tex: String.raw`\cos\theta = \frac{\langle\mathbf{u},\mathbf{v}\rangle}{\|\mathbf{u}\|\,\|\mathbf{v}\|},\qquad 0 \le \theta \le \pi` },
      { name: "Generalized Pythagoras", ref: "Thm 6.2.3", tex: String.raw`\langle\mathbf{u},\mathbf{v}\rangle=0 \implies \|\mathbf{u}+\mathbf{v}\|^2 = \|\mathbf{u}\|^2 + \|\mathbf{v}\|^2` },
      { name: "Orthogonal complement", ref: "Thm 6.2.4", tex: String.raw`W^\perp = \{\mathbf{v}\in V : \langle\mathbf{v},\mathbf{w}\rangle=0\ \forall\mathbf{w}\in W\},\quad (W^\perp)^\perp = W` },
    ],
  },
  {
    section: "6.3",
    title: "Gram–Schmidt & QR",
    entries: [
      { name: "Orthonormal coordinates", ref: "Thm 6.3.2", tex: String.raw`\mathbf{u} = \langle\mathbf{u},\mathbf{v}_1\rangle\mathbf{v}_1 + \cdots + \langle\mathbf{u},\mathbf{v}_n\rangle\mathbf{v}_n` },
      { name: "Projection onto subspace W", ref: "Thm 6.3.4", tex: String.raw`\operatorname{proj}_W\mathbf{u} = \sum_{i=1}^r \frac{\langle\mathbf{u},\mathbf{v}_i\rangle}{\|\mathbf{v}_i\|^2}\mathbf{v}_i` },
      { name: "Gram–Schmidt step", ref: "Thm 6.3.5", tex: String.raw`\mathbf{v}_k = \mathbf{u}_k - \sum_{j=1}^{k-1}\frac{\langle\mathbf{u}_k,\mathbf{v}_j\rangle}{\|\mathbf{v}_j\|^2}\mathbf{v}_j,\qquad \mathbf{q}_k = \frac{\mathbf{v}_k}{\|\mathbf{v}_k\|}` },
      { name: "QR-Decomposition", ref: "Thm 6.3.7", tex: String.raw`A = QR,\qquad Q^TQ = I_n,\qquad R = Q^TA\text{ (upper triangular)}` },
    ],
  },
  {
    section: "6.4",
    title: "Best Approximation & Least Squares",
    entries: [
      { name: "Best Approximation Theorem", ref: "Thm 6.4.1", tex: String.raw`\|\mathbf{u}-\operatorname{proj}_W\mathbf{u}\| < \|\mathbf{u}-\mathbf{w}\|\quad\forall\mathbf{w}\in W,\ \mathbf{w}\ne\operatorname{proj}_W\mathbf{u}` },
      { name: "Normal equations", ref: "Thm 6.4.2", tex: String.raw`A^TA\hat{\mathbf{x}} = A^T\mathbf{b},\qquad \hat{\mathbf{x}} = (A^TA)^{-1}A^T\mathbf{b}` },
      { name: "Orthogonal projection on col(A)", ref: "Thm 6.4.4", tex: String.raw`\operatorname{proj}_{\operatorname{col}(A)}\mathbf{b} = A(A^TA)^{-1}A^T\mathbf{b}` },
      { name: "Least squares via QR", ref: "Thm 6.4.6", tex: String.raw`R\hat{\mathbf{x}} = Q^T\mathbf{b}` },
    ],
  },
  {
    section: "6.5",
    title: "Least Squares Modeling",
    entries: [
      { name: "Polynomial design matrix", ref: "Thm 6.5.1", tex: String.raw`M^TM\mathbf{v} = M^T\mathbf{y},\qquad y \approx c_0 + c_1x + \cdots + c_dx^d` },
      { name: "Sum of squared errors", tex: String.raw`\text{SSE} = \|\mathbf{y} - M\mathbf{v}\|^2 = \sum_{i=1}^n (y_i - \hat{y}_i)^2` },
    ],
  },
  {
    section: "6.6",
    title: "Fourier Series",
    entries: [
      {
        name: "Fourier approximation on [0, 2π]",
        ref: "Thm 6.6.1",
        tex: String.raw`f(x) \approx \frac{a_0}{2} + \sum_{k=1}^n \left(a_k\cos kx + b_k\sin kx\right)`,
      },
      {
        name: "Fourier coefficients",
        tex: String.raw`a_k = \frac{1}{\pi}\int_0^{2\pi} f(x)\cos kx\,dx,\qquad b_k = \frac{1}{\pi}\int_0^{2\pi} f(x)\sin kx\,dx`,
      },
    ],
  },
];

export const CONCEPT_CHECKS_CH6: Readonly<Record<Section6Id, readonly ConceptCheck[]>> = {
  "6.1": [
    {
      id: "c61-1",
      statement: String.raw`The dot product is the only valid inner product on $\mathbb{R}^2$.`,
      answer: false,
      explanation: String.raw`Any positive weights $w_1, w_2 > 0$ define a valid weighted Euclidean inner product $\langle\mathbf{u},\mathbf{v}\rangle = w_1u_1v_1 + w_2u_2v_2$ (Example 1).`,
    },
    {
      id: "c61-2",
      statement: String.raw`In a weighted Euclidean inner product space on $\mathbb{R}^2$, the unit circle $\|\mathbf{u}\| = 1$ can be an ellipse.`,
      answer: true,
      explanation: String.raw`Example 3(b): $\frac{1}{9}x^2 + \frac{1}{4}y^2 = 1$ is an ellipse with semi-axes $3$ and $2$.`,
    },
    {
      id: "c61-3",
      statement: String.raw`If $\langle\mathbf{v}, \mathbf{v}\rangle = 0$ in an inner product space, then $\mathbf{v} = \mathbf{0}$.`,
      answer: true,
      explanation: String.raw`This is the positivity axiom (Axiom 4) of an inner product.`,
    },
  ],
  "6.2": [
    {
      id: "c62-1",
      statement: String.raw`Whether two vectors are orthogonal can depend on which inner product is used.`,
      answer: true,
      explanation: String.raw`Example 2: $(1,1)$ and $(1,-1)$ are orthogonal under the standard dot product, but $\langle(1,1),(1,-1)\rangle = 1 \ne 0$ under weights $(3,2)$.`,
    },
    {
      id: "c62-2",
      statement: String.raw`In any inner product space, $|\langle\mathbf{u},\mathbf{v}\rangle| \le \|\mathbf{u}\|\,\|\mathbf{v}\|$.`,
      answer: true,
      explanation: String.raw`Theorem 6.2.1 (Cauchy–Schwarz Inequality) holds in every real inner product space.`,
    },
    {
      id: "c62-3",
      statement: String.raw`The only vector in both a subspace $W$ and its orthogonal complement $W^\perp$ is $\mathbf{0}$.`,
      answer: true,
      explanation: String.raw`If $\mathbf{v} \in W \cap W^\perp$, then $\langle\mathbf{v},\mathbf{v}\rangle = 0$, so $\mathbf{v} = \mathbf{0}$ (Theorem 6.2.4).`,
    },
  ],
  "6.3": [
    {
      id: "c63-1",
      statement: String.raw`Every orthogonal set of nonzero vectors in an inner product space is linearly independent.`,
      answer: true,
      explanation: String.raw`Theorem 6.3.1: taking inner products with each $\mathbf{v}_i$ forces every scalar coefficient $c_i = 0$.`,
    },
    {
      id: "c63-2",
      statement: String.raw`In a $QR$-decomposition $A = QR$, the matrix $Q$ has orthonormal columns and $R$ is upper triangular.`,
      answer: true,
      explanation: String.raw`Theorem 6.3.7: $Q$ comes from Gram–Schmidt on the columns of $A$, and $R = Q^T A$ is invertible upper triangular.`,
    },
    {
      id: "c63-3",
      statement: String.raw`The Gram–Schmidt process changes the span of the input basis vectors.`,
      answer: false,
      explanation: String.raw`At every step $k$, $\operatorname{span}\{\mathbf{v}_1,\dots,\mathbf{v}_k\} = \operatorname{span}\{\mathbf{u}_1,\dots,\mathbf{u}_k\}$.`,
    },
  ],
  "6.4": [
    {
      id: "c64-1",
      statement: String.raw`The normal system $A^TA\mathbf{x} = A^T\mathbf{b}$ is always consistent, even when $A\mathbf{x} = \mathbf{b}$ is inconsistent.`,
      answer: true,
      explanation: String.raw`Theorem 6.4.2: every linear system $A\mathbf{x}=\mathbf{b}$ has at least one least squares solution.`,
    },
    {
      id: "c64-2",
      statement: String.raw`For any least squares solution $\hat{\mathbf{x}}$, the error vector $\mathbf{b} - A\hat{\mathbf{x}}$ is orthogonal to $\operatorname{col}(A)$.`,
      answer: true,
      explanation: String.raw`$A\hat{\mathbf{x}} = \operatorname{proj}_{\operatorname{col}(A)}\mathbf{b}$, so $\mathbf{b} - A\hat{\mathbf{x}} \in \operatorname{col}(A)^\perp = \operatorname{null}(A^T)$.`,
    },
    {
      id: "c64-3",
      statement: String.raw`The least squares solution of $A\mathbf{x} = \mathbf{b}$ is unique if and only if $A$ has linearly independent columns.`,
      answer: true,
      explanation: String.raw`Theorem 6.4.3 & 6.4.4: $A^TA$ is invertible iff $A$ has full column rank.`,
    },
  ],
  "6.5": [
    {
      id: "c65-1",
      statement: String.raw`The least squares straight line minimizes the sum of the perpendicular distances from the points to the line.`,
      answer: false,
      explanation: String.raw`It minimizes the sum of squares of the **vertical** residuals $\sum (y_i - (a + bx_i))^2$.`,
    },
    {
      id: "c65-2",
      statement: String.raw`Fitting a quadratic curve $y = c_0 + c_1x + c_2x^2$ to data still leads to a *linear* normal system in the unknown coefficients $(c_0, c_1, c_2)$.`,
      answer: true,
      explanation: String.raw`The model is nonlinear in $x$, but linear in the parameters $c_0, c_1, c_2$, so $M^TM\mathbf{v} = M^T\mathbf{y}$ applies directly.`,
    },
    {
      id: "c65-3",
      statement: String.raw`If all data points have distinct $x$-coordinates and there are at least $2$ points, the least squares line is unique.`,
      answer: true,
      explanation: String.raw`Theorem 6.5.1: the two columns of $M$ are linearly independent whenever the $x_i$ are not all equal.`,
    },
  ],
  "6.6": [
    {
      id: "c66-1",
      statement: String.raw`The $n$-th order Fourier approximation of $f(x)$ on $[0, 2\pi]$ is the orthogonal projection of $f$ onto the subspace of trigonometric polynomials of order $\le n$.`,
      answer: true,
      explanation: String.raw`Theorem 6.6.1 applies the Best Approximation Theorem directly in $C[0, 2\pi]$ with the $L^2$ inner product.`,
    },
    {
      id: "c66-2",
      statement: String.raw`Increasing the Fourier order $n$ requires recomputing all earlier coefficients $a_0, a_1, b_1, \dots$.`,
      answer: false,
      explanation: String.raw`Because the trigonometric basis $\{1, \cos kx, \sin kx\}$ is **orthogonal**, each coefficient depends only on $f$ and its own basis function.`,
    },
    {
      id: "c66-3",
      statement: String.raw`For $f(x) = x$ on $[0, 2\pi]$, all cosine coefficients $a_k$ ($k \ge 1$) are $0$.`,
      answer: true,
      explanation: String.raw`Example 1: $a_0 = 2\pi$, $a_k = 0$ for $k \ge 1$, and $b_k = -2/k$.`,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Chapter 6 Textbook Presets                                            */
/* ------------------------------------------------------------------ */

export const EX63_GRAM_SCHMIDT: readonly [Vec3, Vec3, Vec3] = [
  [1, 1, 1],
  [0, 1, 1],
  [0, 0, 1],
];

export const EX63_QR_MATRIX: readonly (readonly number[])[] = [
  [1, 0, 0],
  [1, 1, 0],
  [1, 1, 1],
];

export const EX64_LEAST_SQUARES = {
  A: [
    [1, -1],
    [3, 2],
    [-2, 4],
  ],
  b: [4, 1, 3] as Vec3,
};

export const EX65_LINE_POINTS: readonly Vec2[] = [
  [0, 1],
  [1, 3],
  [2, 4],
  [3, 4],
];

export const EX65_QUAD_POINTS: readonly Vec2[] = [
  [0.1, 0.05],
  [0.2, 0.2],
  [0.3, 0.44],
  [0.4, 0.78],
  [0.5, 1.23],
];
