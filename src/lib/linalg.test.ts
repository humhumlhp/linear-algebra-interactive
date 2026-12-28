import { describe, expect, it } from "vitest";
import {
  C,
  add,
  adjoint,
  angleBetween,
  applyRowOp,
  areCoplanar,
  blockMatrixInverse,
  cAbs,
  cAdd,
  cDot,
  cMul,
  cNorm,
  charPolyCoeffs,
  checkRrefRules,
  classifyAngle,
  classifyMatrix,
  cofactorExpansion,
  cofactorMatrix,
  colSpaceBasis,
  conditionNumberInf,
  coordinatesInBasis,
  cramerSolve,
  cross,
  det,
  det3,
  diagonalize,
  distance,
  distanceBetweenParallelPlanes,
  dot,
  eigen2x2,
  eigen3x3,
  elementaryMatrix,
  evalFourier,
  evaluateEquivalenceStatements,
  fourierCoefficients,
  frobeniusDot,
  gaussJordanTrace,
  gramSchmidt,
  identityMatrix,
  inverseRowOp,
  isLinearlyIndependent,
  isRegularStochastic,
  lagrangeIdentity,
  leastSquares,
  leftNullSpaceBasis,
  markovSteadyState,
  markovTrajectory,
  matApproxEqual,
  matInv,
  matMul,
  matPowDiag,
  matPowDirect,
  matVec,
  norm,
  normSquared,
  nullSpaceBasis,
  nullity,
  orthogonalComponent,
  parallelepipedVolume,
  polyLeastSquares,
  projectOntoLine2D,
  projection,
  qrDecomposition,
  rank,
  rankViaSubmatrices,
  reflectAboutLine2D,
  rotationScalingFactorization2x2,
  rowSpaceBasis,
  scalarTripleProduct,
  scale,
  simplifySqrt,
  solveLinearSystem,
  solveOdeDiagonalizable,
  sqrtLatex,
  sub,
  submatrixDeterminants,
  trace,
  transitionMatrix,
  transpose,
  triangleArea,
  vecApproxEqual,
  weightedAngle,
  weightedDot,
  weightedNorm,
  wronskian,
  type Vec3,
} from "./linalg";

describe("vector arithmetic (§3.1)", () => {
  it("adds, subtracts and scales componentwise", () => {
    expect(add([1, 2], [3, -4])).toEqual([4, -2]);
    expect(sub([1, 2, 3], [3, 2, 1])).toEqual([-2, 0, 2]);
    expect(scale(-2, [1, -3, 0.5])).toEqual([-2, 6, -1]);
  });
  it("w − v = w + (−v)", () => {
    const w = [4, 1, -2];
    const v = [1, 5, 3];
    expect(sub(w, v)).toEqual(add(w, scale(-1, v)));
  });
  it("throws on dimension mismatch", () => {
    expect(() => add([1, 2], [1, 2, 3])).toThrow(/dimension/);
  });
});

describe("dot product, norm and distance (§3.2)", () => {
  it("computes norms from Example 1", () => {
    expect(normSquared([-3, 2, 1])).toBe(14);
    expect(norm([-3, 2, 1])).toBeCloseTo(Math.sqrt(14));
    expect(normSquared([2, -1, 3, -5])).toBe(39);
  });
  it("computes the distance d(u, v) = √58", () => {
    const u = [1, 3, -2, 7];
    const v = [0, 7, 2, 2];
    expect(distance(u, v) ** 2).toBeCloseTo(58);
  });
  it("Example 5: u · v = 2 with θ = 45°", () => {
    const u = [0, 0, 1];
    const v = [0, 2, 2];
    expect(dot(u, v)).toBe(2);
    expect(angleBetween(u, v)).toBeCloseTo(Math.PI / 4);
  });
  it("classifies angles by the sign of u · v", () => {
    expect(classifyAngle([1, 0], [1, 1])).toBe("acute");
    expect(classifyAngle([1, 0], [-1, 1])).toBe("obtuse");
    expect(classifyAngle([1, 0], [0, 3])).toBe("orthogonal");
    expect(classifyAngle([0, 0], [0, 3])).toBe("undefined");
  });
  it("Exercise 24: angle between cube diagonal and edge is arccos(1/√3)", () => {
    expect(angleBetween([1, 1, 1], [1, 0, 0])).toBeCloseTo(Math.acos(1 / Math.sqrt(3)));
    expect(angleBetween([1, 1, 1], [1, 1, 0])).toBeCloseTo(Math.acos(Math.sqrt(2 / 3)));
  });
  it("Cauchy–Schwarz and triangle inequality hold for random vectors", () => {
    for (let k = 0; k < 50; k++) {
      const u = Array.from({ length: 4 }, () => Math.random() * 10 - 5);
      const v = Array.from({ length: 4 }, () => Math.random() * 10 - 5);
      expect(Math.abs(dot(u, v))).toBeLessThanOrEqual(norm(u) * norm(v) + 1e-9);
      expect(norm(add(u, v))).toBeLessThanOrEqual(norm(u) + norm(v) + 1e-9);
    }
  });
});

describe("projections (§3.3)", () => {
  it("decomposes u = w1 + w2 with w2 ⟂ a", () => {
    const u = [2, -1, 3];
    const a = [4, -1, 2];
    const w1 = projection(u, a);
    const w2 = orthogonalComponent(u, a);
    expect(vecApproxEqual(w1, [60 / 21, -15 / 21, 30 / 21])).toBe(true);
    expect(dot(w2, a)).toBeCloseTo(0);
    expect(vecApproxEqual(add(w1, w2), u)).toBe(true);
  });
  it("projection is idempotent: proj_a(proj_a u) = proj_a u", () => {
    const u = [3, 1, -2];
    const a = [1, 2, 2];
    expect(vecApproxEqual(projection(projection(u, a), a), projection(u, a))).toBe(true);
  });
  it("proj_a u = proj_a v does not imply u = v", () => {
    const a = [1, 0];
    expect(projection([2, 5], a)).toEqual(projection([2, -1], a));
  });
  it("throws for a = 0", () => {
    expect(() => projection([1, 2], [0, 0])).toThrow();
  });
  it("Pythagoras: ||u + v||² = ||u||² + ||v||² when u ⟂ v", () => {
    const u = [3, 0, 4];
    const v = [0, 7, 0];
    expect(normSquared(add(u, v))).toBeCloseTo(normSquared(u) + normSquared(v));
  });
  it("P_(π/6)(1, 5) and H_(π/6)(1, 5)", () => {
    const p = projectOntoLine2D(Math.PI / 6, [1, 5]);
    const h = reflectAboutLine2D(Math.PI / 6, [1, 5]);
    expect(p[0]).toBeCloseTo(2.915, 2);
    expect(p[1]).toBeCloseTo(1.683, 2);
    expect(h[0]).toBeCloseTo(4.83, 2);
    expect(h[1]).toBeCloseTo(-1.634, 2);
  });
  it("Example 10: distance between x+2y−2z=3 and 2x+4y−4z=7 is 1/6", () => {
    const d = distanceBetweenParallelPlanes({ normal: [1, 2, -2], rhs: 3 }, { normal: [2, 4, -4], rhs: 7 });
    expect(d).toBeCloseTo(1 / 6);
  });
  it("rejects non-parallel planes", () => {
    expect(() => distanceBetweenParallelPlanes({ normal: [1, 0, 0], rhs: 1 }, { normal: [0, 1, 0], rhs: 1 })).toThrow();
  });
});

describe("cross product and triple product (§3.5)", () => {
  const u: Vec3 = [1, 2, -2];
  const v: Vec3 = [3, 0, 1];
  it("Example 1: (1,2,−2) × (3,0,1) = (2,−7,−6)", () => {
    expect(cross(u, v)).toEqual([2, -7, -6]);
  });
  it("Example 2: u × v is orthogonal to u and v", () => {
    expect(dot(u, cross(u, v))).toBe(0);
    expect(dot(v, cross(u, v))).toBe(0);
  });
  it("is anticommutative and satisfies i × j = k cyclically", () => {
    expect(cross(v, u)).toEqual(scale(-1, cross(u, v)));
    expect(cross([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
    expect(cross([0, 1, 0], [0, 0, 1])).toEqual([1, 0, 0]);
    expect(cross([0, 0, 1], [1, 0, 0])).toEqual([0, 1, 0]);
  });
  it("Lagrange's identity holds", () => {
    const { lhs, rhs } = lagrangeIdentity(u, v);
    expect(lhs).toBeCloseTo(rhs);
    expect(lhs).toBe(89);
  });
  it("Example 4: triangle area = 15/2", () => {
    expect(triangleArea([2, 2, 0], [-1, 0, 2], [0, 4, 3])).toBeCloseTo(7.5);
  });
  it("Example 5: u · (v × w) = 49", () => {
    expect(scalarTripleProduct([3, -2, -5], [1, 4, -4], [0, 3, 2])).toBe(49);
    expect(det3([[3, -2, -5], [1, 4, -4], [0, 3, 2]])).toBe(49);
    expect(parallelepipedVolume([1, 4, -4], [3, -2, -5], [0, 3, 2])).toBe(49);
  });
  it("detects coplanar vectors", () => {
    expect(areCoplanar([1, 0, 0], [0, 1, 0], [2, 3, 0])).toBe(true);
    expect(areCoplanar([1, 0, 0], [0, 1, 0], [0, 0, 1])).toBe(false);
  });
});

describe("homogeneous systems (§3.4)", () => {
  it("null-space vectors are orthogonal to every row (Theorem 3.4.3)", () => {
    const A = [
      [1, 2, -1],
      [2, 4, -2],
      [3, 6, -3],
    ];
    const basis = nullSpaceBasis(A);
    expect(basis).toHaveLength(2);
    for (const x of basis) {
      expect(matVec(A, x).every((y) => Math.abs(y) < 1e-12)).toBe(true);
      for (const row of A) expect(dot(row, x)).toBeCloseTo(0);
    }
  });
  it("difference of two solutions of Ax = b solves Ax = 0", () => {
    const A = [
      [1, 1, 1],
      [0, 1, -1],
    ];
    const x1 = [1, 1, 0];
    const x2 = [3, 0, -1];
    expect(matVec(A, x1)).toEqual(matVec(A, x2));
    expect(matVec(A, sub(x1, x2))).toEqual([0, 0]);
  });
});

describe("formatting helpers", () => {
  it("simplifies square roots", () => {
    expect(simplifySqrt(14)).toEqual({ coef: 1, radicand: 14 });
    expect(simplifySqrt(89 * 4)).toEqual({ coef: 2, radicand: 89 });
    expect(sqrtLatex(58)).toBe("\\sqrt{58}");
    expect(sqrtLatex(225)).toBe("15");
    expect(simplifySqrt(2.5)).toBeNull();
  });
});

describe("Chapter 4 — matrices, bases, change of basis & fundamental spaces", () => {
  it("computes transpose, matMul, det and matInv", () => {
    const A = [
      [1, 2],
      [3, 4],
    ];
    expect(transpose(A)).toEqual([
      [1, 3],
      [2, 4],
    ]);
    expect(det(A)).toBeCloseTo(-2);
    const inv = matInv(A);
    expect(inv).not.toBeNull();
    const prod = matMul(A, inv!);
    expect(prod[0][0]).toBeCloseTo(1);
    expect(prod[0][1]).toBeCloseTo(0);
    expect(prod[1][0]).toBeCloseTo(0);
    expect(prod[1][1]).toBeCloseTo(1);
    expect(matInv([[1, 2], [2, 4]])).toBeNull();
  });

  it("tests linear independence and solves linear systems (§4.3–§4.4)", () => {
    expect(isLinearlyIndependent([[1, 2, 1], [2, 9, 0], [3, 3, 4]])).toBe(true);
    expect(isLinearlyIndependent([[1, -2, 3], [5, 6, -1], [3, 2, 1]])).toBe(false);
    const sol = solveLinearSystem([[1, 2], [2, 4]], [3, 7]);
    expect(sol.consistent).toBe(false);
  });

  it("computes coordinates in a nonstandard basis (§4.5 Ex. 9)", () => {
    const basis = [
      [1, 2, 1],
      [2, 9, 0],
      [3, 3, 4],
    ];
    const coords = coordinatesInBasis([5, -1, 9], basis);
    expect(coords).not.toBeNull();
    expect(vecApproxEqual(coords!, [1, -1, 2])).toBe(true);
  });

  it("computes transition matrices and verifies P_{B->B'} = P_{B'->B}^{-1} (§4.7 Ex. 1–3)", () => {
    const B = [
      [1, 0],
      [0, 1],
    ];
    const Bp = [
      [1, 1],
      [2, 1],
    ];
    const pBpToB = transitionMatrix(Bp, B);
    const pBToBp = transitionMatrix(B, Bp);
    expect(pBpToB).not.toBeNull();
    expect(pBToBp).not.toBeNull();
    const id = matMul(pBpToB!.matrix, pBToBp!.matrix);
    expect(id[0][0]).toBeCloseTo(1);
    expect(id[1][1]).toBeCloseTo(1);
    expect(id[0][1]).toBeCloseTo(0);
  });

  it("verifies Rank-Nullity and Orthogonal Complements on §4.9 Ex. 1 & 5 (4×6 matrix)", () => {
    const A = [
      [-1, 2, 0, 4, 5, -3],
      [3, -7, 2, 0, 1, 4],
      [2, -5, 2, 4, 6, 1],
      [4, -9, 2, -4, -4, 7],
    ];
    expect(rank(A)).toBe(2);
    expect(nullity(A)).toBe(4);
    expect(rank(A) + nullity(A)).toBe(6);

    const rowB = rowSpaceBasis(A);
    const colB = colSpaceBasis(A);
    const nullB = nullSpaceBasis(A);
    const leftNullB = leftNullSpaceBasis(A);

    expect(rowB).toHaveLength(2);
    expect(colB.basis).toHaveLength(2);
    expect(colB.pivotCols).toEqual([0, 1]);
    expect(nullB).toHaveLength(4);
    expect(leftNullB).toHaveLength(2);

    // Theorem 4.9.7: row(A) ⟂ null(A) and col(A) ⟂ null(A^T)
    for (const r of rowB) for (const n of nullB) expect(dot(r, n)).toBeCloseTo(0);
    for (const c of colB.basis) for (const ln of leftNullB) expect(dot(c, ln)).toBeCloseTo(0);
  });

  it("evaluates Wronskian for x, sin(x) at π/2 (§4.4 Ex. 8)", () => {
    const x = Math.PI / 2;
    const W = wronskian([
      [x, Math.sin(x)],
      [1, Math.cos(x)],
    ]);
    expect(W).toBeCloseTo(-1);
  });
});

describe("Chapter 6 — inner products, Gram–Schmidt, QR, least squares & Fourier", () => {
  it("verifies weighted inner products & orthogonality dependence (§6.1 Ex. 1–3, §6.2 Ex. 2)", () => {
    expect(weightedDot([1, 1], [1, -1], [1, 1])).toBe(0);
    expect(weightedDot([1, 1], [1, -1], [3, 2])).toBe(1);
    expect(weightedNorm([3, 0], [1 / 9, 1 / 4])).toBeCloseTo(1);
    expect(weightedNorm([0, 2], [1 / 9, 1 / 4])).toBeCloseTo(1);
    expect(weightedAngle([1, 0], [0, 1], [3, 2])).toBeCloseTo(Math.PI / 2);
    expect(frobeniusDot([[1, 0], [0, 2]], [[0, 2], [3, 0]])).toBe(0);
  });

  it("performs Gram–Schmidt on §6.3 Ex. 8", () => {
    const { orthonormal } = gramSchmidt([
      [1, 1, 1],
      [0, 1, 1],
      [0, 0, 1],
    ]);
    expect(orthonormal).toHaveLength(3);
    for (let i = 0; i < 3; i++) {
      expect(norm(orthonormal[i])).toBeCloseTo(1);
      for (let j = i + 1; j < 3; j++) expect(dot(orthonormal[i], orthonormal[j])).toBeCloseTo(0);
    }
  });

  it("computes QR-decomposition for §6.3 Ex. 10", () => {
    const A = [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ];
    const qr = qrDecomposition(A);
    expect(qr).not.toBeNull();
    const { Q, R } = qr!;
    const QtQ = matMul(transpose(Q), Q);
    expect(QtQ[0][0]).toBeCloseTo(1);
    expect(QtQ[1][1]).toBeCloseTo(1);
    expect(QtQ[2][2]).toBeCloseTo(1);
    expect(QtQ[0][1]).toBeCloseTo(0);
    const prod = matMul(Q, R);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) expect(prod[i][j]).toBeCloseTo(A[i][j]);
  });

  it("solves unique least squares and verifies error ⟂ col(A) (§6.4 Ex. 1)", () => {
    const A = [
      [1, -1],
      [3, 2],
      [-2, 4],
    ];
    const b = [4, 1, 3];
    const ls = leastSquares(A, b);
    expect(ls.unique).toBe(true);
    // Error vector must be orthogonal to every column of A
    for (const col of transpose(A)) expect(dot(col, ls.errorVec)).toBeCloseTo(0);
  });

  it("computes least squares line fit (§6.5 Ex. 1)", () => {
    const fit = polyLeastSquares(
      [
        [0, 1],
        [1, 3],
        [2, 4],
        [3, 4],
      ],
      1,
    );
    expect(fit.coeffs[0]).toBeCloseTo(1.5);
    expect(fit.coeffs[1]).toBeCloseTo(1.0);
  });

  it("computes Fourier coefficients for f(x) = x on [0, 2π] (§6.6 Ex. 1)", () => {
    const fc = fourierCoefficients((x) => x, 3, 600);
    expect(fc.a0).toBeCloseTo(2 * Math.PI, 2);
    expect(fc.a[0]).toBeCloseTo(0, 2);
    expect(fc.b[0]).toBeCloseTo(-2, 2);
    expect(fc.b[1]).toBeCloseTo(-1, 2);
    expect(evalFourier(fc, Math.PI)).toBeCloseTo(Math.PI, 1);
  });
});

describe("Chapter 5 — eigenvalues, diagonalization, complex spaces, ODEs & Markov chains", () => {
  it("finds 2×2 eigenvalues & eigenvectors for §5.1 Ex. 2", () => {
    const A = [
      [3, 0],
      [8, -1],
    ];
    expect(charPolyCoeffs(A)).toEqual([1, -2, -3]);
    const e = eigen2x2(A);
    expect(e.isComplex).toBe(false);
    expect(e.eigenvalues[0].re).toBeCloseTo(3);
    expect(e.eigenvalues[1].re).toBeCloseTo(-1);
    expect(e.realPairs).toHaveLength(2);
  });

  it("diagonalizes §5.2 Ex. 1, computes fast powers (Ex. 6), and detects defective Ex. 2", () => {
    const A = [
      [0, 0, -2],
      [1, 2, 1],
      [1, 0, 3],
    ];
    const e3 = eigen3x3(A);
    expect(e3.hasComplexRoots).toBe(false);
    const diag = diagonalize(A);
    expect(diag.diagonalizable).toBe(true);
    expect(diag.P).not.toBeNull();
    expect(diag.D).not.toBeNull();
    expect(diag.Pinv).not.toBeNull();

    // Verify AP = PD
    const AP = matMul(A, diag.P!);
    const PD = matMul(diag.P!, diag.D!);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) expect(AP[i][j]).toBeCloseTo(PD[i][j]);

    // Verify A^13 direct vs PD^13P^-1
    const direct = matPowDirect(A, 13);
    const fast = matPowDiag(diag.P!, diag.D!, diag.Pinv!, 13);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) expect(fast[i][j]).toBeCloseTo(direct[i][j], 4);

    // Defective matrix (§5.2 Ex. 2)
    const defective = [
      [1, 0, 0],
      [1, 2, 0],
      [-3, 5, 2],
    ];
    expect(diagonalize(defective).diagonalizable).toBe(false);
  });

  it("computes complex inner product (§5.3 Ex. 2) and complex conjugate eigenvalues (Ex. 3)", () => {
    const u = [C(1, 1), C(0, 1), C(3, -1)];
    const v = [C(1, 1), C(2, 0), C(0, 4)];
    const uv = cDot(u, v);
    expect(uv.re).toBeCloseTo(-2);
    expect(uv.im).toBeCloseTo(-10);
    expect(cNorm(u)).toBeCloseTo(Math.sqrt(13));
    expect(cNorm(v)).toBeCloseTo(Math.sqrt(22));
    expect(cAbs(cAdd(C(3, 0), cMul(C(0, 4), C(1, 0))))).toBeCloseTo(5);

    const A = [
      [-2, -1],
      [5, 2],
    ];
    const e = eigen2x2(A);
    expect(e.isComplex).toBe(true);
    expect(e.eigenvalues[0].re).toBeCloseTo(0);
    expect(e.eigenvalues[0].im).toBeCloseTo(1);
    expect(e.eigenvalues[1].im).toBeCloseTo(-1);
  });

  it("solves coupled ODE y' = Ay via diagonalization (§5.4 Ex. 2)", () => {
    const A = [
      [1, 1],
      [4, -2],
    ];
    const ode = solveOdeDiagonalizable(A, [1, 6]);
    expect(ode.diagonalizable).toBe(true);
    // y(0) = (1, 6)
    const y0 = ode.evalAt(0);
    expect(y0[0]).toBeCloseTo(1);
    expect(y0[1]).toBeCloseTo(6);
    // Exact solution: y1(t) = 2e^(2t) - e^(-3t), y2(t) = 2e^(2t) + 4e^(-3t)
    const y1 = ode.evalAt(1);
    expect(y1[0]).toBeCloseTo(2 * Math.exp(2) - Math.exp(-3));
    expect(y1[1]).toBeCloseTo(2 * Math.exp(2) + 4 * Math.exp(-3));
  });

  it("computes Markov steady states and detects non-regular periodic chains (§5.5 Ex. 6–9)", () => {
    const P2 = [
      [0.8, 0.1],
      [0.2, 0.9],
    ];
    expect(isRegularStochastic(P2)).toBe(true);
    const q2 = markovSteadyState(P2);
    expect(q2).not.toBeNull();
    expect(q2![0]).toBeCloseTo(1 / 3);
    expect(q2![1]).toBeCloseTo(2 / 3);

    const traj = markovTrajectory(P2, [1, 0], 30);
    expect(traj[30][0]).toBeCloseTo(1 / 3, 3);
    expect(traj[30][1]).toBeCloseTo(2 / 3, 3);

    const P3 = [
      [0.5, 0.4, 0.6],
      [0.2, 0.2, 0.3],
      [0.3, 0.4, 0.1],
    ];
    expect(isRegularStochastic(P3)).toBe(true);
    const q3 = markovSteadyState(P3);
    expect(q3).not.toBeNull();
    expect(q3![0] + q3![1] + q3![2]).toBeCloseTo(1);
    expect(vecApproxEqual(matVec(P3, q3!), q3!)).toBe(true);

    const periodic = [
      [0, 1],
      [1, 0],
    ];
    expect(isRegularStochastic(periodic)).toBe(false);
  });
});

describe("Chapter 1 & 2 — row ops, elementary matrices, classifiers, cofactors, adjoint & Cramer", () => {
  it("applies elementary row operations and verifies EA = op(A) and E^{-1}E = I (§1.5)", () => {
    const A = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 10],
    ];
    const op = { type: "add", target: 1, source: 0, k: -4 } as const;
    const E = elementaryMatrix(3, op);
    const Einv = elementaryMatrix(3, inverseRowOp(op));
    expect(matMul(E, A)).toEqual(applyRowOp(A, op));
    expect(matMul(Einv, E)).toEqual([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);
  });

  it("checks RREF rules and records Gauss–Jordan trace (§1.2)", () => {
    const M = [
      [1, 0, 0, 3],
      [0, 1, 0, -1],
      [0, 0, 1, 5],
    ];
    const chk = checkRrefRules(M, 3);
    expect(chk.isRref).toBe(true);
    expect(chk.pivotPositions).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
    ]);
    const trace = gaussJordanTrace(
      [
        [0, 1, 5],
        [3, -6, 9],
        [2, 6, 1],
      ],
      3,
    );
    expect(trace.length).toBeGreaterThan(0);
    // Final detFactorFromOriginal * det(I) = det(A) = 165 (§2.2 Ex. 3)
    expect(trace[trace.length - 1].detFactorFromOriginal).toBeCloseTo(165);
  });

  it("classifies diagonal, triangular & symmetric matrices (§1.7)", () => {
    expect(classifyMatrix([[2, 0], [0, 5]]).isDiagonal).toBe(true);
    expect(classifyMatrix([[1, 2], [0, 3]]).isUpperTriangular).toBe(true);
    expect(classifyMatrix([[1, 4], [4, 2]]).isSymmetric).toBe(true);
    // AA^T is always symmetric
    const A = [
      [1, 2, -1],
      [0, 3, 4],
    ];
    expect(classifyMatrix(matMul(A, transpose(A))).isSymmetric).toBe(true);
  });

  it("computes cofactor expansion along any row or column (§2.1 & §2.2 Ex. 3–4)", () => {
    const A = [
      [0, 1, 5],
      [3, -6, 9],
      [2, 6, 1],
    ];
    expect(cofactorExpansion(A, "row", 0).determinant).toBeCloseTo(165);
    expect(cofactorExpansion(A, "col", 1).determinant).toBeCloseTo(165);

    const B4 = [
      [1, 0, 0, 3],
      [2, 7, 0, 6],
      [0, 6, 3, 0],
      [7, 3, 1, -5],
    ];
    expect(det(B4)).toBeCloseTo(-546);
  });

  it("computes adjoint inverse (§2.3 Ex. 6–7) and Cramer's Rule (§2.3 Ex. 8)", () => {
    const A = [
      [3, 2, -1],
      [1, 6, 3],
      [2, -4, 0],
    ];
    expect(det(A)).toBeCloseTo(64);
    const C = cofactorMatrix(A);
    expect(C[0][0]).toBeCloseTo(12);
    expect(C[0][2]).toBeCloseTo(-16);
    const adj = adjoint(A);
    const prod = matMul(A, adj);
    expect(prod[0][0]).toBeCloseTo(64);
    expect(prod[1][1]).toBeCloseTo(64);
    expect(prod[0][1]).toBeCloseTo(0);

    const cr = cramerSolve(
      [
        [1, 0, 2],
        [-3, 4, 6],
        [-1, -2, 3],
      ],
      [6, 30, 8],
    );
    expect(cr.detA).toBeCloseTo(44);
    expect(cr.solution![0]).toBeCloseTo(-10 / 11);
    expect(cr.solution![1]).toBeCloseTo(18 / 11);
    expect(cr.solution![2]).toBeCloseTo(38 / 11);
  });
});

describe("Proofs, Practice & Technology Labs utilities", () => {
  it("Lab T1: Schur-complement block inversion matches direct 4×4 Gauss–Jordan", () => {
    const M = [
      [2, 1, 0, 1],
      [1, 3, 1, 0],
      [0, 1, 4, 1],
      [1, 0, 1, 2],
    ];
    const res = blockMatrixInverse(M);
    expect(res.error).toBeNull();
    expect(res.inverse).not.toBeNull();
    expect(res.directInverse).not.toBeNull();
    expect(res.maxDiff!).toBeLessThan(1e-9);
    expect(matApproxEqual(matMul(M, res.inverse!), identityMatrix(4), 1e-8)).toBe(true);

    // Singular top-left block A reports cleanly
    const badA = [
      [1, 2, 0, 1],
      [2, 4, 1, 0],
      [0, 1, 2, 0],
      [1, 0, 0, 3],
    ];
    expect(blockMatrixInverse(badA).error).toMatch(/singular/i);
  });

  it("Lab T2: numerical conditioning blows up as ε → 0 and evaluates §2.3 T1 4×4 decimal det", () => {
    const eps = 1e-6;
    const A = [
      [1, 1],
      [1, 1 + eps],
    ];
    const cond = conditionNumberInf(A);
    expect(cond.detA).toBeCloseTo(eps, 12);
    expect(cond.kappaInf!).toBeGreaterThan(4e6);

    const T1 = [
      [4.2, -1.3, 1.1, 6.0],
      [0.0, 0.0, -3.2, 3.4],
      [4.5, 1.3, 0.0, 14.8],
      [4.7, 1.0, 3.4, 2.3],
    ];
    expect(Math.abs(det(T1))).toBeGreaterThan(100);
    expect(det(T1)).toBeCloseTo(cofactorExpansion(T1, "row", 1).determinant, 6);
  });

  it("Lab T3: submatrix determinant criterion verifies rank(A) = 3 on Anton §4.9 T1 4×5 matrix", () => {
    const A = [
      [3, -1, 3, 2, 5],
      [5, -3, 2, 3, 4],
      [1, -3, -5, 0, -7],
      [7, -5, 1, 4, 1],
    ];
    const subRank = rankViaSubmatrices(A);
    expect(subRank.rank).toBe(rank(A));
    expect(subRank.rank).toBe(3);
    // All 4×4 minors vanish, while at least one 3×3 minor is nonzero
    expect(submatrixDeterminants(A, 4).every((c) => !c.nonzero)).toBe(true);
    expect(submatrixDeterminants(A, 3).some((c) => c.nonzero)).toBe(true);
  });

  it("Lab T4: overdetermined 4×3 quadratic-fit normal equations produce orthogonal residual", () => {
    const A = [
      [1, 1, 1],
      [4, 2, 1],
      [9, 3, 1],
      [16, 4, 1],
    ];
    const b = [1, 10, 9, 16];
    const ls = leastSquares(A, b);
    expect(ls.unique).toBe(true);
    // Normal equations: A^T (b − A xHat) = 0
    const residualOrth = matVec(transpose(A), ls.errorVec);
    expect(vecApproxEqual(residualOrth, [0, 0, 0], 1e-8)).toBe(true);
    // Exact check: A^T A xHat = A^T b
    expect(vecApproxEqual(matVec(ls.normalA, ls.xHat), ls.normalB, 1e-8)).toBe(true);
  });

  it("Gram–Schmidt orthonormalization and Cramer's Rule behave accurately", () => {
    const gs = gramSchmidt([
      [1, 1, 0],
      [1, 0, 1],
      [0, 1, 1],
    ]);
    for (let i = 0; i < 3; i++) {
      expect(norm(gs.orthonormal[i])).toBeCloseTo(1, 8);
      for (let j = i + 1; j < 3; j++) {
        expect(dot(gs.orthonormal[i], gs.orthonormal[j])).toBeCloseTo(0, 8);
      }
    }
    const qr = qrDecomposition([
      [1, 1, 0],
      [1, 0, 1],
      [0, 1, 1],
    ]);
    expect(qr).not.toBeNull();
    expect(matApproxEqual(matMul(qr!.Q, qr!.R), [[1, 1, 0], [1, 0, 1], [0, 1, 1]], 1e-8)).toBe(true);

    const cr = cramerSolve(
      [
        [2, 1, -1],
        [-3, -1, 2],
        [-2, 1, 2],
      ],
      [8, -11, -3],
    );
    expect(cr.invertible).toBe(true);
    expect(vecApproxEqual(cr.solution!, [2, 3, -1], 1e-8)).toBe(true);
  });

  it("Global Equivalence Tracker lights up all-true for invertible and all-false for singular matrices", () => {
    const invEval = evaluateEquivalenceStatements([
      [2, 1, 0],
      [1, 3, 1],
      [0, 1, 2],
    ]);
    expect(invEval.allHold).toBe(true);
    expect(invEval.items.every((it) => it.holds)).toBe(true);

    const singEval = evaluateEquivalenceStatements([
      [1, 2, 3],
      [2, 4, 6],
      [1, 1, 1],
    ]);
    expect(singEval.allHold).toBe(false);
    expect(singEval.items.every((it) => !it.holds)).toBe(true);
  });

  it("Ch. 5 rotation-scaling factorization A = P C P⁻¹ reproduces A exactly", () => {
    const A = [
      [-2, -1],
      [5, 2],
    ];
    const fac = rotationScalingFactorization2x2(A);
    expect(fac.hasComplexEigenvalues).toBe(true);
    expect(fac.P).not.toBeNull();
    expect(fac.C).not.toBeNull();
    expect(fac.Pinv).not.toBeNull();
    expect(trace(A)).toBe(0);
    const reconstructed = matMul(matMul(fac.P!, fac.C!), fac.Pinv!);
    expect(matApproxEqual(reconstructed, A, 1e-8)).toBe(true);
  });
});
