/**
 * Chapter 3 — Euclidean Vector Spaces.
 * Curriculum metadata, quick-reference formulas, concept checks and textbook presets
 * (Anton, Rorres & Kaul, Elementary Linear Algebra, 12th ed.).
 */
import type { Vec3 } from "@/lib/linalg";

export type SectionId = "3.1" | "3.2" | "3.3" | "3.4" | "3.5";

export interface LabMeta {
  readonly id: string;
  readonly title: string;
  readonly kind: "2D" | "3D" | "2D/3D" | "R⁴";
}

export interface TopicMeta {
  readonly id: string;
  readonly title: string;
}

export interface SectionMeta {
  readonly id: SectionId;
  readonly title: string;
  readonly short: string;
  readonly blurb: string;
  readonly topics: readonly TopicMeta[];
  readonly labs: readonly LabMeta[];
}

export const SECTIONS: readonly SectionMeta[] = [
  {
    id: "3.1",
    title: "Vectors in 2-Space, 3-Space, and n-Space",
    short: "Vectors in Rⁿ",
    blurb: "Geometric vectors, vector arithmetic, components, and the space Rⁿ of ordered n-tuples.",
    topics: [
      { id: "t31-geometric", title: "Geometric vectors" },
      { id: "t31-arithmetic", title: "Vector addition & subtraction" },
      { id: "t31-scalar", title: "Scalar multiplication" },
      { id: "t31-coordinates", title: "Vectors in coordinate systems" },
      { id: "t31-rn", title: "Vectors in Rⁿ" },
      { id: "t31-properties", title: "Properties & linear combinations" },
      { id: "t31-check", title: "Concept check" },
    ],
    labs: [
      { id: "vector-ops", title: "Vector Arithmetic", kind: "2D" },
      { id: "points", title: "Vector Between Two Points", kind: "2D" },
    ],
  },
  {
    id: "3.2",
    title: "Norm, Dot Product, and Distance in Rⁿ",
    short: "Norm, Dot & Distance",
    blurb: "Length, unit vectors, distance, the dot product, angles, and the Cauchy–Schwarz inequality.",
    topics: [
      { id: "t32-norm", title: "Norm of a vector" },
      { id: "t32-unit", title: "Unit vectors" },
      { id: "t32-distance", title: "Distance in Rⁿ" },
      { id: "t32-dot", title: "Dot product & angle" },
      { id: "t32-properties", title: "Algebraic properties" },
      { id: "t32-cs", title: "Cauchy–Schwarz & triangle inequality" },
      { id: "t32-cube", title: "Challenge: cube diagonals" },
      { id: "t32-check", title: "Concept check" },
    ],
    labs: [
      { id: "norm-angle", title: "Norm, Distance & Angle", kind: "2D" },
      { id: "rn-examples", title: "Textbook Examples in R³ / R⁴", kind: "3D" },
      { id: "cube", title: "Cube Diagonals (Ex. 24)", kind: "3D" },
    ],
  },
  {
    id: "3.3",
    title: "Orthogonality",
    short: "Orthogonality & Projections",
    blurb: "Orthogonal vectors, point-normal equations, orthogonal projections, Pythagoras, and distance problems.",
    topics: [
      { id: "t33-orthogonal", title: "Orthogonal vectors" },
      { id: "t33-point-normal", title: "Point-normal equations" },
      { id: "t33-projection", title: "Orthogonal projections" },
      { id: "t33-operators", title: "Projection & reflection about a line" },
      { id: "t33-pythagoras", title: "Theorem of Pythagoras" },
      { id: "t33-distance", title: "Distance problems" },
      { id: "t33-check", title: "Concept check" },
    ],
    labs: [
      { id: "point-normal", title: "Point-Normal Explorer", kind: "2D/3D" },
      { id: "projection", title: "Projection & Pythagoras", kind: "2D" },
      { id: "operators", title: "Reflection & Projection Operators", kind: "2D" },
      { id: "planes", title: "Distance to Planes (Ex. 9–10)", kind: "3D" },
    ],
  },
  {
    id: "3.4",
    title: "The Geometry of Linear Systems",
    short: "Geometry of Linear Systems",
    blurb: "Vector and parametric equations of lines and planes, and the geometry of Ax = 0 and Ax = b.",
    topics: [
      { id: "t34-lines-planes", title: "Vector equations of lines & planes" },
      { id: "t34-examples", title: "Parametric equations" },
      { id: "t34-segments", title: "Lines through two points" },
      { id: "t34-dot-form", title: "Dot product form of linear systems" },
      { id: "t34-nonhomog", title: "Ax = 0 versus Ax = b" },
      { id: "t34-check", title: "Concept check" },
    ],
    labs: [
      { id: "line", title: "Parametric Line Builder", kind: "3D" },
      { id: "plane", title: "Parametric Plane Builder", kind: "3D" },
      { id: "r4", title: "Lines & Planes in R⁴", kind: "R⁴" },
      { id: "homogeneous", title: "Rows ⟂ Solutions (Thm 3.4.3)", kind: "3D" },
    ],
  },
  {
    id: "3.5",
    title: "Cross Product",
    short: "Cross Product",
    blurb: "The cross product, its geometry, areas of parallelograms and triangles, and the scalar triple product.",
    topics: [
      { id: "t35-definition", title: "Definition of u × v" },
      { id: "t35-properties", title: "Relationships & properties" },
      { id: "t35-unit", title: "Standard unit vectors" },
      { id: "t35-geometry", title: "Geometric interpretation" },
      { id: "t35-triple", title: "Scalar triple product" },
      { id: "t35-check", title: "Concept check" },
    ],
    labs: [
      { id: "cross", title: "Cross Product Sandbox", kind: "3D" },
      { id: "triangle", title: "Triangle Area (Ex. 4)", kind: "3D" },
      { id: "triple", title: "Triple Product & Coplanarity", kind: "3D" },
    ],
  },
];

export function getSection(id: SectionId): SectionMeta {
  const s = SECTIONS.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown section ${id}`);
  return s;
}

export function isSectionId(x: string): x is SectionId {
  return SECTIONS.some((s) => s.id === x);
}

/* ------------------------------------------------------------------ */
/* Formula & Theorem drawer                                             */
/* ------------------------------------------------------------------ */

export interface FormulaEntry {
  readonly name: string;
  readonly tex: string;
  readonly ref?: string;
}

export interface FormulaGroup {
  readonly section: SectionId;
  readonly title: string;
  readonly entries: readonly FormulaEntry[];
}

export const FORMULAS: readonly FormulaGroup[] = [
  {
    section: "3.1",
    title: "Vectors in Rⁿ",
    entries: [
      { name: "Vector from P₁ to P₂", tex: String.raw`\overrightarrow{P_1P_2} = (x_2-x_1,\ y_2-y_1,\ z_2-z_1)` },
      { name: "Componentwise operations", tex: String.raw`\mathbf{v}+\mathbf{w}=(v_1+w_1,\dots,v_n+w_n),\quad k\mathbf{v}=(kv_1,\dots,kv_n)` },
      { name: "Subtraction", tex: String.raw`\mathbf{w}-\mathbf{v}=\mathbf{w}+(-\mathbf{v})` },
      {
        name: "Properties of vector arithmetic",
        ref: "Thm 3.1.1",
        tex: String.raw`\begin{aligned}&\mathbf{u}+\mathbf{v}=\mathbf{v}+\mathbf{u},\ \ (\mathbf{u}+\mathbf{v})+\mathbf{w}=\mathbf{u}+(\mathbf{v}+\mathbf{w})\\&\mathbf{u}+\mathbf{0}=\mathbf{u},\ \ \mathbf{u}+(-\mathbf{u})=\mathbf{0}\\&k(\mathbf{u}+\mathbf{v})=k\mathbf{u}+k\mathbf{v},\ \ (k+m)\mathbf{u}=k\mathbf{u}+m\mathbf{u}\\&k(m\mathbf{u})=(km)\mathbf{u},\ \ 1\mathbf{u}=\mathbf{u}\end{aligned}`,
      },
      { name: "Zero and negatives", ref: "Thm 3.1.2", tex: String.raw`0\mathbf{v}=\mathbf{0},\quad k\mathbf{0}=\mathbf{0},\quad (-1)\mathbf{v}=-\mathbf{v}` },
      { name: "Linear combination", tex: String.raw`\mathbf{w}=k_1\mathbf{v}_1+k_2\mathbf{v}_2+\cdots+k_r\mathbf{v}_r` },
    ],
  },
  {
    section: "3.2",
    title: "Norm, Dot Product, Distance",
    entries: [
      { name: "Norm (length)", tex: String.raw`\|\mathbf{v}\|=\sqrt{v_1^2+v_2^2+\cdots+v_n^2}` },
      { name: "Norm properties", ref: "Thm 3.2.1", tex: String.raw`\|\mathbf{v}\|\ge 0,\quad \|\mathbf{v}\|=0\iff\mathbf{v}=\mathbf{0},\quad \|k\mathbf{v}\|=|k|\,\|\mathbf{v}\|` },
      { name: "Normalizing", tex: String.raw`\mathbf{u}=\frac{1}{\|\mathbf{v}\|}\mathbf{v}` },
      { name: "Distance", tex: String.raw`d(\mathbf{u},\mathbf{v})=\|\mathbf{u}-\mathbf{v}\|=\sqrt{(u_1-v_1)^2+\cdots+(u_n-v_n)^2}` },
      { name: "Dot product", tex: String.raw`\mathbf{u}\cdot\mathbf{v}=\|\mathbf{u}\|\|\mathbf{v}\|\cos\theta=u_1v_1+u_2v_2+\cdots+u_nv_n` },
      { name: "Angle", tex: String.raw`\theta=\cos^{-1}\!\left(\frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{u}\|\|\mathbf{v}\|}\right),\ 0\le\theta\le\pi` },
      { name: "Norm via dot product", tex: String.raw`\|\mathbf{v}\|=\sqrt{\mathbf{v}\cdot\mathbf{v}}` },
      {
        name: "Dot product properties",
        ref: "Thm 3.2.2",
        tex: String.raw`\mathbf{u}\cdot\mathbf{v}=\mathbf{v}\cdot\mathbf{u},\ \ \mathbf{u}\cdot(\mathbf{v}+\mathbf{w})=\mathbf{u}\cdot\mathbf{v}+\mathbf{u}\cdot\mathbf{w},\ \ k(\mathbf{u}\cdot\mathbf{v})=(k\mathbf{u})\cdot\mathbf{v},\ \ \mathbf{v}\cdot\mathbf{v}\ge0`,
      },
      { name: "Cauchy–Schwarz inequality", ref: "Thm 3.2.4", tex: String.raw`|\mathbf{u}\cdot\mathbf{v}|\le\|\mathbf{u}\|\,\|\mathbf{v}\|` },
      { name: "Triangle inequalities", ref: "Thm 3.2.5", tex: String.raw`\|\mathbf{u}+\mathbf{v}\|\le\|\mathbf{u}\|+\|\mathbf{v}\|,\quad d(\mathbf{u},\mathbf{v})\le d(\mathbf{u},\mathbf{w})+d(\mathbf{w},\mathbf{v})` },
      { name: "Parallelogram equation", ref: "Thm 3.2.6", tex: String.raw`\|\mathbf{u}+\mathbf{v}\|^2+\|\mathbf{u}-\mathbf{v}\|^2=2\left(\|\mathbf{u}\|^2+\|\mathbf{v}\|^2\right)` },
      { name: "Polarization", ref: "Thm 3.2.7", tex: String.raw`\mathbf{u}\cdot\mathbf{v}=\tfrac14\|\mathbf{u}+\mathbf{v}\|^2-\tfrac14\|\mathbf{u}-\mathbf{v}\|^2` },
    ],
  },
  {
    section: "3.3",
    title: "Orthogonality",
    entries: [
      { name: "Orthogonal vectors", tex: String.raw`\mathbf{u}\perp\mathbf{v}\iff\mathbf{u}\cdot\mathbf{v}=0` },
      { name: "Point-normal form", tex: String.raw`\mathbf{n}\cdot\overrightarrow{P_0P}=0:\ \ a(x-x_0)+b(y-y_0)+c(z-z_0)=0` },
      { name: "Normals of lines & planes", ref: "Thm 3.3.1", tex: String.raw`ax+by+c=0\ \perp\ (a,b),\qquad ax+by+cz+d=0\ \perp\ (a,b,c)` },
      { name: "Projection theorem", ref: "Thm 3.3.2", tex: String.raw`\mathbf{u}=\mathbf{w}_1+\mathbf{w}_2,\ \ \mathbf{w}_1=k\mathbf{a},\ \ \mathbf{w}_2\perp\mathbf{a}` },
      { name: "Orthogonal projection", tex: String.raw`\operatorname{proj}_{\mathbf{a}}\mathbf{u}=\frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\,\mathbf{a}` },
      { name: "Component orthogonal to a", tex: String.raw`\mathbf{u}-\operatorname{proj}_{\mathbf{a}}\mathbf{u}=\mathbf{u}-\frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\,\mathbf{a}` },
      { name: "Length of projection", tex: String.raw`\|\operatorname{proj}_{\mathbf{a}}\mathbf{u}\|=\frac{|\mathbf{u}\cdot\mathbf{a}|}{\|\mathbf{a}\|}=\|\mathbf{u}\|\,|\cos\theta|` },
      { name: "Projection onto line at angle θ", tex: String.raw`P_\theta=\begin{bmatrix}\cos^2\theta&\sin\theta\cos\theta\\\sin\theta\cos\theta&\sin^2\theta\end{bmatrix}` },
      { name: "Reflection about line at angle θ", tex: String.raw`H_\theta=\begin{bmatrix}\cos2\theta&\sin2\theta\\\sin2\theta&-\cos2\theta\end{bmatrix}` },
      { name: "Theorem of Pythagoras", ref: "Thm 3.3.3", tex: String.raw`\mathbf{u}\cdot\mathbf{v}=0\implies\|\mathbf{u}+\mathbf{v}\|^2=\|\mathbf{u}\|^2+\|\mathbf{v}\|^2` },
      { name: "Distance point → line (R²)", ref: "Thm 3.3.4", tex: String.raw`D=\frac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}` },
      { name: "Distance point → plane (R³)", ref: "Thm 3.3.4", tex: String.raw`D=\frac{|ax_0+by_0+cz_0+d|}{\sqrt{a^2+b^2+c^2}}` },
    ],
  },
  {
    section: "3.4",
    title: "Geometry of Linear Systems",
    entries: [
      { name: "Line through x₀ parallel to v", ref: "Thm 3.4.1", tex: String.raw`\mathbf{x}=\mathbf{x}_0+t\mathbf{v}\quad(-\infty<t<\infty)` },
      { name: "Plane through x₀ parallel to v₁, v₂", ref: "Thm 3.4.2", tex: String.raw`\mathbf{x}=\mathbf{x}_0+t_1\mathbf{v}_1+t_2\mathbf{v}_2` },
      { name: "Line through x₀ and x₁", tex: String.raw`\mathbf{x}=\mathbf{x}_0+t(\mathbf{x}_1-\mathbf{x}_0)=(1-t)\mathbf{x}_0+t\mathbf{x}_1` },
      { name: "Segment from x₀ to x₁", tex: String.raw`\mathbf{x}=(1-t)\mathbf{x}_0+t\mathbf{x}_1\quad(0\le t\le1)` },
      { name: "Dot-product form of Ax = 0", tex: String.raw`\mathbf{r}_i\cdot\mathbf{x}=0\quad(i=1,\dots,m)` },
      { name: "Rows ⟂ solutions", ref: "Thm 3.4.3", tex: String.raw`A\mathbf{x}=\mathbf{0}\implies \mathbf{x}\perp\mathbf{r}_1,\dots,\mathbf{r}_m` },
      { name: "General solution of Ax = b", tex: String.raw`\mathbf{x}=\mathbf{x}_0+\mathbf{x}_h,\quad A\mathbf{x}_0=\mathbf{b},\ A\mathbf{x}_h=\mathbf{0}` },
    ],
  },
  {
    section: "3.5",
    title: "Cross Product",
    entries: [
      {
        name: "Cross product",
        tex: String.raw`\mathbf{u}\times\mathbf{v}=\begin{vmatrix}\mathbf{i}&\mathbf{j}&\mathbf{k}\\u_1&u_2&u_3\\v_1&v_2&v_3\end{vmatrix}=(u_2v_3-u_3v_2,\ u_3v_1-u_1v_3,\ u_1v_2-u_2v_1)`,
      },
      { name: "Orthogonality", ref: "Thm 3.5.1", tex: String.raw`\mathbf{u}\cdot(\mathbf{u}\times\mathbf{v})=0,\quad\mathbf{v}\cdot(\mathbf{u}\times\mathbf{v})=0` },
      { name: "Lagrange's identity", ref: "Thm 3.5.1", tex: String.raw`\|\mathbf{u}\times\mathbf{v}\|^2=\|\mathbf{u}\|^2\|\mathbf{v}\|^2-(\mathbf{u}\cdot\mathbf{v})^2` },
      { name: "Triple vector products", ref: "Thm 3.5.1", tex: String.raw`\mathbf{u}\times(\mathbf{v}\times\mathbf{w})=(\mathbf{u}\cdot\mathbf{w})\mathbf{v}-(\mathbf{u}\cdot\mathbf{v})\mathbf{w}` },
      { name: "Anticommutativity", ref: "Thm 3.5.2", tex: String.raw`\mathbf{u}\times\mathbf{v}=-(\mathbf{v}\times\mathbf{u}),\quad \mathbf{u}\times\mathbf{u}=\mathbf{0}` },
      { name: "Standard unit vectors", tex: String.raw`\mathbf{i}\times\mathbf{j}=\mathbf{k},\ \ \mathbf{j}\times\mathbf{k}=\mathbf{i},\ \ \mathbf{k}\times\mathbf{i}=\mathbf{j}` },
      { name: "Magnitude", tex: String.raw`\|\mathbf{u}\times\mathbf{v}\|=\|\mathbf{u}\|\|\mathbf{v}\|\sin\theta` },
      { name: "Parallelogram area", ref: "Thm 3.5.3", tex: String.raw`A=\|\mathbf{u}\times\mathbf{v}\|` },
      { name: "Triangle area", tex: String.raw`A=\tfrac12\|\overrightarrow{P_1P_2}\times\overrightarrow{P_1P_3}\|` },
      { name: "Scalar triple product", tex: String.raw`\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})=\begin{vmatrix}u_1&u_2&u_3\\v_1&v_2&v_3\\w_1&w_2&w_3\end{vmatrix}` },
      { name: "Volume of parallelepiped", ref: "Thm 3.5.4", tex: String.raw`V=|\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})|` },
      { name: "Coplanarity test", ref: "Thm 3.5.5", tex: String.raw`\mathbf{u},\mathbf{v},\mathbf{w}\text{ coplanar}\iff\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})=0` },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Concept checks (True / False)                                         */
/* ------------------------------------------------------------------ */

export interface ConceptCheck {
  readonly id: string;
  /** Mini-markdown statement (supports $inline math$). */
  readonly statement: string;
  readonly answer: boolean;
  readonly explanation: string;
}

export const CONCEPT_CHECKS: Readonly<Record<SectionId, readonly ConceptCheck[]>> = {
  "3.1": [
    {
      id: "c31-1",
      statement: String.raw`Two equivalent vectors must have the same initial point.`,
      answer: false,
      explanation: String.raw`Equivalent vectors have the same length and direction; their initial points may differ — a vector can be translated freely.`,
    },
    {
      id: "c31-2",
      statement: String.raw`The vectors $(a, b)$ and $(a, b, 0)$ are equivalent.`,
      answer: false,
      explanation: String.raw`One lives in $\mathbb{R}^2$ and the other in $\mathbb{R}^3$; vectors with different numbers of components are never equal.`,
    },
    {
      id: "c31-3",
      statement: String.raw`If $k$ is a scalar and $\mathbf{v}$ is a vector, then $\mathbf{v}$ and $k\mathbf{v}$ are parallel if and only if $k \ge 0$.`,
      answer: false,
      explanation: String.raw`$\mathbf{v}$ and $k\mathbf{v}$ are parallel for **every** scalar $k$; a negative $k$ simply reverses the direction.`,
    },
    {
      id: "c31-4",
      statement: String.raw`The vectors $\mathbf{v} + (\mathbf{u} + \mathbf{w})$ and $(\mathbf{w} + \mathbf{v}) + \mathbf{u}$ are the same.`,
      answer: true,
      explanation: String.raw`By the commutative and associative laws of Theorem 3.1.1, the order and grouping of a sum do not matter.`,
    },
  ],
  "3.2": [
    {
      id: "c32-1",
      statement: String.raw`If each component of a vector in $\mathbb{R}^3$ is doubled, the norm of that vector is doubled.`,
      answer: true,
      explanation: String.raw`$\|2\mathbf{v}\| = |2|\,\|\mathbf{v}\| = 2\|\mathbf{v}\|$ by Theorem 3.2.1(c).`,
    },
    {
      id: "c32-2",
      statement: String.raw`Every vector in $\mathbb{R}^n$ has a positive norm.`,
      answer: false,
      explanation: String.raw`The zero vector has norm $0$. Norms are **nonnegative**, and $\|\mathbf{v}\| = 0$ only when $\mathbf{v} = \mathbf{0}$.`,
    },
    {
      id: "c32-3",
      statement: String.raw`If $\mathbf{u} \cdot \mathbf{v} = 0$, then either $\mathbf{u} = \mathbf{0}$ or $\mathbf{v} = \mathbf{0}$.`,
      answer: false,
      explanation: String.raw`Nonzero orthogonal vectors such as $(1,0)$ and $(0,1)$ have dot product $0$.`,
    },
    {
      id: "c32-4",
      statement: String.raw`$|\mathbf{u}\cdot\mathbf{v}| \le \|\mathbf{u}\|\,\|\mathbf{v}\|$ for all $\mathbf{u}, \mathbf{v}$ in $\mathbb{R}^n$.`,
      answer: true,
      explanation: String.raw`This is the Cauchy–Schwarz inequality (Theorem 3.2.4); equality holds exactly when one vector is a scalar multiple of the other.`,
    },
  ],
  "3.3": [
    {
      id: "c33-1",
      statement: String.raw`$\operatorname{proj}_{\mathbf{a}}(\operatorname{proj}_{\mathbf{a}}\mathbf{u}) = \operatorname{proj}_{\mathbf{a}}\mathbf{u}$ for nonzero $\mathbf{a}$ and $\mathbf{u}$.`,
      answer: true,
      explanation: String.raw`$\operatorname{proj}_{\mathbf{a}}\mathbf{u}$ already lies along $\mathbf{a}$, and projecting a multiple $k\mathbf{a}$ onto $\mathbf{a}$ returns $k\mathbf{a}$. Projection is *idempotent*.`,
    },
    {
      id: "c33-2",
      statement: String.raw`If $\operatorname{proj}_{\mathbf{a}}\mathbf{u} = \operatorname{proj}_{\mathbf{a}}\mathbf{v}$, then $\mathbf{u} = \mathbf{v}$.`,
      answer: false,
      explanation: String.raw`Any two vectors that differ by a vector orthogonal to $\mathbf{a}$ have the same projection, e.g. $\mathbf{a}=(1,0)$, $\mathbf{u}=(2,5)$, $\mathbf{v}=(2,-1)$.`,
    },
    {
      id: "c33-3",
      statement: String.raw`$\|\mathbf{u} + \mathbf{v}\| = \|\mathbf{u}\| + \|\mathbf{v}\|$ for all vectors $\mathbf{u}, \mathbf{v}$.`,
      answer: false,
      explanation: String.raw`In general only the triangle inequality $\|\mathbf{u}+\mathbf{v}\| \le \|\mathbf{u}\| + \|\mathbf{v}\|$ holds; equality requires $\mathbf{u}, \mathbf{v}$ to point in the same direction. Try $\mathbf{u}=(1,0)$, $\mathbf{v}=(0,1)$: $\sqrt2 \ne 2$.`,
    },
  ],
  "3.4": [
    {
      id: "c34-1",
      statement: String.raw`The vector equation of a plane is uniquely determined by one point in the plane and one nonzero vector parallel to the plane.`,
      answer: false,
      explanation: String.raw`A point and **one** direction only determine a line; infinitely many planes contain it. A plane needs a point and **two noncollinear** vectors $\mathbf{v}_1, \mathbf{v}_2$ (or a normal vector).`,
    },
    {
      id: "c34-2",
      statement: String.raw`All solution vectors of the linear system $A\mathbf{x} = \mathbf{b}$ are orthogonal to the row vectors of $A$ if and only if $\mathbf{b} = \mathbf{0}$.`,
      answer: true,
      explanation: String.raw`$\mathbf{r}_i \cdot \mathbf{x} = b_i$ for every solution, so all solutions are orthogonal to every row exactly when each $b_i = 0$ (Theorem 3.4.3).`,
    },
    {
      id: "c34-3",
      statement: String.raw`If $\mathbf{x}_1$ and $\mathbf{x}_2$ are two solutions of $A\mathbf{x} = \mathbf{b}$, then $\mathbf{x}_1 - \mathbf{x}_2$ is a solution of $A\mathbf{x} = \mathbf{0}$.`,
      answer: true,
      explanation: String.raw`$A(\mathbf{x}_1 - \mathbf{x}_2) = A\mathbf{x}_1 - A\mathbf{x}_2 = \mathbf{b} - \mathbf{b} = \mathbf{0}$.`,
    },
  ],
  "3.5": [
    {
      id: "c35-1",
      statement: String.raw`$\mathbf{u} \times \mathbf{v} \ne \mathbf{0}$ if and only if $\mathbf{u}$ and $\mathbf{v}$ are nonzero and not parallel.`,
      answer: true,
      explanation: String.raw`$\|\mathbf{u}\times\mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin\theta$ vanishes exactly when a vector is zero or $\theta \in \{0, \pi\}$ (parallel vectors).`,
    },
    {
      id: "c35-2",
      statement: String.raw`The scalar triple product $\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})$ determines a vector whose length equals the volume of the parallelepiped determined by $\mathbf{u}$, $\mathbf{v}$, $\mathbf{w}$.`,
      answer: false,
      explanation: String.raw`It is a **scalar**, not a vector; its *absolute value* is the volume (Theorem 3.5.4).`,
    },
    {
      id: "c35-3",
      statement: String.raw`$\|\mathbf{v} \times \mathbf{u}\|$ equals the area of the parallelogram determined by $\mathbf{u}$ and $\mathbf{v}$.`,
      answer: true,
      explanation: String.raw`$\mathbf{v}\times\mathbf{u} = -(\mathbf{u}\times\mathbf{v})$ has the same norm as $\mathbf{u}\times\mathbf{v}$, which is the area by Theorem 3.5.3.`,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Textbook presets                                                       */
/* ------------------------------------------------------------------ */

export interface RnPreset {
  readonly id: string;
  readonly label: string;
  readonly u: readonly number[];
  readonly v: readonly number[];
  /** Which quantity the example focuses on. */
  readonly focus: "norm" | "distance" | "dot";
  readonly note: string;
}

/** Section 3.2 textbook examples (norms, distance, dot product). */
export const RN_PRESETS: readonly RnPreset[] = [
  { id: "ex1-r3", label: "Ex. 1 — norm in R³", u: [-3, 2, 1], v: [0, 0, 0], focus: "norm", note: String.raw`$\|\mathbf{v}\| = \sqrt{(-3)^2+2^2+1^2} = \sqrt{14}$` },
  { id: "ex1-r4", label: "Ex. 1 — norm in R⁴", u: [2, -1, 3, -5], v: [0, 0, 0, 0], focus: "norm", note: String.raw`$\|\mathbf{v}\| = \sqrt{2^2+(-1)^2+3^2+(-5)^2} = \sqrt{39}$` },
  { id: "ex4-dist", label: "Ex. 4 — distance in R⁴", u: [1, 3, -2, 7], v: [0, 7, 2, 2], focus: "distance", note: String.raw`$d(\mathbf{u},\mathbf{v}) = \sqrt{1+16+16+25} = \sqrt{58}$` },
  { id: "ex5-dot", label: "Ex. 5 — dot product", u: [0, 0, 1], v: [0, 2, 2], focus: "dot", note: String.raw`$\mathbf{u}\cdot\mathbf{v} = \|\mathbf{u}\|\|\mathbf{v}\|\cos 45^\circ = (1)(\sqrt8)(1/\sqrt2) = 2$` },
];

export interface PointNormalPreset {
  readonly id: string;
  readonly label: string;
  readonly dim: 2 | 3;
  readonly n: readonly number[];
  readonly p0: readonly number[];
  readonly equation: string;
}

export const POINT_NORMAL_PRESETS: readonly PointNormalPreset[] = [
  { id: "ex2-line", label: "Ex. 2 — line in R²", dim: 2, n: [6, 1], p0: [3, -7], equation: String.raw`6(x-3)+(y+7)=0` },
  { id: "ex2-plane", label: "Ex. 2 — plane in R³", dim: 3, n: [4, 2, -5], p0: [3, 0, 7], equation: String.raw`4(x-3)+2y-5(z-7)=0` },
];

export const OPERATOR_PRESET = { theta: Math.PI / 6, x: [1, 5] as const };

export const PARALLEL_PLANES_PRESET = {
  plane1: { normal: [1, 2, -2] as Vec3, rhs: 3 },
  plane2: { normal: [2, 4, -4] as Vec3, rhs: 7 },
};

export const POINT_PLANE_PRESET = { point: [1, -4, -3] as Vec3, plane: { normal: [2, -3, 6] as Vec3, rhs: -1 } };

export const LINE_PRESETS = {
  ex1b: { label: "Ex. 1(b) — line through (1, 2, −3) ∥ (4, −5, 1)", x0: [1, 2, -3] as Vec3, v: [4, -5, 1] as Vec3 },
  ex5: { label: "Ex. 5 — segment (1, −3, 0) → (5, 6, 0)", x0: [1, -3, 0] as Vec3, x1: [5, 6, 0] as Vec3 },
};

export const PLANE_PRESETS = {
  ex2: {
    label: "Ex. 2 — plane x − y + 2z = 5",
    x0: [5, 0, 0] as Vec3,
    v1: [1, 1, 0] as Vec3,
    v2: [-2, 0, 1] as Vec3,
  },
};

export const R4_PRESET = {
  line: { x0: [0, 0, 0, 0], v: [5, -3, 6, 1] },
  plane: { x0: [2, -1, 0, 3], v1: [1, 5, 2, -4], v2: [0, 7, -8, 6] },
};

export const CROSS_PRESETS = {
  ex1: { label: "Ex. 1 & 2 — u = (1, 2, −2), v = (3, 0, 1)", u: [1, 2, -2] as Vec3, v: [3, 0, 1] as Vec3 },
  ij: { label: "i × j = k", u: [1, 0, 0] as Vec3, v: [0, 1, 0] as Vec3 },
  parallel: { label: "Parallel vectors", u: [1, 2, 1] as Vec3, v: [2, 4, 2] as Vec3 },
};

export const TRIANGLE_PRESET = { p1: [2, 2, 0] as Vec3, p2: [-1, 0, 2] as Vec3, p3: [0, 4, 3] as Vec3 };

export const TRIPLE_PRESETS = {
  ex5: { label: "Ex. 5 — u·(v×w) = 49", u: [3, -2, -5] as Vec3, v: [1, 4, -4] as Vec3, w: [0, 3, 2] as Vec3 },
  coplanar: { label: "Coplanar: w = u + 2v", u: [1, 0, 1] as Vec3, v: [0, 2, 1] as Vec3, w: [1, 4, 3] as Vec3 },
  unit: { label: "Unit cube i, j, k", u: [1, 0, 0] as Vec3, v: [0, 1, 0] as Vec3, w: [0, 0, 1] as Vec3 },
};

export const HOMOGENEOUS_PRESETS = {
  line: {
    label: "Rank 2 → solution line",
    A: [
      [1, 1, 1],
      [1, -1, 0],
      [2, 0, 1],
    ],
  },
  plane: {
    label: "Rank 1 → solution plane",
    A: [
      [1, 2, -1],
      [2, 4, -2],
      [-1, -2, 1],
    ],
  },
  ex6: {
    label: "Ex. 6 — rows ⟂ solution plane",
    A: [
      [1, 3, -2],
      [2, 6, -4],
      [-1, -3, 2],
    ],
  },
} as const;
