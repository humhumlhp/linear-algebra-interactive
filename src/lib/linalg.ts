/**
 * Strictly-typed linear algebra utilities for Chapter 3 (Euclidean Vector Spaces).
 *
 * Vectors are represented as readonly numeric tuples / arrays so that the same
 * functions work in R^2, R^3 and general R^n. Functions that only make sense in a
 * particular dimension (cross product, 2D reflections, ...) use fixed-size tuples.
 */

export type Vec = readonly number[];
export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];
export type Mat3 = readonly [Vec3, Vec3, Vec3];
export type Matrix = readonly (readonly number[])[];

/** Default tolerance used for floating point comparisons. */
export const EPS = 1e-9;

export class DimensionError extends Error {
  constructor(op: string, a: number, b: number) {
    super(`${op}: dimension mismatch (${a} vs ${b})`);
    this.name = "DimensionError";
  }
}

function assertSameDim(op: string, u: Vec, v: Vec): void {
  if (u.length !== v.length) throw new DimensionError(op, u.length, v.length);
}

/* ------------------------------------------------------------------ */
/* Section 3.1 — vector arithmetic                                     */
/* ------------------------------------------------------------------ */

export function add<T extends Vec>(u: T, v: T): T;
export function add(u: Vec, v: Vec): Vec {
  assertSameDim("add", u, v);
  return u.map((x, i) => x + v[i]);
}

export function sub<T extends Vec>(u: T, v: T): T;
export function sub(u: Vec, v: Vec): Vec {
  assertSameDim("sub", u, v);
  return u.map((x, i) => x - v[i]);
}

export function scale<T extends Vec>(k: number, v: T): T;
export function scale(k: number, v: Vec): Vec {
  return v.map((x) => k * x);
}

export function negate<T extends Vec>(v: T): T {
  return scale(-1, v);
}

export function zero(n: number): number[] {
  return Array.from({ length: n }, () => 0);
}

/** Linear combination c1 v1 + c2 v2 + ... */
export function linearCombination(coeffs: readonly number[], vectors: readonly Vec[]): number[] {
  if (coeffs.length !== vectors.length) throw new DimensionError("linearCombination", coeffs.length, vectors.length);
  if (vectors.length === 0) return [];
  const n = vectors[0].length;
  const out = zero(n);
  vectors.forEach((v, j) => {
    if (v.length !== n) throw new DimensionError("linearCombination", n, v.length);
    for (let i = 0; i < n; i++) out[i] += coeffs[j] * v[i];
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Section 3.2 — norm, dot product, distance, angle                    */
/* ------------------------------------------------------------------ */

export function dot(u: Vec, v: Vec): number {
  assertSameDim("dot", u, v);
  let s = 0;
  for (let i = 0; i < u.length; i++) s += u[i] * v[i];
  return s;
}

export function normSquared(v: Vec): number {
  return dot(v, v);
}

export function norm(v: Vec): number {
  return Math.sqrt(normSquared(v));
}

/** d(u, v) = ||u − v|| */
export function distance(u: Vec, v: Vec): number {
  return norm(sub(u, v));
}

/** Unit vector in the direction of v (normalization). Throws for the zero vector. */
export function normalize<T extends Vec>(v: T): T {
  const n = norm(v);
  if (n < EPS) throw new Error("normalize: cannot normalize the zero vector");
  return scale(1 / n, v);
}

/** Angle θ ∈ [0, π] between nonzero u and v. Returns NaN if either vector is zero. */
export function angleBetween(u: Vec, v: Vec): number {
  const nu = norm(u);
  const nv = norm(v);
  if (nu < EPS || nv < EPS) return Number.NaN;
  const c = clamp(dot(u, v) / (nu * nv), -1, 1);
  return Math.acos(c);
}

export type AngleClass = "acute" | "obtuse" | "orthogonal" | "undefined";

/** Classify the angle via the sign of u · v (Section 3.2). */
export function classifyAngle(u: Vec, v: Vec, eps = 1e-6): AngleClass {
  if (norm(u) < EPS || norm(v) < EPS) return "undefined";
  const d = dot(u, v);
  if (Math.abs(d) <= eps) return "orthogonal";
  return d > 0 ? "acute" : "obtuse";
}

export function isOrthogonal(u: Vec, v: Vec, eps = 1e-9): boolean {
  return Math.abs(dot(u, v)) <= eps;
}

/* ------------------------------------------------------------------ */
/* Section 3.3 — orthogonality and projections                          */
/* ------------------------------------------------------------------ */

/** proj_a u = ((u · a) / ||a||²) a   (Theorem 3.3.2) */
export function projection<T extends Vec>(u: T, a: T): T {
  const aa = normSquared(a);
  if (aa < EPS) throw new Error("projection: a must be nonzero");
  return scale(dot(u, a) / aa, a);
}

/** u − proj_a u : the vector component of u orthogonal to a. */
export function orthogonalComponent<T extends Vec>(u: T, a: T): T {
  return sub(u, projection(u, a));
}

/** ||proj_a u|| = |u · a| / ||a|| */
export function projectionLength(u: Vec, a: Vec): number {
  const na = norm(a);
  if (na < EPS) throw new Error("projectionLength: a must be nonzero");
  return Math.abs(dot(u, a)) / na;
}

/** Orthogonal projection of R² onto the line through the origin at angle θ. */
export function projectOntoLine2D(theta: number, v: Vec2): Vec2 {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  // P_θ = [[cos²θ, sinθcosθ],[sinθcosθ, sin²θ]]
  return [c * c * v[0] + s * c * v[1], s * c * v[0] + s * s * v[1]];
}

/** Reflection of R² about the line through the origin at angle θ. */
export function reflectAboutLine2D(theta: number, v: Vec2): Vec2 {
  const c2 = Math.cos(2 * theta);
  const s2 = Math.sin(2 * theta);
  // H_θ = [[cos2θ, sin2θ],[sin2θ, −cos2θ]]
  return [c2 * v[0] + s2 * v[1], s2 * v[0] - c2 * v[1]];
}

/**
 * Distance from point P0 to the hyperplane n · x + d = 0  (i.e. a x + b y + c z + d = 0).
 * D = |n · P0 + d| / ||n||   (Theorem 3.3.4)
 */
export function distancePointToHyperplane(p0: Vec, n: Vec, d: number): number {
  const nn = norm(n);
  if (nn < EPS) throw new Error("distancePointToHyperplane: normal must be nonzero");
  return Math.abs(dot(n, p0) + d) / nn;
}

/** A plane written as a x + b y + c z = rhs. */
export interface Plane {
  readonly normal: Vec3;
  readonly rhs: number;
}

/** Returns a point on the plane n · x = rhs (closest to the origin). */
export function pointOnPlane(plane: Plane): Vec3 {
  const nn = normSquared(plane.normal);
  if (nn < EPS) throw new Error("pointOnPlane: normal must be nonzero");
  return scale(plane.rhs / nn, plane.normal);
}

export function areParallel(u: Vec, v: Vec, eps = 1e-9): boolean {
  if (u.length === 3 && v.length === 3) return norm(cross(u as Vec3, v as Vec3)) <= eps * Math.max(1, norm(u) * norm(v));
  const c = angleBetween(u, v);
  return Number.isNaN(c) || Math.abs(Math.sin(c)) <= eps;
}

/** Distance between two parallel planes (Example 10 in §3.3). Throws if not parallel. */
export function distanceBetweenParallelPlanes(p1: Plane, p2: Plane): number {
  if (!areParallel(p1.normal, p2.normal)) throw new Error("distanceBetweenParallelPlanes: planes are not parallel");
  const p0 = pointOnPlane(p1);
  return distancePointToHyperplane(p0, p2.normal, -p2.rhs);
}

/* ------------------------------------------------------------------ */
/* Section 3.5 — cross product and triple product                       */
/* ------------------------------------------------------------------ */

export function cross(u: Vec3, v: Vec3): Vec3 {
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
}

/** u · (v × w) */
export function scalarTripleProduct(u: Vec3, v: Vec3, w: Vec3): number {
  return dot(u, cross(v, w));
}

/** det of a 3×3 matrix given by rows. */
export function det3(m: Mat3): number {
  return scalarTripleProduct(m[0], m[1], m[2]);
}

/** Area of the parallelogram determined by u and v: ||u × v||. */
export function parallelogramArea(u: Vec3, v: Vec3): number {
  return norm(cross(u, v));
}

/** Area of triangle P1P2P3 = ½ ||P1P2 × P1P3||. */
export function triangleArea(p1: Vec3, p2: Vec3, p3: Vec3): number {
  return 0.5 * parallelogramArea(sub(p2, p1), sub(p3, p1));
}

/** Volume of the parallelepiped determined by u, v, w = |u · (v × w)|. */
export function parallelepipedVolume(u: Vec3, v: Vec3, w: Vec3): number {
  return Math.abs(scalarTripleProduct(u, v, w));
}

export function areCoplanar(u: Vec3, v: Vec3, w: Vec3, eps = 1e-9): boolean {
  return Math.abs(scalarTripleProduct(u, v, w)) <= eps;
}

/** Both sides of Lagrange's identity: ||u × v||² and ||u||²||v||² − (u · v)². */
export function lagrangeIdentity(u: Vec3, v: Vec3): { lhs: number; rhs: number } {
  return { lhs: normSquared(cross(u, v)), rhs: normSquared(u) * normSquared(v) - dot(u, v) ** 2 };
}

/* ------------------------------------------------------------------ */
/* Section 3.4 — matrices, RREF and null spaces                          */
/* ------------------------------------------------------------------ */

export function matVec(A: Matrix, x: Vec): number[] {
  return A.map((row) => dot(row, x));
}

/** Reduced row echelon form, returning the matrix and pivot columns. */
export function rref(A: Matrix, eps = 1e-10): { R: number[][]; pivots: number[] } {
  const R = A.map((r) => [...r]);
  const m = R.length;
  const n = m > 0 ? R[0].length : 0;
  const pivots: number[] = [];
  let row = 0;
  for (let col = 0; col < n && row < m; col++) {
    let best = row;
    for (let i = row + 1; i < m; i++) if (Math.abs(R[i][col]) > Math.abs(R[best][col])) best = i;
    if (Math.abs(R[best][col]) <= eps) continue;
    [R[row], R[best]] = [R[best], R[row]];
    const p = R[row][col];
    for (let j = 0; j < n; j++) R[row][j] /= p;
    for (let i = 0; i < m; i++) {
      if (i === row) continue;
      const f = R[i][col];
      if (f === 0) continue;
      for (let j = 0; j < n; j++) R[i][j] -= f * R[row][j];
    }
    pivots.push(col);
    row++;
  }
  for (const r of R) for (let j = 0; j < n; j++) if (Math.abs(r[j]) <= eps) r[j] = 0;
  return { R, pivots };
}

/** Basis for the solution space of A x = 0 (one vector per free variable). */
export function nullSpaceBasis(A: Matrix): number[][] {
  const n = A.length > 0 ? A[0].length : 0;
  const { R, pivots } = rref(A);
  const free = Array.from({ length: n }, (_, j) => j).filter((j) => !pivots.includes(j));
  return free.map((f) => {
    const x = zero(n);
    x[f] = 1;
    pivots.forEach((pc, i) => {
      x[pc] = -R[i][f];
    });
    return x;
  });
}

/* ------------------------------------------------------------------ */
/* Chapter 4 — general matrices, bases, change of basis, rank/nullity   */
/* ------------------------------------------------------------------ */

export function transpose(A: Matrix): number[][] {
  const m = A.length;
  if (m === 0) return [];
  const n = A[0].length;
  return Array.from({ length: n }, (_, j) => Array.from({ length: m }, (__, i) => A[i][j]));
}

export function matMul(A: Matrix, B: Matrix): number[][] {
  const m = A.length;
  const k = m > 0 ? A[0].length : 0;
  const p = B.length > 0 ? B[0].length : 0;
  if (B.length !== k) throw new DimensionError("matMul", k, B.length);
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: p }, (__, j) => {
      let s = 0;
      for (let t = 0; t < k; t++) s += A[i][t] * B[t][j];
      return Math.abs(s) < 1e-12 ? 0 : s;
    }),
  );
}

/** General n×n determinant via Gaussian elimination with partial pivoting. */
export function det(A: Matrix, eps = 1e-10): number {
  const n = A.length;
  if (n === 0) return 1;
  if (A.some((r) => r.length !== n)) throw new DimensionError("det", n, A[0]?.length ?? 0);
  const M = A.map((r) => [...r]);
  let sign = 1;
  let d = 1;
  for (let col = 0; col < n; col++) {
    let best = col;
    for (let i = col + 1; i < n; i++) if (Math.abs(M[i][col]) > Math.abs(M[best][col])) best = i;
    if (Math.abs(M[best][col]) <= eps) return 0;
    if (best !== col) {
      [M[col], M[best]] = [M[best], M[col]];
      sign = -sign;
    }
    const pivot = M[col][col];
    d *= pivot;
    for (let i = col + 1; i < n; i++) {
      const f = M[i][col] / pivot;
      for (let j = col; j < n; j++) M[i][j] -= f * M[col][j];
    }
  }
  const out = sign * d;
  return Math.abs(out) < 1e-12 ? 0 : out;
}

/** Inverse of a square matrix via Gauss–Jordan on [A | I]. Returns null if singular. */
export function matInv(A: Matrix, eps = 1e-10): number[][] | null {
  const n = A.length;
  if (n === 0 || A.some((r) => r.length !== n)) return null;
  const aug = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  const { R, pivots } = rref(aug, eps);
  if (pivots.length < n || pivots[n - 1] >= n) return null;
  return R.map((r) => r.slice(n));
}

export function rank(A: Matrix): number {
  return rref(A).pivots.length;
}

export function nullity(A: Matrix): number {
  const n = A.length > 0 ? A[0].length : 0;
  return n - rank(A);
}

/** Basis for row(A): nonzero rows of RREF(A) (Theorem 4.8.4). */
export function rowSpaceBasis(A: Matrix): number[][] {
  const { R, pivots } = rref(A);
  return R.slice(0, pivots.length);
}

/** Basis for col(A): pivot columns of original A (Theorem 4.8.5). */
export function colSpaceBasis(A: Matrix): { basis: number[][]; pivotCols: number[] } {
  const { pivots } = rref(A);
  const cols = transpose(A);
  return { basis: pivots.map((c) => cols[c]), pivotCols: pivots };
}

/** Basis for null(A^T), the left null space of A. */
export function leftNullSpaceBasis(A: Matrix): number[][] {
  return nullSpaceBasis(transpose(A));
}

/** Solve A x = b via RREF of the augmented matrix [A | b]. */
export function solveLinearSystem(
  A: Matrix,
  b: Vec,
  eps = 1e-10,
): { consistent: boolean; particular: number[] | null; nullBasis: number[][]; R: number[][]; pivots: number[] } {
  const m = A.length;
  const n = m > 0 ? A[0].length : 0;
  if (b.length !== m) throw new DimensionError("solveLinearSystem", m, b.length);
  const aug = A.map((r, i) => [...r, b[i]]);
  const { R, pivots } = rref(aug, eps);
  if (pivots.includes(n)) {
    return { consistent: false, particular: null, nullBasis: nullSpaceBasis(A), R, pivots };
  }
  const particular = zero(n);
  pivots.forEach((pc, i) => {
    particular[pc] = R[i][n];
  });
  return { consistent: true, particular, nullBasis: nullSpaceBasis(A), R, pivots };
}

/** True iff the given vectors are linearly independent. */
export function isLinearlyIndependent(vectors: readonly Vec[]): boolean {
  if (vectors.length === 0) return true;
  const A = transpose(vectors);
  return rank(A) === vectors.length;
}

/** Coordinate vector [v]_B relative to a basis B = [b1, ..., bn]. Returns null if not in span or B is dependent. */
export function coordinatesInBasis(v: Vec, basis: readonly Vec[]): number[] | null {
  if (basis.length === 0) return null;
  const B = transpose(basis);
  const sol = solveLinearSystem(B, v);
  if (!sol.consistent || sol.nullBasis.length > 0) return null;
  return sol.particular;
}

/**
 * Transition matrix P_{from -> to} such that [v]_to = P [v]_from.
 * Computed via Gauss–Jordan on [B_to | B_from] -> [I | P] (Section 4.7).
 */
export function transitionMatrix(
  fromBasis: readonly Vec[],
  toBasis: readonly Vec[],
): { matrix: number[][]; augmentedRref: number[][] } | null {
  const n = fromBasis.length;
  if (n === 0 || toBasis.length !== n) return null;
  const Bto = transpose(toBasis);
  const Bfrom = transpose(fromBasis);
  if (Bto.length !== n || Bfrom.length !== n) return null;
  const aug = Bto.map((r, i) => [...r, ...Bfrom[i]]);
  const { R, pivots } = rref(aug);
  if (pivots.length < n || pivots[n - 1] >= n) return null;
  return { matrix: R.map((r) => r.slice(n)), augmentedRref: R };
}

/** Evaluate the Wronskian determinant given the k×k derivative matrix at x. */
export function wronskian(derivativeMatrix: Matrix): number {
  return det(derivativeMatrix);
}

/* ------------------------------------------------------------------ */
/* Chapter 6 — inner products, Gram–Schmidt, QR, least squares, Fourier */
/* ------------------------------------------------------------------ */

/** Weighted Euclidean inner product <u, v>_w = Σ w_i u_i v_i (Section 6.1). */
export function weightedDot(u: Vec, v: Vec, weights: Vec): number {
  assertSameDim("weightedDot", u, v);
  assertSameDim("weightedDot", u, weights);
  let s = 0;
  for (let i = 0; i < u.length; i++) s += weights[i] * u[i] * v[i];
  return s;
}

export function weightedNorm(v: Vec, weights: Vec): number {
  return Math.sqrt(Math.max(0, weightedDot(v, v, weights)));
}

export function weightedAngle(u: Vec, v: Vec, weights: Vec): number {
  const nu = weightedNorm(u, weights);
  const nv = weightedNorm(v, weights);
  if (nu < EPS || nv < EPS) return Number.NaN;
  return Math.acos(clamp(weightedDot(u, v, weights) / (nu * nv), -1, 1));
}

/** Standard Frobenius inner product <A, B> = tr(B^T A) = Σ a_ij b_ij (§6.1 Ex. 6). */
export function frobeniusDot(A: Matrix, B: Matrix): number {
  let s = 0;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < (A[i]?.length ?? 0); j++) s += A[i][j] * (B[i]?.[j] ?? 0);
  }
  return s;
}

/**
 * Gram–Schmidt orthogonalization process (Theorem 6.3.5).
 * Returns both orthogonal vectors v_k and orthonormal vectors q_k.
 */
export function gramSchmidt(vectors: readonly Vec[]): {
  orthogonal: number[][];
  orthonormal: number[][];
} {
  const orthogonal: number[][] = [];
  const orthonormal: number[][] = [];

  for (const u of vectors) {
    let v = [...u];
    for (const prev of orthogonal) {
      const pNormSq = normSquared(prev);
      if (pNormSq > EPS) {
        const factor = dot(u, prev) / pNormSq;
        v = v.map((x, i) => x - factor * prev[i]);
      }
    }
    v = v.map((x) => (Math.abs(x) < 1e-11 ? 0 : x));
    orthogonal.push(v);
    const nv = norm(v);
    orthonormal.push(nv > EPS ? v.map((x) => x / nv) : v.map(() => 0));
  }
  return { orthogonal, orthonormal };
}

/**
 * QR-Decomposition A = Q R for an m×n matrix A with linearly independent columns (Theorem 6.3.7).
 * Returns null if the columns of A are linearly dependent.
 */
export function qrDecomposition(A: Matrix): { Q: number[][]; R: number[][] } | null {
  if (A.length === 0 || A[0].length === 0) return null;
  const cols = transpose(A);
  const { orthonormal } = gramSchmidt(cols);
  if (orthonormal.some((q) => norm(q) < 1e-7)) return null;
  const Q = transpose(orthonormal);
  const R = matMul(transpose(Q), A);
  // Zero out sub-diagonal noise
  for (let i = 0; i < R.length; i++) {
    for (let j = 0; j < R[i].length; j++) {
      if (i > j || Math.abs(R[i][j]) < 1e-10) R[i][j] = 0;
    }
  }
  return { Q, R };
}

/**
 * Least squares solution of A x = b via the normal equations A^T A x = A^T b (Theorem 6.4.2).
 */
export function leastSquares(
  A: Matrix,
  b: Vec,
): {
  xHat: number[];
  projection: number[];
  errorVec: number[];
  errorNorm: number;
  normalA: number[][];
  normalB: number[];
  unique: boolean;
} {
  const At = transpose(A);
  const normalA = matMul(At, A);
  const normalB = matVec(At, b);
  const sol = solveLinearSystem(normalA, normalB);
  const xHat = sol.particular ?? zero(A[0]?.length ?? 0);
  const proj = matVec(A, xHat);
  const errorVec = sub(b, proj) as number[];
  return {
    xHat,
    projection: proj,
    errorVec,
    errorNorm: norm(errorVec),
    normalA,
    normalB,
    unique: sol.nullBasis.length === 0,
  };
}

/**
 * Polynomial least squares fit y ≈ c_0 + c_1 x + ... + c_d x^d (Section 6.5).
 */
export function polyLeastSquares(
  points: readonly Vec2[],
  degree: number,
): {
  coeffs: number[];
  predict: (x: number) => number;
  residuals: number[];
  sse: number;
  M: number[][];
  normalA: number[][];
  normalB: number[];
} {
  const M = points.map(([x]) => Array.from({ length: degree + 1 }, (_, p) => Math.pow(x, p)));
  const y = points.map(([, py]) => py);
  const ls = leastSquares(M, y);
  const predict = (x: number) => ls.xHat.reduce((acc, c, p) => acc + c * Math.pow(x, p), 0);
  const residuals = points.map(([x, py]) => py - predict(x));
  const sse = residuals.reduce((acc, e) => acc + e * e, 0);
  return { coeffs: ls.xHat, predict, residuals, sse, M, normalA: ls.normalA, normalB: ls.normalB };
}

export interface FourierCoeffs {
  readonly a0: number;
  readonly a: readonly number[];
  readonly b: readonly number[];
}

/**
 * Fourier coefficients on [0, 2π] via composite trapezoidal rule (Theorem 6.6.1):
 *   f(x) ≈ a0/2 + Σ_{k=1}^n (a_k cos(kx) + b_k sin(kx))
 */
export function fourierCoefficients(fn: (x: number) => number, order: number, samples = 400): FourierCoeffs {
  const h = (2 * Math.PI) / samples;
  let sumA0 = 0;
  const a = Array.from({ length: order }, () => 0);
  const b = Array.from({ length: order }, () => 0);

  for (let i = 0; i < samples; i++) {
    const x = (i + 0.5) * h;
    const fx = fn(x);
    sumA0 += fx * h;
    for (let k = 1; k <= order; k++) {
      a[k - 1] += fx * Math.cos(k * x) * h;
      b[k - 1] += fx * Math.sin(k * x) * h;
    }
  }
  const clean = (v: number) => (Math.abs(v) < 1e-6 ? 0 : v);
  return {
    a0: clean(sumA0 / Math.PI),
    a: a.map((v) => clean(v / Math.PI)),
    b: b.map((v) => clean(v / Math.PI)),
  };
}

export function evalFourier(coeffs: FourierCoeffs, x: number): number {
  let y = coeffs.a0 / 2;
  for (let k = 1; k <= coeffs.a.length; k++) {
    y += coeffs.a[k - 1] * Math.cos(k * x) + coeffs.b[k - 1] * Math.sin(k * x);
  }
  return y;
}

export function l2ErrorOnInterval(fn: (x: number) => number, approx: (x: number) => number, samples = 300): number {
  const h = (2 * Math.PI) / samples;
  let acc = 0;
  for (let i = 0; i < samples; i++) {
    const x = (i + 0.5) * h;
    const diff = fn(x) - approx(x);
    acc += diff * diff * h;
  }
  return Math.sqrt(acc);
}

/* ------------------------------------------------------------------ */
/* Chapter 5 — complex arithmetic, eigenvalues, diagonalization, Markov */
/* ------------------------------------------------------------------ */

export interface Complex {
  readonly re: number;
  readonly im: number;
}

export type CVec = readonly Complex[];

export const C = (re: number, im = 0): Complex => ({
  re: Math.abs(re) < 1e-12 ? 0 : re,
  im: Math.abs(im) < 1e-12 ? 0 : im,
});

export function cAdd(a: Complex, b: Complex): Complex {
  return C(a.re + b.re, a.im + b.im);
}

export function cSub(a: Complex, b: Complex): Complex {
  return C(a.re - b.re, a.im - b.im);
}

export function cMul(a: Complex, b: Complex): Complex {
  return C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
}

export function cDiv(a: Complex, b: Complex): Complex {
  const denom = b.re * b.re + b.im * b.im;
  if (denom < EPS) throw new Error("cDiv: division by zero");
  return C((a.re * b.re + a.im * b.im) / denom, (a.im * b.re - a.re * b.im) / denom);
}

export function cConj(a: Complex): Complex {
  return C(a.re, -a.im);
}

export function cAbs(a: Complex): number {
  return Math.hypot(a.re, a.im);
}

export function cArg(a: Complex): number {
  return Math.atan2(a.im, a.re);
}

export function cFmt(z: Complex, digits = 2): string {
  const r = Number(z.re.toFixed(digits));
  const i = Number(z.im.toFixed(digits));
  const rr = Object.is(r, -0) ? 0 : r;
  const ii = Object.is(i, -0) ? 0 : i;
  if (ii === 0) return `${rr}`;
  const imPart = Math.abs(ii) === 1 ? "i" : `${Math.abs(ii)}i`;
  if (rr === 0) return ii < 0 ? `-${imPart}` : imPart;
  return `${rr} ${ii < 0 ? "-" : "+"} ${imPart}`;
}

export function cVecAdd(u: CVec, v: CVec): Complex[] {
  if (u.length !== v.length) throw new DimensionError("cVecAdd", u.length, v.length);
  return u.map((x, i) => cAdd(x, v[i]));
}

export function cVecSub(u: CVec, v: CVec): Complex[] {
  if (u.length !== v.length) throw new DimensionError("cVecSub", u.length, v.length);
  return u.map((x, i) => cSub(x, v[i]));
}

export function cVecScale(k: Complex, v: CVec): Complex[] {
  return v.map((x) => cMul(k, x));
}

/**
 * Complex Euclidean inner product (Anton 12th ed., §5.3):
 *   u · v = u_1 * conj(v_1) + u_2 * conj(v_2) + ... + u_n * conj(v_n)
 */
export function cDot(u: CVec, v: CVec): Complex {
  if (u.length !== v.length) throw new DimensionError("cDot", u.length, v.length);
  let re = 0;
  let im = 0;
  for (let i = 0; i < u.length; i++) {
    const p = cMul(u[i], cConj(v[i]));
    re += p.re;
    im += p.im;
  }
  return C(re, im);
}

/** Complex Euclidean norm ||u|| = sqrt(u · u). */
export function cNorm(u: CVec): number {
  return Math.sqrt(u.reduce((acc, z) => acc + z.re * z.re + z.im * z.im, 0));
}

/** Identity matrix of size n. */
export function identityMatrix(n: number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));
}

/** Matrix subtraction A − B. */
export function matSub(A: Matrix, B: Matrix): number[][] {
  return A.map((r, i) => r.map((x, j) => x - B[i][j]));
}

/** Matrix scalar multiple λI − A. */
export function lambdaIMinusA(lambda: number, A: Matrix): number[][] {
  return A.map((r, i) => r.map((x, j) => (i === j ? lambda - x : -x)));
}

/**
 * Characteristic polynomial p(λ) = det(λI − A) coefficients from highest degree down:
 *   2×2: [1, -tr(A), det(A)]
 *   3×3: [1, -tr(A), c1, -det(A)]
 */
export function charPolyCoeffs(A: Matrix): number[] {
  const n = A.length;
  if (n === 2) {
    const tr = A[0][0] + A[1][1];
    const d = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    return [1, -tr, d];
  }
  if (n === 3) {
    const tr = A[0][0] + A[1][1] + A[2][2];
    const m00 = A[1][1] * A[2][2] - A[1][2] * A[2][1];
    const m11 = A[0][0] * A[2][2] - A[0][2] * A[2][0];
    const m22 = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const c1 = m00 + m11 + m22;
    const d = det(A);
    return [1, -tr, c1, -d];
  }
  throw new Error(`charPolyCoeffs: only 2×2 and 3×3 supported (got ${n}×${n})`);
}

/** Evaluate polynomial with coefficients from highest degree down at λ. */
export function evalPoly(coeffs: readonly number[], lambda: number): number {
  return coeffs.reduce((acc, c) => acc * lambda + c, 0);
}

export interface Eigen2x2Result {
  readonly isComplex: boolean;
  readonly trace: number;
  readonly determinant: number;
  readonly discriminant: number;
  readonly eigenvalues: readonly [Complex, Complex];
  readonly realPairs: readonly {
    readonly lambda: number;
    readonly algebraicMultiplicity: number;
    readonly basis: number[][];
  }[];
  readonly complexPairs: readonly {
    readonly lambda: Complex;
    readonly vector: Complex[];
  }[];
}

/** Complete 2×2 eigenvalue and eigenvector solver (real and complex conjugate pairs). */
export function eigen2x2(A: Matrix): Eigen2x2Result {
  const a = A[0][0];
  const b = A[0][1];
  const c = A[1][0];
  const d = A[1][1];
  const trace = a + d;
  const determinant = a * d - b * c;
  const discriminant = trace * trace - 4 * determinant;

  if (discriminant < -1e-9) {
    const re = trace / 2;
    const im = Math.sqrt(-discriminant) / 2;
    const l1 = C(re, im);
    const l2 = C(re, -im);
    // Solve (λI − A)v = 0: first row is (λ - a, -b), second is (-c, λ - d)
    const solveComplexVec = (lam: Complex): Complex[] => {
      const m00 = cSub(lam, C(a));
      const m01 = C(-b);
      if (cAbs(m00) > 1e-8 || cAbs(m01) > 1e-8) {
        return [cSub(C(0), m01), m00];
      }
      return [C(1), C(0)];
    };
    const v1 = solveComplexVec(l1);
    const v2 = v1.map(cConj);
    return {
      isComplex: true,
      trace,
      determinant,
      discriminant,
      eigenvalues: [l1, l2],
      realPairs: [],
      complexPairs: [
        { lambda: l1, vector: v1 },
        { lambda: l2, vector: v2 },
      ],
    };
  }

  const s = Math.sqrt(Math.max(0, discriminant));
  const r1 = (trace + s) / 2;
  const r2 = (trace - s) / 2;
  const distinct = Math.abs(r1 - r2) > 1e-7;
  const realPairs = distinct
    ? [
        { lambda: r1, algebraicMultiplicity: 1, basis: nullSpaceBasis(lambdaIMinusA(r1, A)) },
        { lambda: r2, algebraicMultiplicity: 1, basis: nullSpaceBasis(lambdaIMinusA(r2, A)) },
      ]
    : [{ lambda: r1, algebraicMultiplicity: 2, basis: nullSpaceBasis(lambdaIMinusA(r1, A)) }];

  return {
    isComplex: false,
    trace,
    determinant,
    discriminant,
    eigenvalues: [C(r1), C(r2)],
    realPairs,
    complexPairs: [],
  };
}

/** Find all roots (real and complex) of a monic cubic λ³ + bλ² + cλ + d = 0 via depressed cubic / Cardano. */
export function solveMonicCubic(b: number, c: number, d: number): Complex[] {
  const p = c - (b * b) / 3;
  const q = (2 * b * b * b) / 27 - (b * c) / 3 + d;
  const disc = (q * q) / 4 + (p * p * p) / 27;
  const shift = -b / 3;

  if (disc > 1e-9) {
    // 1 real root, 2 complex conjugate roots
    const sd = Math.sqrt(disc);
    const u = Math.cbrt(-q / 2 + sd);
    const v = Math.cbrt(-q / 2 - sd);
    const r1 = u + v + shift;
    const re = -(u + v) / 2 + shift;
    const im = (Math.sqrt(3) * (u - v)) / 2;
    return [C(r1), C(re, Math.abs(im)), C(re, -Math.abs(im))];
  }

  if (Math.abs(disc) <= 1e-9) {
    // Multiple real roots
    if (Math.abs(p) <= 1e-9 && Math.abs(q) <= 1e-9) {
      return [C(shift), C(shift), C(shift)];
    }
    const u = Math.cbrt(-q / 2);
    const r1 = 2 * u + shift;
    const r2 = -u + shift;
    return [C(r1), C(r2), C(r2)].sort((x, y) => y.re - x.re);
  }

  // 3 distinct real roots (trigonometric form)
  const r = Math.sqrt((-p * p * p) / 27);
  const phi = Math.acos(clamp(-q / (2 * r), -1, 1));
  const m = 2 * Math.cbrt(r);
  const roots = [
    m * Math.cos(phi / 3) + shift,
    m * Math.cos((phi + 2 * Math.PI) / 3) + shift,
    m * Math.cos((phi + 4 * Math.PI) / 3) + shift,
  ].sort((x, y) => y - x);
  return roots.map((x) => C(x));
}

export interface EigenGroup {
  readonly lambda: number;
  readonly algebraicMultiplicity: number;
  readonly geometricMultiplicity: number;
  readonly basis: number[][];
}

export interface Eigen3x3Result {
  readonly coeffs: number[];
  readonly roots: Complex[];
  readonly hasComplexRoots: boolean;
  readonly realGroups: EigenGroup[];
}

/** Complete 3×3 eigenvalue & eigenspace solver (supports repeated eigenvalues and defective matrices). */
export function eigen3x3(A: Matrix): Eigen3x3Result {
  const coeffs = charPolyCoeffs(A);
  const roots = solveMonicCubic(coeffs[1], coeffs[2], coeffs[3]);
  const hasComplexRoots = roots.some((r) => Math.abs(r.im) > 1e-6);

  // Cluster real roots within tolerance 1e-4 to detect algebraic multiplicity accurately
  const realVals = roots.filter((r) => Math.abs(r.im) <= 1e-6).map((r) => r.re);
  const clusters: { sum: number; count: number }[] = [];
  for (const val of realVals) {
    const found = clusters.find((cl) => Math.abs(cl.sum / cl.count - val) < 1e-3);
    if (found) {
      found.sum += val;
      found.count += 1;
    } else {
      clusters.push({ sum: val, count: 1 });
    }
  }

  const realGroups: EigenGroup[] = clusters.map((cl) => {
    const raw = cl.sum / cl.count;
    // Snap near-integers cleanly (e.g. 2.00000001 -> 2) for exact null-space basis
    const snapped = Math.abs(raw - Math.round(raw)) < 1e-5 ? Math.round(raw) : raw;
    const basis = nullSpaceBasis(lambdaIMinusA(snapped, A));
    return {
      lambda: snapped,
      algebraicMultiplicity: cl.count,
      geometricMultiplicity: basis.length,
      basis,
    };
  });

  return { coeffs, roots, hasComplexRoots, realGroups };
}

export interface DiagonalizationResult {
  readonly diagonalizable: boolean;
  readonly reason: string;
  readonly groups: EigenGroup[];
  readonly P: number[][] | null;
  readonly D: number[][] | null;
  readonly Pinv: number[][] | null;
}

/** Attempt real diagonalization A = P D P⁻¹ for a 2×2 or 3×3 matrix (Theorems 5.2.1–5.2.2). */
export function diagonalize(A: Matrix): DiagonalizationResult {
  const n = A.length;
  let groups: EigenGroup[] = [];

  if (n === 2) {
    const e = eigen2x2(A);
    if (e.isComplex) {
      return {
        diagonalizable: false,
        reason: "Complex conjugate eigenvalues — not diagonalizable over R.",
        groups: [],
        P: null,
        D: null,
        Pinv: null,
      };
    }
    groups = e.realPairs.map((p) => ({
      lambda: p.lambda,
      algebraicMultiplicity: p.algebraicMultiplicity,
      geometricMultiplicity: p.basis.length,
      basis: p.basis,
    }));
  } else if (n === 3) {
    const e = eigen3x3(A);
    if (e.hasComplexRoots) {
      return {
        diagonalizable: false,
        reason: "Has complex eigenvalues — not diagonalizable over R.",
        groups: e.realGroups,
        P: null,
        D: null,
        Pinv: null,
      };
    }
    groups = e.realGroups;
  } else {
    throw new Error(`diagonalize: only 2×2 and 3×3 supported (got ${n}×${n})`);
  }

  const cols: number[][] = [];
  const diagVals: number[] = [];
  for (const g of groups) {
    for (const v of g.basis) {
      cols.push(v);
      diagVals.push(g.lambda);
    }
  }

  if (cols.length < n) {
    return {
      diagonalizable: false,
      reason: `Defective matrix: found only ${cols.length} linearly independent eigenvector(s), need ${n} (geometric multiplicity < algebraic multiplicity).`,
      groups,
      P: null,
      D: null,
      Pinv: null,
    };
  }

  const P = transpose(cols.slice(0, n));
  const Pinv = matInv(P);
  if (!Pinv) {
    return {
      diagonalizable: false,
      reason: "Eigenvector matrix P is singular (det(P) = 0).",
      groups,
      P,
      D: null,
      Pinv: null,
    };
  }

  const D = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? diagVals[i] : 0)),
  );
  return {
    diagonalizable: true,
    reason: `Diagonalizable: ${n} linearly independent eigenvectors with det(P) = ${fmt(det(P), 2)} ≠ 0.`,
    groups,
    P,
    D,
    Pinv,
  };
}

/** Direct repeated matrix multiplication A^k (k >= 0). */
export function matPowDirect(A: Matrix, k: number): number[][] {
  const n = A.length;
  let res = identityMatrix(n);
  const M = A.map((r) => [...r]);
  for (let i = 0; i < k; i++) res = matMul(res, M);
  return res;
}

/** Fast matrix power via diagonalization: A^k = P D^k P⁻¹ (§5.2 Formula 3). */
export function matPowDiag(P: Matrix, D: Matrix, Pinv: Matrix, k: number): number[][] {
  const n = D.length;
  const Dk = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? Math.pow(D[i][i], k) : 0)),
  );
  return matMul(matMul(P, Dk), Pinv);
}

/**
 * Evaluate exact solution y(t) = P e^{Dt} P⁻¹ y(0) of y' = A y for a diagonalizable matrix A (§5.4).
 */
export function solveOdeDiagonalizable(
  A: Matrix,
  y0: Vec,
): {
  diagonalizable: boolean;
  P: number[][] | null;
  D: number[][] | null;
  c: number[] | null;
  evalAt: (t: number) => number[];
} {
  const diag = diagonalize(A);
  if (!diag.diagonalizable || !diag.P || !diag.D || !diag.Pinv) {
    return { diagonalizable: false, P: null, D: null, c: null, evalAt: () => [...y0] };
  }
  const c = matVec(diag.Pinv, y0);
  const P = diag.P;
  const D = diag.D;
  const evalAt = (t: number) => {
    const u = c.map((ci, i) => ci * Math.exp(D[i][i] * t));
    return matVec(P, u);
  };
  return { diagonalizable: true, P, D, c, evalAt };
}

/* ------------------------------------------------------------------ */
/* Section 5.5 — Markov Chains                                          */
/* ------------------------------------------------------------------ */

/** Advance state vector by one step: x(k+1) = P x(k). */
export function markovStep(P: Matrix, x: Vec): number[] {
  return matVec(P, x);
}

/** Compute trajectory [x(0), x(1), ..., x(steps)] of a Markov chain. */
export function markovTrajectory(P: Matrix, x0: Vec, steps: number): number[][] {
  const out: number[][] = [[...x0]];
  let cur = [...x0];
  for (let k = 0; k < steps; k++) {
    cur = markovStep(P, cur);
    out.push(cur);
  }
  return out;
}

/** Check whether a column-stochastic matrix P is regular (some power P^m has all strictly positive entries). */
export function isRegularStochastic(P: Matrix, maxPower = 12): boolean {
  let Pk = P.map((r) => [...r]);
  for (let m = 1; m <= maxPower; m++) {
    if (Pk.every((row) => row.every((v) => v > 1e-9))) return true;
    Pk = matMul(Pk, P);
  }
  return false;
}

/**
 * Compute unique steady-state probability vector q solving (I − P)q = 0 with Σ q_i = 1 (Theorem 5.5.1).
 * Returns null if the 1-eigenspace is not 1-dimensional or has non-positive sum.
 */
export function markovSteadyState(P: Matrix): number[] | null {
  const n = P.length;
  const IminusP = matSub(identityMatrix(n), P);
  const basis = nullSpaceBasis(IminusP);
  if (basis.length !== 1) return null;
  const raw = basis[0];
  const s = raw.reduce((acc, x) => acc + x, 0);
  if (Math.abs(s) < EPS) return null;
  const q = raw.map((x) => x / s);
  if (q.some((x) => x < -1e-7)) return null;
  return q.map((x) => (Math.abs(x) < 1e-12 ? 0 : x));
}

/* ------------------------------------------------------------------ */
/* Chapter 1 & 2 — Row Ops, Elementary Matrices, Cofactors & Cramer    */
/* ------------------------------------------------------------------ */

export type RowOp =
  | { readonly type: "swap"; readonly i: number; readonly j: number }
  | { readonly type: "scale"; readonly i: number; readonly k: number }
  | { readonly type: "add"; readonly target: number; readonly source: number; readonly k: number };

export function formatRowOp(op: RowOp): string {
  if (op.type === "swap") return `R${op.i + 1} ↔ R${op.j + 1}`;
  if (op.type === "scale") return `${fmt(op.k, 2)}·R${op.i + 1} → R${op.i + 1}`;
  const sign = op.k >= 0 ? "+" : "−";
  return `R${op.target + 1} ${sign} ${fmt(Math.abs(op.k), 2)}·R${op.source + 1} → R${op.target + 1}`;
}

export function inverseRowOp(op: RowOp): RowOp {
  if (op.type === "swap") return op;
  if (op.type === "scale") return { type: "scale", i: op.i, k: Math.abs(op.k) < EPS ? 1 : 1 / op.k };
  return { type: "add", target: op.target, source: op.source, k: -op.k };
}

export function applyRowOp(M: Matrix, op: RowOp): number[][] {
  const out = M.map((r) => [...r]);
  if (op.type === "swap") {
    [out[op.i], out[op.j]] = [out[op.j], out[op.i]];
  } else if (op.type === "scale") {
    out[op.i] = out[op.i].map((x) => {
      const v = x * op.k;
      return Math.abs(v) < 1e-11 ? 0 : v;
    });
  } else {
    out[op.target] = out[op.target].map((x, col) => {
      const v = x + op.k * out[op.source][col];
      return Math.abs(v) < 1e-11 ? 0 : v;
    });
  }
  return out;
}

/** Generate the n×n elementary matrix E corresponding to a single row operation (§1.5). */
export function elementaryMatrix(n: number, op: RowOp): number[][] {
  return applyRowOp(identityMatrix(n), op);
}

/** Factor multiplied into det(A) when applying `op`: det(E A) = mult * det(A). */
export function rowOpDetMultiplier(op: RowOp): number {
  if (op.type === "swap") return -1;
  if (op.type === "scale") return op.k;
  return 1;
}

export interface RrefCheckResult {
  readonly leadingOnes: boolean;
  readonly zeroRowsBottom: boolean;
  readonly staircase: boolean;
  readonly zerosAboveAndBelow: boolean;
  readonly isRef: boolean;
  readonly isRref: boolean;
  readonly pivotPositions: readonly [number, number][];
}

/** Check all 4 RREF rules on a matrix (or augmented matrix up to `coeffCols` columns). */
export function checkRrefRules(M: Matrix, coeffCols?: number): RrefCheckResult {
  const m = M.length;
  const n = m > 0 ? (coeffCols ?? M[0].length) : 0;
  let leadingOnes = true;
  let zeroRowsBottom = true;
  let staircase = true;
  let zerosAboveAndBelow = true;
  let seenZeroRow = false;
  let lastPivotCol = -1;
  const pivotPositions: [number, number][] = [];

  for (let i = 0; i < m; i++) {
    let leadCol = -1;
    for (let j = 0; j < n; j++) {
      if (Math.abs(M[i][j]) > 1e-7) {
        leadCol = j;
        break;
      }
    }
    if (leadCol === -1) {
      seenZeroRow = true;
      continue;
    }
    if (seenZeroRow) zeroRowsBottom = false;
    if (Math.abs(M[i][leadCol] - 1) > 1e-6) leadingOnes = false;
    if (leadCol <= lastPivotCol) staircase = false;
    lastPivotCol = leadCol;
    pivotPositions.push([i, leadCol]);

    for (let r = 0; r < m; r++) {
      if (r !== i && Math.abs(M[r][leadCol]) > 1e-7) {
        zerosAboveAndBelow = false;
      }
    }
  }

  const isRef = leadingOnes && zeroRowsBottom && staircase;
  const isRref = isRef && zerosAboveAndBelow;
  return { leadingOnes, zeroRowsBottom, staircase, zerosAboveAndBelow, isRef, isRref, pivotPositions };
}

export interface EliminationStep {
  readonly op: RowOp;
  readonly label: string;
  readonly matrix: number[][];
  readonly elementary: number[][];
  /** det(A) = runningFactor * det(currentMatrix) for square matrices. */
  readonly detFactorFromOriginal: number;
}

/**
 * Step-by-step Gauss–Jordan elimination tracker (§1.2, §1.5, §2.2).
 * `maxPivotCols` limits pivot search (e.g. n for augmented [A | b] or [A | I]).
 */
export function gaussJordanTrace(M: Matrix, maxPivotCols?: number): EliminationStep[] {
  const m = M.length;
  const n = m > 0 ? M[0].length : 0;
  const limit = maxPivotCols ?? n;
  let cur = M.map((r) => [...r]);
  const steps: EliminationStep[] = [];
  let detFactor = 1;
  let row = 0;

  const pushOp = (op: RowOp) => {
    cur = applyRowOp(cur, op);
    const mult = rowOpDetMultiplier(op);
    // Since det(cur) = mult * det(prev), det(orig) = (1 / prod(mult)) * det(cur)
    detFactor /= mult;
    steps.push({
      op,
      label: formatRowOp(op),
      matrix: cur.map((r) => [...r]),
      elementary: elementaryMatrix(m, op),
      detFactorFromOriginal: detFactor,
    });
  };

  for (let col = 0; col < limit && row < m; col++) {
    let best = row;
    for (let i = row + 1; i < m; i++) {
      if (Math.abs(cur[i][col]) > Math.abs(cur[best][col])) best = i;
    }
    if (Math.abs(cur[best][col]) <= 1e-9) continue;
    if (best !== row) {
      pushOp({ type: "swap", i: row, j: best });
    }
    const piv = cur[row][col];
    if (Math.abs(piv - 1) > 1e-9) {
      pushOp({ type: "scale", i: row, k: 1 / piv });
    }
    for (let i = 0; i < m; i++) {
      if (i === row) continue;
      const f = cur[i][col];
      if (Math.abs(f) > 1e-9) {
        pushOp({ type: "add", target: i, source: row, k: -f });
      }
    }
    row++;
  }
  return steps;
}

/** Classify a square matrix as diagonal, upper/lower triangular, symmetric, or skew-symmetric (§1.7). */
export function classifyMatrix(A: Matrix, eps = 1e-7): {
  readonly isSquare: boolean;
  readonly isDiagonal: boolean;
  readonly isUpperTriangular: boolean;
  readonly isLowerTriangular: boolean;
  readonly isTriangular: boolean;
  readonly isSymmetric: boolean;
  readonly isSkewSymmetric: boolean;
} {
  const m = A.length;
  const n = m > 0 ? A[0].length : 0;
  const isSquare = m === n && m > 0;
  if (!isSquare) {
    return {
      isSquare: false,
      isDiagonal: false,
      isUpperTriangular: false,
      isLowerTriangular: false,
      isTriangular: false,
      isSymmetric: false,
      isSkewSymmetric: false,
    };
  }
  let upper = true;
  let lower = true;
  let sym = true;
  let skew = true;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i > j && Math.abs(A[i][j]) > eps) upper = false;
      if (i < j && Math.abs(A[i][j]) > eps) lower = false;
      if (Math.abs(A[i][j] - A[j][i]) > eps) sym = false;
      if (Math.abs(A[i][j] + A[j][i]) > eps) skew = false;
    }
  }
  return {
    isSquare: true,
    isDiagonal: upper && lower,
    isUpperTriangular: upper,
    isLowerTriangular: lower,
    isTriangular: upper || lower,
    isSymmetric: sym,
    isSkewSymmetric: skew,
  };
}

/** Submatrix obtained by deleting `delRow` and `delCol` (§2.1). */
export function minorMatrix(A: Matrix, delRow: number, delCol: number): number[][] {
  return A.filter((_, i) => i !== delRow).map((r) => r.filter((__, j) => j !== delCol));
}

export function minorVal(A: Matrix, row: number, col: number): number {
  return det(minorMatrix(A, row, col));
}

export function cofactorVal(A: Matrix, row: number, col: number): number {
  const sign = (row + col) % 2 === 0 ? 1 : -1;
  const v = sign * minorVal(A, row, col);
  return Math.abs(v) < 1e-11 ? 0 : v;
}

export interface CofactorTerm {
  readonly i: number;
  readonly j: number;
  readonly entry: number;
  readonly sign: 1 | -1;
  readonly minor: number;
  readonly cofactor: number;
  readonly product: number;
  readonly submatrix: number[][];
}

/** Cofactor expansion along a chosen row or column (§2.1 Theorem 2.1.1). */
export function cofactorExpansion(
  A: Matrix,
  kind: "row" | "col",
  index: number,
): { terms: CofactorTerm[]; determinant: number } {
  const n = A.length;
  const terms: CofactorTerm[] = [];
  let total = 0;
  for (let k = 0; k < n; k++) {
    const i = kind === "row" ? index : k;
    const j = kind === "row" ? k : index;
    const entry = A[i][j];
    const sign: 1 | -1 = (i + j) % 2 === 0 ? 1 : -1;
    const submatrix = minorMatrix(A, i, j);
    const minor = det(submatrix);
    const cofactor = sign * minor;
    const product = entry * cofactor;
    total += product;
    terms.push({ i, j, entry, sign, minor, cofactor, product, submatrix });
  }
  return { terms, determinant: Math.abs(total) < 1e-10 ? 0 : total };
}

export function cofactorMatrix(A: Matrix): number[][] {
  const n = A.length;
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => cofactorVal(A, i, j)));
}

/** Classical adjoint adj(A) = C^T (§2.3). */
export function adjoint(A: Matrix): number[][] {
  return transpose(cofactorMatrix(A));
}

/** Replace column `colIndex` of A with vector b (for Cramer's Rule A_j). */
export function cramerReplaceCol(A: Matrix, colIndex: number, b: Vec): number[][] {
  return A.map((r, i) => r.map((x, j) => (j === colIndex ? b[i] : x)));
}

/** Solve A x = b via Cramer's Rule x_j = det(A_j) / det(A) (§2.3 Theorem 2.3.8). */
export function cramerSolve(
  A: Matrix,
  b: Vec,
): {
  readonly detA: number;
  readonly invertible: boolean;
  readonly matricesAj: number[][][];
  readonly detAj: number[];
  readonly solution: number[] | null;
} {
  const n = A.length;
  const detA = det(A);
  const matricesAj = Array.from({ length: n }, (_, j) => cramerReplaceCol(A, j, b));
  const detAj = matricesAj.map((Aj) => det(Aj));
  if (Math.abs(detA) <= 1e-9) {
    return { detA: 0, invertible: false, matricesAj, detAj, solution: null };
  }
  return { detA, invertible: true, matricesAj, detAj, solution: detAj.map((dj) => dj / detA) };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                               */
/* ------------------------------------------------------------------ */

export function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

export function approxEqual(a: number, b: number, eps = 1e-9): boolean {
  return Math.abs(a - b) <= eps;
}

export function vecApproxEqual(u: Vec, v: Vec, eps = 1e-9): boolean {
  return u.length === v.length && u.every((x, i) => Math.abs(x - v[i]) <= eps);
}

export const radToDeg = (r: number): number => (r * 180) / Math.PI;
export const degToRad = (d: number): number => (d * Math.PI) / 180;

/** Format a number compactly (trims trailing zeros, avoids "-0"). */
export function fmt(x: number, digits = 2): string {
  if (!Number.isFinite(x)) return "undefined";
  const r = Number(x.toFixed(digits));
  return (Object.is(r, -0) ? 0 : r).toString();
}

export function fmtVec(v: Vec, digits = 2): string {
  return `(${v.map((x) => fmt(x, digits)).join(", ")})`;
}

/**
 * Simplify √n for a non-negative integer n into k√m with m square-free.
 * Returns null if n is not (close to) an integer.
 */
export function simplifySqrt(n: number): { coef: number; radicand: number } | null {
  const r = Math.round(n);
  if (Math.abs(n - r) > 1e-9 || r < 0) return null;
  let coef = 1;
  let rad = r;
  for (let f = 2; f * f <= rad; f++) {
    while (rad % (f * f) === 0) {
      rad /= f * f;
      coef *= f;
    }
  }
  return { coef, radicand: rad };
}

/** LaTeX for √n, simplified when n is an integer; decimal otherwise. */
export function sqrtLatex(nSquared: number, digits = 3): string {
  const s = simplifySqrt(nSquared);
  if (!s) return fmt(Math.sqrt(nSquared), digits);
  if (s.radicand === 1) return `${s.coef}`;
  if (s.radicand === 0) return "0";
  return `${s.coef === 1 ? "" : s.coef}\\sqrt{${s.radicand}}`;
}

/* ------------------------------------------------------------------ */
/* Proofs, Practice & Technology Lab utilities                         */
/* ------------------------------------------------------------------ */

export function matAdd(A: Matrix, B: Matrix): number[][] {
  return A.map((r, i) => r.map((x, j) => x + B[i][j]));
}

export function matScale(k: number, A: Matrix): number[][] {
  return A.map((r) =>
    r.map((x) => {
      const v = k * x;
      return Math.abs(v) < 1e-12 ? 0 : v;
    }),
  );
}

export function trace(A: Matrix): number {
  const n = Math.min(A.length, A[0]?.length ?? 0);
  let s = 0;
  for (let i = 0; i < n; i++) s += A[i][i];
  return Math.abs(s) < 1e-12 ? 0 : s;
}

export function matApproxEqual(A: Matrix, B: Matrix, eps = 1e-6): boolean {
  if (A.length !== B.length) return false;
  for (let i = 0; i < A.length; i++) {
    if (A[i].length !== B[i].length) return false;
    for (let j = 0; j < A[i].length; j++) {
      if (Math.abs(A[i][j] - B[i][j]) > eps) return false;
    }
  }
  return true;
}

export function matMaxDiff(A: Matrix, B: Matrix): number {
  let m = 0;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[i].length; j++) {
      m = Math.max(m, Math.abs(A[i][j] - B[i][j]));
    }
  }
  return m;
}

export function matLatex(A: Matrix, digits = 2): string {
  const rows = A.map((r) => r.map((v) => fmt(v, digits)).join(" & ")).join(String.raw` \\ `);
  return String.raw`\begin{bmatrix} ${rows} \end{bmatrix}`;
}

export function vecColLatex(v: Vec, digits = 2): string {
  return String.raw`\begin{bmatrix} ${v.map((x) => fmt(x, digits)).join(String.raw` \\ `)} \end{bmatrix}`;
}

export interface BlockInverseResult {
  readonly A: number[][];
  readonly B: number[][];
  readonly C: number[][];
  readonly D: number[][];
  readonly Ainv: number[][] | null;
  readonly schur: number[][] | null;
  readonly schurInv: number[][] | null;
  readonly inverse: number[][] | null;
  readonly directInverse: number[][] | null;
  readonly maxDiff: number | null;
  readonly error: string | null;
}

/**
 * Partitioned block matrix inversion via Schur complement (Section 1.5 Technology Lab T1):
 *   M = [[A, B], [C, D]],  S = D − C A⁻¹ B
 *   M⁻¹ = [[A⁻¹ + A⁻¹ B S⁻¹ C A⁻¹, −A⁻¹ B S⁻¹], [−S⁻¹ C A⁻¹, S⁻¹]]
 */
export function blockMatrixInverse(M: Matrix): BlockInverseResult {
  const n = M.length;
  const p = Math.floor(n / 2);
  const directInverse = matInv(M);

  const sliceBlock = (r0: number, r1: number, c0: number, c1: number) =>
    M.slice(r0, r1).map((row) => row.slice(c0, c1));

  const A = sliceBlock(0, p, 0, p);
  const B = sliceBlock(0, p, p, n);
  const C = sliceBlock(p, n, 0, p);
  const D = sliceBlock(p, n, p, n);

  if (n < 2 || M.some((r) => r.length !== n)) {
    return { A, B, C, D, Ainv: null, schur: null, schurInv: null, inverse: null, directInverse, maxDiff: null, error: "Matrix must be square of size at least 2×2." };
  }

  const Ainv = matInv(A);
  if (!Ainv) {
    return {
      A,
      B,
      C,
      D,
      Ainv: null,
      schur: null,
      schurInv: null,
      inverse: null,
      directInverse,
      maxDiff: null,
      error: "Top-left block A is singular (det(A) = 0), so the Schur-complement block formula requires pivoting or a different partition.",
    };
  }

  const CAinv = matMul(C, Ainv);
  const AinvB = matMul(Ainv, B);
  const schur = matSub(D, matMul(CAinv, B));
  const schurInv = matInv(schur);
  if (!schurInv) {
    return {
      A,
      B,
      C,
      D,
      Ainv,
      schur,
      schurInv: null,
      inverse: null,
      directInverse,
      maxDiff: null,
      error: "Schur complement S = D − C A⁻¹ B is singular, so the partitioned matrix M is not invertible.",
    };
  }

  const topRight = matScale(-1, matMul(AinvB, schurInv));
  const bottomLeft = matScale(-1, matMul(schurInv, CAinv));
  const topLeft = matAdd(Ainv, matMul(AinvB, matMul(schurInv, CAinv)));
  const bottomRight = schurInv;

  const inverse: number[][] = [
    ...topLeft.map((r, i) => [...r, ...topRight[i]]),
    ...bottomLeft.map((r, i) => [...r, ...bottomRight[i]]),
  ];

  const maxDiff = directInverse ? matMaxDiff(inverse, directInverse) : null;
  return { A, B, C, D, Ainv, schur, schurInv, inverse, directInverse, maxDiff, error: null };
}

function combinations(n: number, k: number): number[][] {
  const out: number[][] = [];
  const cur: number[] = [];
  const rec = (start: number) => {
    if (cur.length === k) {
      out.push([...cur]);
      return;
    }
    for (let i = start; i <= n - (k - cur.length); i++) {
      cur.push(i);
      rec(i + 1);
      cur.pop();
    }
  };
  rec(0);
  return out;
}

export interface SubmatrixCheck {
  readonly rows: readonly number[];
  readonly cols: readonly number[];
  readonly submatrix: number[][];
  readonly determinant: number;
  readonly nonzero: boolean;
}

/** Enumerate all k×k submatrices of A and compute their determinants (Ch. 4 §4.9 T1). */
export function submatrixDeterminants(A: Matrix, k: number, eps = 1e-8): SubmatrixCheck[] {
  const m = A.length;
  const n = m > 0 ? A[0].length : 0;
  if (k <= 0 || k > Math.min(m, n)) return [];
  const rowCombos = combinations(m, k);
  const colCombos = combinations(n, k);
  const results: SubmatrixCheck[] = [];
  for (const rows of rowCombos) {
    for (const cols of colCombos) {
      const submatrix = rows.map((r) => cols.map((c) => A[r][c]));
      const determinant = det(submatrix);
      results.push({ rows, cols, submatrix, determinant, nonzero: Math.abs(determinant) > eps });
    }
  }
  return results;
}

/** Verify rank(A) via the determinant criterion: largest k with a nonzero k×k minor (Ch. 4 §4.9 T1). */
export function rankViaSubmatrices(A: Matrix, eps = 1e-8): {
  readonly rank: number;
  readonly maxSquareSize: number;
  readonly bySize: readonly { readonly k: number; readonly total: number; readonly nonzeroCount: number; readonly checks: SubmatrixCheck[] }[];
} {
  const m = A.length;
  const n = m > 0 ? A[0].length : 0;
  const maxSquareSize = Math.min(m, n);
  const bySize: { k: number; total: number; nonzeroCount: number; checks: SubmatrixCheck[] }[] = [];
  let computedRank = 0;
  for (let k = maxSquareSize; k >= 1; k--) {
    const checks = submatrixDeterminants(A, k, eps);
    const nonzeroCount = checks.filter((c) => c.nonzero).length;
    bySize.push({ k, total: checks.length, nonzeroCount, checks });
    if (computedRank === 0 && nonzeroCount > 0) computedRank = k;
  }
  return { rank: computedRank, maxSquareSize, bySize };
}

/** Infinity-norm condition number κ_∞(A) = ||A||_∞ ||A⁻¹||_∞ (Section 2.3 Lab T2). */
export function conditionNumberInf(A: Matrix): {
  readonly detA: number;
  readonly normInf: number;
  readonly invNormInf: number | null;
  readonly kappaInf: number | null;
  readonly inverse: number[][] | null;
} {
  const normInf = Math.max(0, ...A.map((r) => r.reduce((acc, x) => acc + Math.abs(x), 0)));
  const detA = det(A, 1e-15);
  const inverse = matInv(A, 1e-15);
  if (!inverse) {
    return { detA, normInf, invNormInf: null, kappaInf: null, inverse: null };
  }
  const invNormInf = Math.max(0, ...inverse.map((r) => r.reduce((acc, x) => acc + Math.abs(x), 0)));
  return { detA, normInf, invNormInf, kappaInf: normInf * invNormInf, inverse };
}

/**
 * Real canonical rotation-scaling factorization A = P C P⁻¹ for a 2×2 real matrix
 * with complex eigenvalues λ = a ± bi (Anton Theorems 5.3.7–5.3.8).
 */
export function rotationScalingFactorization2x2(A: Matrix): {
  readonly hasComplexEigenvalues: boolean;
  readonly a: number;
  readonly b: number;
  readonly scaleFactor: number;
  readonly angleRad: number;
  readonly angleDeg: number;
  readonly C: number[][] | null;
  readonly P: number[][] | null;
  readonly Pinv: number[][] | null;
  readonly rotation: number[][] | null;
} {
  const e = eigen2x2(A);
  if (!e.isComplex || e.complexPairs.length < 2) {
    return {
      hasComplexEigenvalues: false,
      a: 0,
      b: 0,
      scaleFactor: 0,
      angleRad: 0,
      angleDeg: 0,
      C: null,
      P: null,
      Pinv: null,
      rotation: null,
    };
  }
  // Pick λ = a - bi (im < 0) so P = [Re(x) Im(x)] satisfies A P = P [[a, -b],[b, a]]
  const negPair = e.complexPairs.find((p) => p.lambda.im < 0) ?? e.complexPairs[1];
  const a = negPair.lambda.re;
  const b = Math.abs(negPair.lambda.im);
  const scaleFactor = Math.hypot(a, b);
  const angleRad = Math.atan2(b, a);
  const angleDeg = radToDeg(angleRad);
  const u = negPair.vector.map((z) => z.re);
  const v = negPair.vector.map((z) => z.im);
  const P = [
    [u[0], v[0]],
    [u[1], v[1]],
  ];
  const Pinv = matInv(P);
  const Cmat = [
    [a, -b],
    [b, a],
  ];
  const cosPhi = scaleFactor > EPS ? a / scaleFactor : 1;
  const sinPhi = scaleFactor > EPS ? b / scaleFactor : 0;
  const rotation = [
    [cosPhi, -sinPhi],
    [sinPhi, cosPhi],
  ];
  return {
    hasComplexEigenvalues: true,
    a,
    b,
    scaleFactor,
    angleRad,
    angleDeg,
    C: Cmat,
    P,
    Pinv,
    rotation,
  };
}

export interface EquivalenceCheckItem {
  readonly id: string;
  readonly theorem: string;
  readonly chapter: number;
  readonly letter: string;
  readonly statement: string;
  readonly holds: boolean;
  readonly witness: string;
}

export interface EquivalenceEvaluation {
  readonly n: number;
  readonly allHold: boolean;
  readonly detA: number;
  readonly rankA: number;
  readonly nullityA: number;
  readonly detAtA: number;
  readonly rrefA: number[][];
  readonly elemStepCount: number;
  readonly items: readonly EquivalenceCheckItem[];
}

/**
 * Evaluate the full Anton 12th ed. Equivalent Statements chain
 * (Theorems 1.5.3 → 1.6.4 → 2.3.8 → 4.9.8 → 5.1.5 → 6.4.5) on any square n×n matrix A.
 */
export function evaluateEquivalenceStatements(A: Matrix): EquivalenceEvaluation {
  const n = A.length;
  const inv = matInv(A);
  const isInvertible = inv !== null;
  const { R: rrefA, pivots } = rref(A);
  const rankA = pivots.length;
  const nullBasis = nullSpaceBasis(A);
  const nullityA = nullBasis.length;
  const detA = det(A);
  const AtA = matMul(transpose(A), A);
  const detAtA = det(AtA);
  const atAInv = matInv(AtA) !== null;
  const rrefIsI = matApproxEqual(rrefA, identityMatrix(n), 1e-7);
  const elemStepCount = gaussJordanTrace(A).length;
  const zeroNotEigenvalue = Math.abs(det(lambdaIMinusA(0, A))) > 1e-9;

  const items: EquivalenceCheckItem[] = [
    {
      id: "eq-153-a",
      theorem: "Theorem 1.5.3",
      chapter: 1,
      letter: "(a)",
      statement: "$A$ is invertible ($A^{-1}$ exists).",
      holds: isInvertible,
      witness: isInvertible ? "Gauss–Jordan produced $A^{-1}$" : "No inverse exists",
    },
    {
      id: "eq-153-b",
      theorem: "Theorem 1.5.3",
      chapter: 1,
      letter: "(b)",
      statement: "$A\\mathbf{x} = \\mathbf{0}$ has only the trivial solution $\\mathbf{x} = \\mathbf{0}$.",
      holds: nullityA === 0,
      witness: nullityA === 0 ? "Only $\\mathbf{x}=\\mathbf{0}$" : `${nullityA} free parameter(s) in $\\operatorname{null}(A)$`,
    },
    {
      id: "eq-153-c",
      theorem: "Theorem 1.5.3",
      chapter: 1,
      letter: "(c)",
      statement: "The reduced row echelon form of $A$ is $I_n$.",
      holds: rrefIsI,
      witness: rrefIsI ? `$\\operatorname{RREF}(A) = I_${n}$` : `Has ${n - rankA} zero row(s)`,
    },
    {
      id: "eq-153-d",
      theorem: "Theorem 1.5.3",
      chapter: 1,
      letter: "(d)",
      statement: "$A$ is expressible as a product of elementary matrices.",
      holds: rrefIsI,
      witness: rrefIsI ? `Factorable via ${elemStepCount} elementary op(s)` : "Cannot reduce to $I_n$",
    },
    {
      id: "eq-164-ef",
      theorem: "Theorem 1.6.4",
      chapter: 1,
      letter: "(e)–(f)",
      statement: "$A\\mathbf{x} = \\mathbf{b}$ is consistent and has a unique solution for every $\\mathbf{b} \\in \\mathbb{R}^n$.",
      holds: isInvertible,
      witness: isInvertible ? "Unique $\\mathbf{x} = A^{-1}\\mathbf{b}$" : "Inconsistent for $\\mathbf{b} \\notin \\operatorname{col}(A)$",
    },
    {
      id: "eq-238-g",
      theorem: "Theorem 2.3.8",
      chapter: 2,
      letter: "(g)",
      statement: "$\\det(A) \\neq 0$.",
      holds: Math.abs(detA) > 1e-9,
      witness: `$\\det(A) = ${fmt(detA, 3)}$`,
    },
    {
      id: "eq-498-hi",
      theorem: "Theorem 4.9.8",
      chapter: 4,
      letter: "(h)–(m)",
      statement: "The column vectors (and row vectors) of $A$ are linearly independent, span $\\mathbb{R}^n$, and form a basis for $\\mathbb{R}^n$.",
      holds: rankA === n,
      witness: `${rankA} independent column(s) of ${n}`,
    },
    {
      id: "eq-498-no",
      theorem: "Theorem 4.9.8",
      chapter: 4,
      letter: "(n)–(o)",
      statement: "$\\operatorname{rank}(A) = n$ and $\\operatorname{nullity}(A) = 0$.",
      holds: rankA === n && nullityA === 0,
      witness: `$\\operatorname{rank}=${rankA},\\ \\operatorname{nullity}=${nullityA}$`,
    },
    {
      id: "eq-498-pq",
      theorem: "Theorem 4.9.8",
      chapter: 4,
      letter: "(p)–(q)",
      statement: "$\\operatorname{null}(A)^\\perp = \\mathbb{R}^n$ and $\\operatorname{row}(A)^\\perp = \\{\\mathbf{0}\\}$.",
      holds: nullityA === 0,
      witness: nullityA === 0 ? "$\\dim(\\operatorname{row}(A)^\\perp) = 0$" : `$\\dim(\\operatorname{row}(A)^\\perp) = ${nullityA}$`,
    },
    {
      id: "eq-515-r",
      theorem: "Theorem 5.1.5",
      chapter: 5,
      letter: "(r)",
      statement: "$\\lambda = 0$ is **not** an eigenvalue of $A$.",
      holds: zeroNotEigenvalue,
      witness: zeroNotEigenvalue ? "$\\det(0I - A) \\neq 0$" : "$\\lambda = 0$ is an eigenvalue ($A\\mathbf{v}=\\mathbf{0}$)",
    },
    {
      id: "eq-645-s",
      theorem: "Theorem 6.4.5",
      chapter: 6,
      letter: "(s)",
      statement: "$A^T A$ is invertible, and $A\\mathbf{x}=\\mathbf{b}$ has a unique least-squares solution for every $\\mathbf{b}$.",
      holds: atAInv,
      witness: `$\\det(A^TA) = ${fmt(detAtA, 3)}$`,
    },
  ];

  return {
    n,
    allHold: items.every((it) => it.holds),
    detA,
    rankA,
    nullityA,
    detAtA,
    rrefA,
    elemStepCount,
    items,
  };
}
