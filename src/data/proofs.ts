import type { ChapterId } from "@/lib/courseMeta";

export interface JustificationRule {
  readonly tag: string;
  readonly title: string;
  readonly detail: string;
}

export interface ProofStep {
  readonly id: string;
  readonly statement: string;
  readonly tex?: string;
  readonly tags: readonly JustificationRule[];
}

export interface AnnotatedProof {
  readonly id: string;
  readonly chapter: ChapterId;
  readonly theoremRef: string;
  readonly title: string;
  readonly hypothesis: string;
  readonly conclusion: string;
  readonly steps: readonly ProofStep[];
}

export interface ParsonsStep {
  readonly id: string;
  readonly text: string;
  readonly tex?: string;
  readonly justification: string;
  readonly isDistractor?: boolean;
  readonly distractorReason?: string;
}

export interface ParsonsProofExercise {
  readonly id: string;
  readonly chapter: ChapterId;
  readonly ref: string;
  readonly title: string;
  readonly goal: string;
  /** Correct ordered sequence of step IDs (excluding distractors). */
  readonly solutionOrder: readonly string[];
  /** All steps in scrambled initial display order (includes 1–2 distractors). */
  readonly steps: readonly ParsonsStep[];
}

/* ========================================================================== */
/* 1. ANNOTATED THEOREM PROOFS (Step-by-Step Reveal with Clickable Rules)     */
/* ========================================================================== */

export const ANNOTATED_PROOFS: readonly AnnotatedProof[] = [
  /* ---------- CHAPTER 1 ---------- */
  {
    id: "ap-143",
    chapter: "1",
    theoremRef: "Theorem 1.4.3",
    title: "RREF of a Square Matrix Is $I_n$ or Has a Zero Row",
    hypothesis: "Let $R$ be the reduced row echelon form (RREF) of an $n \\times n$ matrix $A$.",
    conclusion: "Either $R$ has a row of zeros, or $R = I_n$.",
    steps: [
      {
        id: "s1",
        statement: "Suppose $R$ has **no** row of zeros. Because $R$ is in RREF, every one of its $n$ rows must contain a leading $1$.",
        tags: [
          {
            tag: "[RREF Property 1]",
            title: "Leading 1 in Every Nonzero Row",
            detail: "In reduced row echelon form, the first nonzero entry in any nonzero row is a leading $1$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "Each leading $1$ occurs strictly to the right of the leading $1$ in the row above it, so the $n$ leading $1$'s must lie in $n$ distinct columns among the $n$ columns of $R$.",
        tex: String.raw`1 \le c_1 < c_2 < \cdots < c_n \le n \implies c_k = k \text{ for all } k = 1,\dots,n`,
        tags: [
          {
            tag: "[RREF Property 3]",
            title: "Staircase Condition",
            detail: "In any two successive nonzero rows, the leading $1$ in the lower row occurs farther to the right than the leading $1$ in the higher row.",
          },
        ],
      },
      {
        id: "s3",
        statement: "Therefore every main diagonal entry $r_{kk} = 1$, and because each column contains a leading $1$, every other entry above and below it in that column must be $0$.",
        tex: String.raw`R = \begin{bmatrix} 1 & 0 & \cdots & 0 \\ 0 & 1 & \cdots & 0 \\ \vdots & \vdots & \ddots & \vdots \\ 0 & 0 & \cdots & 1 \end{bmatrix} = I_n`,
        tags: [
          {
            tag: "[RREF Property 4]",
            title: "Zeros Above and Below Leading 1's",
            detail: "Each column that contains a leading $1$ has zeros everywhere else in that column.",
          },
        ],
      },
      {
        id: "s4",
        statement: "Hence either $R$ has a zero row, or $R = I_n$. $\\square$",
        tags: [
          {
            tag: "[Case Split]",
            title: "Exhaustive Dichotomy",
            detail: "Either a row of zeros exists or none exists; assuming none exists forced $R = I_n$.",
          },
        ],
      },
    ],
  },
  {
    id: "ap-165",
    chapter: "1",
    theoremRef: "Theorem 1.6.5",
    title: "If $AB$ Is Invertible (Same Square Size), Then $A$ and $B$ Are Invertible",
    hypothesis: "Let $A$ and $B$ be square $n \\times n$ matrices such that $AB$ is invertible.",
    conclusion: "Both $A$ and $B$ are invertible.",
    steps: [
      {
        id: "s1",
        statement: "We first prove $B$ is invertible by showing that the homogeneous system $B\\mathbf{x} = \\mathbf{0}$ has only the trivial solution.",
        tags: [
          {
            tag: "[Theorem 1.5.3]",
            title: "Equivalent Statements (Invertibility)",
            detail: "A square matrix $B$ is invertible if and only if $B\\mathbf{x} = \\mathbf{0}$ has only the trivial solution $\\mathbf{x} = \\mathbf{0}$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "Suppose $B\\mathbf{x} = \\mathbf{0}$. Multiply both sides on the left by $A$ to obtain $(AB)\\mathbf{x} = \\mathbf{0}$.",
        tex: String.raw`B\mathbf{x} = \mathbf{0} \implies A(B\mathbf{x}) = A\mathbf{0} \implies (AB)\mathbf{x} = \mathbf{0}`,
        tags: [
          {
            tag: "[Associativity]",
            title: "Associative Law of Matrix Multiplication",
            detail: "By Theorem 1.4.1(b), $A(B\\mathbf{x}) = (AB)\\mathbf{x}$ whenever dimensions match.",
          },
        ],
      },
      {
        id: "s3",
        statement: "Because $AB$ is invertible, multiplying $(AB)\\mathbf{x} = \\mathbf{0}$ on the left by $(AB)^{-1}$ forces $\\mathbf{x} = \\mathbf{0}$. Thus $B$ is invertible.",
        tex: String.raw`\mathbf{x} = (AB)^{-1}(AB)\mathbf{x} = (AB)^{-1}\mathbf{0} = \mathbf{0}`,
        tags: [
          {
            tag: "[Theorem 1.5.3]",
            title: "Trivial Solution Implies Invertible",
            detail: "Since $B\\mathbf{x}=\\mathbf{0}$ has only the trivial solution, $B$ is invertible and $B^{-1}$ exists.",
          },
        ],
      },
      {
        id: "s4",
        statement: "Finally, write $A = (AB)B^{-1}$. Because both $AB$ and $B^{-1}$ are invertible, their product $A$ is also invertible. $\\square$",
        tex: String.raw`A = (AB)B^{-1} \implies A^{-1} = B(AB)^{-1}`,
        tags: [
          {
            tag: "[Theorem 1.4.6]",
            title: "Product of Invertible Matrices",
            detail: "If $X$ and $Y$ are invertible $n \\times n$ matrices, then $XY$ is invertible with $(XY)^{-1} = Y^{-1}X^{-1}$.",
          },
        ],
      },
    ],
  },
  {
    id: "ap-191",
    chapter: "1",
    theoremRef: "Theorem 1.9.1",
    title: "Composition of Matrix Transformations: $T_B \\circ T_A = T_{BA}$",
    hypothesis: "Let $T_A : \\mathbb{R}^n \\to \\mathbb{R}^k$ and $T_B : \\mathbb{R}^k \\to \\mathbb{R}^m$ be matrix transformations with $A \\in M_{kn}$ and $B \\in M_{mk}$.",
    conclusion: "The composition $T_B \\circ T_A : \\mathbb{R}^n \\to \\mathbb{R}^m$ is a matrix transformation with standard matrix $BA$.",
    steps: [
      {
        id: "s1",
        statement: "Take any vector $\\mathbf{x} \\in \\mathbb{R}^n$ and apply the definition of function composition.",
        tex: String.raw`(T_B \circ T_A)(\mathbf{x}) = T_B\!\big(T_A(\mathbf{x})\big)`,
        tags: [
          {
            tag: "[Def. Composition]",
            title: "Composition of Transformations",
            detail: "$(T_B \\circ T_A)(\\mathbf{x})$ applies $T_A$ first, then applies $T_B$ to the resulting vector in $\\mathbb{R}^k$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "Substitute the matrix formulas $T_A(\\mathbf{x}) = A\\mathbf{x}$ and $T_B(\\mathbf{y}) = B\\mathbf{y}$.",
        tex: String.raw`T_B(A\mathbf{x}) = B(A\mathbf{x})`,
        tags: [
          {
            tag: "[Def. Matrix Transform]",
            title: "Definition of $T_A$ and $T_B$",
            detail: "Each matrix transformation acts by left multiplication on column vectors.",
          },
        ],
      },
      {
        id: "s3",
        statement: "Regroup the product using associativity of matrix multiplication and recognize the resulting matrix transformation.",
        tex: String.raw`B(A\mathbf{x}) = (BA)\mathbf{x} = T_{BA}(\mathbf{x}) \quad \forall\,\mathbf{x} \in \mathbb{R}^n`,
        tags: [
          {
            tag: "[Theorem 1.4.1(b)]",
            title: "Associativity of Matrix Multiplication",
            detail: "$B(A\\mathbf{x}) = (BA)\\mathbf{x}$, where $BA$ is $m \\times n$. Hence $T_B \\circ T_A = T_{BA}$. $\\square$",
          },
        ],
      },
    ],
  },

  /* ---------- CHAPTER 2 ---------- */
  {
    id: "ap-233",
    chapter: "2",
    theoremRef: "Theorem 2.3.3",
    title: "Determinant Test for Invertibility: $A$ Invertible $\\iff \\det(A) \\neq 0$",
    hypothesis: "Let $A$ be an $n \\times n$ square matrix and let $R$ be its reduced row echelon form.",
    conclusion: "$A$ is invertible if and only if $\\det(A) \\neq 0$.",
    steps: [
      {
        id: "s1",
        statement: "Reduce $A$ to its RREF $R$ via elementary matrices $E_1, \\dots, E_r$, so $R = E_r \\cdots E_2 E_1 A$.",
        tex: String.raw`\det(R) = \det(E_r)\cdots\det(E_2)\det(E_1)\det(A)`,
        tags: [
          {
            tag: "[Lemma 2.3.2]",
            title: "Determinant of Elementary Product",
            detail: "For any elementary matrix $E$ and square $B$, $\\det(EB) = \\det(E)\\det(B)$, and $\\det(E) \\neq 0$ (Thm 2.2.4).",
          },
        ],
      },
      {
        id: "s2",
        statement: "Because every $\\det(E_i) \\neq 0$, $\\det(A)$ and $\\det(R)$ are either both zero or both nonzero.",
        tags: [
          {
            tag: "[Theorem 2.2.4]",
            title: "Nonzero Elementary Determinants",
            detail: "Elementary matrices have determinants $-1$, $k \\neq 0$, or $1$ — never zero.",
          },
        ],
      },
      {
        id: "s3",
        statement: "($\\Rightarrow$) If $A$ is invertible, then $R = I_n$, so $\\det(R) = 1 \\neq 0$, forcing $\\det(A) \\neq 0$.",
        tags: [
          {
            tag: "[Theorem 1.6.4]",
            title: "Invertible Implies RREF Is $I_n$",
            detail: "An $n \\times n$ matrix $A$ is invertible if and only if its reduced row echelon form is $I_n$.",
          },
        ],
      },
      {
        id: "s4",
        statement: "($\\Leftarrow$) Conversely, if $\\det(A) \\neq 0$, then $\\det(R) \\neq 0$, so $R$ cannot have a zero row. By Theorem 1.4.3, $R = I_n$, so $A$ is invertible. $\\square$",
        tags: [
          {
            tag: "[Theorem 1.4.3]",
            title: "Zero Row or Identity",
            detail: "An $n \\times n$ RREF matrix with no zero row must be $I_n$, hence $A$ is invertible by Theorem 1.6.4.",
          },
        ],
      },
    ],
  },

  /* ---------- CHAPTER 3 ---------- */
  {
    id: "ap-322",
    chapter: "3",
    theoremRef: "Theorem 3.2.2(c)–(d)",
    title: "Dot Product Homogeneity & Positivity in $\\mathbb{R}^n$",
    hypothesis: "Let $\\mathbf{u} = (u_1, \\dots, u_n)$ and $\\mathbf{v} = (v_1, \\dots, v_n)$ be vectors in $\\mathbb{R}^n$, and let $k \\in \\mathbb{R}$.",
    conclusion: "(c) $k(\\mathbf{u}\\cdot\\mathbf{v}) = (k\\mathbf{u})\\cdot\\mathbf{v}$, and (d) $\\mathbf{v}\\cdot\\mathbf{v} \\ge 0$ with $\\mathbf{v}\\cdot\\mathbf{v} = 0 \\iff \\mathbf{v} = \\mathbf{0}$.",
    steps: [
      {
        id: "s1",
        statement: "For part (c), expand $k(\\mathbf{u}\\cdot\\mathbf{v})$ using the componentwise definition of the Euclidean dot product.",
        tex: String.raw`k(\mathbf{u}\cdot\mathbf{v}) = k(u_1v_1 + u_2v_2 + \cdots + u_nv_n)`,
        tags: [
          {
            tag: "[Def. Dot Product]",
            title: "Euclidean Inner Product in $\\mathbb{R}^n$",
            detail: "$\\mathbf{u}\\cdot\\mathbf{v} = u_1v_1 + u_2v_2 + \\cdots + u_nv_n$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "Distribute the real scalar $k$ across the sum and group $(ku_i)$ with $v_i$.",
        tex: String.raw`= (ku_1)v_1 + (ku_2)v_2 + \cdots + (ku_n)v_n = (k\mathbf{u})\cdot\mathbf{v}`,
        tags: [
          {
            tag: "[Real Arithmetic]",
            title: "Distributive & Associative Laws in $\\mathbb{R}$",
            detail: "Scalar multiplication scales each component: $k\\mathbf{u} = (ku_1, \\dots, ku_n)$.",
          },
        ],
      },
      {
        id: "s3",
        statement: "For part (d), compute $\\mathbf{v}\\cdot\\mathbf{v}$ as a sum of squares of real numbers.",
        tex: String.raw`\mathbf{v}\cdot\mathbf{v} = v_1^2 + v_2^2 + \cdots + v_n^2 \ge 0`,
        tags: [
          {
            tag: "[Nonnegativity of Squares]",
            title: "Real Squares Are Nonnegative",
            detail: "Every real number satisfies $v_i^2 \\ge 0$, so their sum is nonnegative.",
          },
        ],
      },
      {
        id: "s4",
        statement: "A sum of nonnegative real numbers equals $0$ if and only if every term is $0$: $v_1^2 = \\cdots = v_n^2 = 0 \\iff v_1 = \\cdots = v_n = 0 \\iff \\mathbf{v} = \\mathbf{0}$. $\\square$",
        tags: [
          {
            tag: "[Zero-Sum Criterion]",
            title: "Strict Positivity of Sums of Squares",
            detail: "If any $v_i \\neq 0$, then $v_i^2 > 0$, making the entire sum strictly positive.",
          },
        ],
      },
    ],
  },

  /* ---------- CHAPTER 4 ---------- */
  {
    id: "ap-411",
    chapter: "4",
    theoremRef: "Theorem 4.1.1(a) & (c)",
    title: "Proof That $0\\mathbf{u} = \\mathbf{0}$ and $(-1)\\mathbf{u} = -\\mathbf{u}$ from the 10 Axioms",
    hypothesis: "Let $V$ be any real vector space and let $\\mathbf{u} \\in V$.",
    conclusion: "(a) $0\\mathbf{u} = \\mathbf{0}$, and (c) $(-1)\\mathbf{u} = -\\mathbf{u}$.",
    steps: [
      {
        id: "s1",
        statement: "For part (a), start with $0\\mathbf{u} + 0\\mathbf{u}$ and combine the scalars using the scalar distributive axiom.",
        tex: String.raw`0\mathbf{u} + 0\mathbf{u} = (0 + 0)\mathbf{u} = 0\mathbf{u}`,
        tags: [
          {
            tag: "[Axiom 8]",
            title: "Scalar Distributivity",
            detail: "$(k + m)\\mathbf{u} = k\\mathbf{u} + m\\mathbf{u}$ for all scalars $k, m$ and $\\mathbf{u} \\in V$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "Add the additive inverse $-(0\\mathbf{u})$ to both sides of $0\\mathbf{u} + 0\\mathbf{u} = 0\\mathbf{u}$.",
        tex: String.raw`(0\mathbf{u} + 0\mathbf{u}) + (-(0\mathbf{u})) = 0\mathbf{u} + (-(0\mathbf{u}))`,
        tags: [
          {
            tag: "[Axiom 5]",
            title: "Existence of Additive Inverse",
            detail: "For every vector $\\mathbf{v} \\in V$, there exists $-\\mathbf{v} \\in V$ such that $\\mathbf{v} + (-\\mathbf{v}) = \\mathbf{0}$.",
          },
        ],
      },
      {
        id: "s3",
        statement: "Regroup the left side by associativity, collapse $\\mathbf{v}+(-\\mathbf{v})=\\mathbf{0}$, and apply the zero-vector identity to get $0\\mathbf{u} = \\mathbf{0}$.",
        tex: String.raw`0\mathbf{u} + \big(0\mathbf{u} + (-(0\mathbf{u}))\big) = \mathbf{0} \implies 0\mathbf{u} + \mathbf{0} = \mathbf{0} \implies 0\mathbf{u} = \mathbf{0}`,
        tags: [
          {
            tag: "[Axiom 3]",
            title: "Associativity of Addition",
            detail: "$(\\mathbf{u} + \\mathbf{v}) + \\mathbf{w} = \\mathbf{u} + (\\mathbf{v} + \\mathbf{w})$.",
          },
          {
            tag: "[Axiom 4]",
            title: "Zero Vector Identity",
            detail: "$\\mathbf{v} + \\mathbf{0} = \\mathbf{v}$ for every $\\mathbf{v} \\in V$.",
          },
        ],
      },
      {
        id: "s4",
        statement: "For part (c), show $(-1)\\mathbf{u}$ satisfies the defining property of the additive inverse of $\\mathbf{u}$ by computing $\\mathbf{u} + (-1)\\mathbf{u}$.",
        tex: String.raw`\mathbf{u} + (-1)\mathbf{u} = 1\mathbf{u} + (-1)\mathbf{u} = (1 + (-1))\mathbf{u} = 0\mathbf{u} = \mathbf{0}`,
        tags: [
          {
            tag: "[Axiom 10]",
            title: "Unit Scalar Axiom",
            detail: "$1\\mathbf{u} = \\mathbf{u}$ for every $\\mathbf{u} \\in V$.",
          },
          {
            tag: "[Part (a)]",
            title: "Use $0\\mathbf{u} = \\mathbf{0}$",
            detail: "Since $\\mathbf{u} + (-1)\\mathbf{u} = \\mathbf{0}$ and additive inverses are unique, $(-1)\\mathbf{u} = -\\mathbf{u}$. $\\square$",
          },
        ],
      },
    ],
  },

  /* ---------- CHAPTER 5 ---------- */
  {
    id: "ap-521",
    chapter: "5",
    theoremRef: "Theorem 5.2.1",
    title: "Diagonalizability Criterion: $A$ Diagonalizable $\\iff n$ Independent Eigenvectors",
    hypothesis: "Let $A$ be an $n \\times n$ matrix.",
    conclusion: "$A$ is diagonalizable ($P^{-1}AP = D$) if and only if $A$ has $n$ linearly independent eigenvectors.",
    steps: [
      {
        id: "s1",
        statement: "Write any $n \\times n$ matrix $P = [\\mathbf{p}_1 \\mid \\mathbf{p}_2 \\mid \\cdots \\mid \\mathbf{p}_n]$ by columns and $D = \\operatorname{diag}(\\lambda_1, \\dots, \\lambda_n)$. Compute $AP$ and $PD$ column by column.",
        tex: String.raw`AP = \big[A\mathbf{p}_1 \mid A\mathbf{p}_2 \mid \cdots \mid A\mathbf{p}_n\big], \qquad PD = \big[\lambda_1\mathbf{p}_1 \mid \lambda_2\mathbf{p}_2 \mid \cdots \mid \lambda_n\mathbf{p}_n\big]`,
        tags: [
          {
            tag: "[Column-Matrix Rule]",
            title: "Column Interpretation of Matrix Products",
            detail: "The $j$-th column of $AP$ is $A\\mathbf{p}_j$, and multiplying $P$ on the right by diagonal $D$ scales column $j$ by $\\lambda_j$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "($\\Rightarrow$) Assume $A$ is diagonalizable, so $P^{-1}AP = D$ for some invertible $P$. Multiply on the left by $P$ to get $AP = PD$.",
        tex: String.raw`AP = PD \implies A\mathbf{p}_j = \lambda_j\mathbf{p}_j \quad (j = 1,\dots,n)`,
        tags: [
          {
            tag: "[Theorem 5.1.5]",
            title: "Invertible $P$ Has Independent Nonzero Columns",
            detail: "Since $P$ is invertible, its $n$ columns $\\mathbf{p}_1,\\dots,\\mathbf{p}_n$ are linearly independent (hence all nonzero), so they are $n$ linearly independent eigenvectors of $A$.",
          },
        ],
      },
      {
        id: "s3",
        statement: "($\\Leftarrow$) Conversely, assume $A$ has $n$ linearly independent eigenvectors $\\mathbf{p}_1, \\dots, \\mathbf{p}_n$ with eigenvalues $\\lambda_1, \\dots, \\lambda_n$. Form $P = [\\mathbf{p}_1 \\mid \\cdots \\mid \\mathbf{p}_n]$ and $D = \\operatorname{diag}(\\lambda_1, \\dots, \\lambda_n)$.",
        tex: String.raw`A\mathbf{p}_j = \lambda_j\mathbf{p}_j \implies AP = PD`,
        tags: [
          {
            tag: "[Theorem 4.9.8]",
            title: "Linearly Independent Columns $\\implies$ Invertible",
            detail: "Because the $n$ columns of $P$ are linearly independent in $\\mathbb{R}^n$, $P$ is invertible.",
          },
        ],
      },
      {
        id: "s4",
        statement: "Multiply $AP = PD$ on the left by $P^{-1}$ to obtain $P^{-1}AP = D$, proving $A$ is diagonalizable. $\\square$",
        tex: String.raw`P^{-1}AP = P^{-1}PD = D`,
        tags: [
          {
            tag: "[Def. Diagonalizable]",
            title: "Definition of Diagonalizability",
            detail: "A square matrix $A$ is diagonalizable if there exists an invertible $P$ such that $P^{-1}AP$ is diagonal.",
          },
        ],
      },
    ],
  },
  {
    id: "ap-534",
    chapter: "5",
    theoremRef: "Theorem 5.3.4",
    title: "Complex Conjugate Eigenpairs for Real Matrices",
    hypothesis: "Let $A$ be an $n \\times n$ matrix with **real** entries, and let $\\lambda \\in \\mathbb{C}$ be an eigenvalue with eigenvector $\\mathbf{x} \\in \\mathbb{C}^n$.",
    conclusion: "$\\overline{\\lambda}$ is also an eigenvalue of $A$ with corresponding eigenvector $\\overline{\\mathbf{x}}$.",
    steps: [
      {
        id: "s1",
        statement: "Begin with the eigenvalue equation $A\\mathbf{x} = \\lambda\\mathbf{x}$ where $\\mathbf{x} \\neq \\mathbf{0}$, and take the complex conjugate of both sides.",
        tex: String.raw`\overline{A\mathbf{x}} = \overline{\lambda\mathbf{x}}`,
        tags: [
          {
            tag: "[Complex Conjugation]",
            title: "Entrywise Complex Conjugate",
            detail: "For a vector or matrix, conjugation replaces every entry $a+bi$ with $a-bi$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "Distribute conjugation over matrix-vector and scalar multiplication.",
        tex: String.raw`\overline{A}\,\overline{\mathbf{x}} = \overline{\lambda}\,\overline{\mathbf{x}}`,
        tags: [
          {
            tag: "[Theorem 5.3.1]",
            title: "Multiplicativity of Conjugation",
            detail: "$\\overline{zw} = \\overline{z}\\,\\overline{w}$ and $\\overline{z+w} = \\overline{z} + \\overline{w}$ imply $\\overline{AB} = \\overline{A}\\,\\overline{B}$.",
          },
        ],
      },
      {
        id: "s3",
        statement: "Because every entry of $A$ is real, $\\overline{A} = A$. Also, since $\\mathbf{x} \\neq \\mathbf{0}$, we have $\\overline{\\mathbf{x}} \\neq \\mathbf{0}$.",
        tex: String.raw`A\overline{\mathbf{x}} = \overline{\lambda}\,\overline{\mathbf{x}} \quad (\overline{\mathbf{x}} \neq \mathbf{0})`,
        tags: [
          {
            tag: "[Real Matrix Hypothesis]",
            title: "Real Entries Equal Their Conjugates",
            detail: "A complex number $z$ satisfies $\\overline{z} = z$ iff $z \\in \\mathbb{R}$. Hence $\\overline{A} = A$, and $\\overline{\\mathbf{x}}$ is a genuine (nonzero) eigenvector for $\\overline{\\lambda}$. $\\square$",
          },
        ],
      },
    ],
  },

  /* ---------- CHAPTER 6 ---------- */
  {
    id: "ap-621",
    chapter: "6",
    theoremRef: "Theorem 6.2.1",
    title: "Cauchy–Schwarz Inequality via Quadratic Discriminant",
    hypothesis: "Let $\\mathbf{u}$ and $\\mathbf{v}$ be any vectors in a real inner product space $V$.",
    conclusion: "$|\\langle \\mathbf{u}, \\mathbf{v} \\rangle| \\le \\|\\mathbf{u}\\|\\,\\|\\mathbf{v}\\|$.",
    steps: [
      {
        id: "s1",
        statement: "If $\\mathbf{u} = \\mathbf{0}$, then both sides equal $0$ and the inequality holds trivially. Now assume $\\mathbf{u} \\neq \\mathbf{0}$ and let $t \\in \\mathbb{R}$ be arbitrary.",
        tags: [
          {
            tag: "[Theorem 6.1.2]",
            title: "Inner Product with Zero",
            detail: "$\\langle \\mathbf{0}, \\mathbf{v} \\rangle = 0$ and $\\|\\mathbf{0}\\| = 0$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "By the positivity axiom, $\\langle t\\mathbf{u} + \\mathbf{v},\\ t\\mathbf{u} + \\mathbf{v} \\rangle \\ge 0$ for every real $t$. Expand using linearity and symmetry.",
        tex: String.raw`0 \le \langle t\mathbf{u}+\mathbf{v},\ t\mathbf{u}+\mathbf{v}\rangle = \langle\mathbf{u},\mathbf{u}\rangle t^2 + 2\langle\mathbf{u},\mathbf{v}\rangle t + \langle\mathbf{v},\mathbf{v}\rangle`,
        tags: [
          {
            tag: "[IP Axioms 1–4]",
            title: "Symmetry, Linearity & Positivity",
            detail: "Set $a = \\langle\\mathbf{u},\\mathbf{u}\rangle > 0$, $b = 2\\langle\\mathbf{u},\\mathbf{v}\\rangle$, $c = \\langle\\mathbf{v},\\mathbf{v}\\rangle$.",
          },
        ],
      },
      {
        id: "s3",
        statement: "The quadratic polynomial $q(t) = at^2 + bt + c$ satisfies $q(t) \\ge 0$ for all $t \\in \\mathbb{R}$ with $a > 0$, so it has at most one real root; therefore its discriminant satisfies $b^2 - 4ac \\le 0$.",
        tex: String.raw`(2\langle\mathbf{u},\mathbf{v}\rangle)^2 - 4\langle\mathbf{u},\mathbf{u}\rangle\langle\mathbf{v},\mathbf{v}\rangle \le 0`,
        tags: [
          {
            tag: "[Quadratic Discriminant]",
            title: "Nonnegative Parabola Has $b^2 - 4ac \\le 0$",
            detail: "If $b^2 - 4ac > 0$, $q(t)$ would have two distinct real roots and become negative between them.",
          },
        ],
      },
      {
        id: "s4",
        statement: "Divide by $4$ and take nonnegative square roots of both sides to obtain Cauchy–Schwarz. $\\square$",
        tex: String.raw`\langle\mathbf{u},\mathbf{v}\rangle^2 \le \|\mathbf{u}\|^2\|\mathbf{v}\|^2 \implies |\langle\mathbf{u},\mathbf{v}\rangle| \le \|\mathbf{u}\|\,\|\mathbf{v}\|`,
        tags: [
          {
            tag: "[Def. Norm]",
            title: "Norm Induced by Inner Product",
            detail: "$\\|\\mathbf{u}\\| = \\sqrt{\\langle\\mathbf{u},\\mathbf{u}\\rangle}$, so $\\langle\\mathbf{u},\\mathbf{u}\\rangle = \\|\\mathbf{u}\\|^2$.",
          },
        ],
      },
    ],
  },
  {
    id: "ap-633",
    chapter: "6",
    theoremRef: "Theorems 6.3.2 & 6.3.3",
    title: "Orthogonal Projection onto a Subspace with an Orthonormal Basis",
    hypothesis: "Let $W$ be a finite-dimensional subspace of an inner product space $V$ with orthonormal basis $S = \\{\\mathbf{v}_1, \\dots, \\mathbf{v}_r\\}$, and let $\\mathbf{u} \\in V$.",
    conclusion: "The vector $\\mathbf{w}_1 = \\sum_{i=1}^r \\langle\\mathbf{u}, \\mathbf{v}_i\\rangle\\mathbf{v}_i$ satisfies $\\mathbf{w}_1 \\in W$ and $\\mathbf{w}_2 = \\mathbf{u} - \\mathbf{w}_1 \\in W^\\perp$, so $\\operatorname{proj}_W\\mathbf{u} = \\mathbf{w}_1$.",
    steps: [
      {
        id: "s1",
        statement: "Define $\\mathbf{w}_1 = \\sum_{i=1}^r \\langle\\mathbf{u}, \\mathbf{v}_i\\rangle\\mathbf{v}_i$. Because $\\mathbf{w}_1$ is a linear combination of basis vectors of $W$, clearly $\\mathbf{w}_1 \\in W$.",
        tex: String.raw`\mathbf{w}_1 = \langle\mathbf{u},\mathbf{v}_1\rangle\mathbf{v}_1 + \cdots + \langle\mathbf{u},\mathbf{v}_r\rangle\mathbf{v}_r \in W`,
        tags: [
          {
            tag: "[Closure of Subspace]",
            title: "Span Lies in $W$",
            detail: "Every linear combination of elements of $W$ belongs to $W$.",
          },
        ],
      },
      {
        id: "s2",
        statement: "Let $\\mathbf{w}_2 = \\mathbf{u} - \\mathbf{w}_1$. For any basis vector $\\mathbf{v}_j \\in S$, compute the inner product $\\langle \\mathbf{w}_2, \\mathbf{v}_j \\rangle$.",
        tex: String.raw`\langle \mathbf{u} - \mathbf{w}_1,\ \mathbf{v}_j \rangle = \langle \mathbf{u}, \mathbf{v}_j \rangle - \sum_{i=1}^r \langle \mathbf{u}, \mathbf{v}_i \rangle \langle \mathbf{v}_i, \mathbf{v}_j \rangle`,
        tags: [
          {
            tag: "[IP Linearity]",
            title: "Linearity in the First Argument",
            detail: "Inner products distribute over sums and pull out scalars.",
          },
        ],
      },
      {
        id: "s3",
        statement: "Because $S$ is **orthonormal**, $\\langle\\mathbf{v}_i, \\mathbf{v}_j\\rangle = 0$ for $i \\neq j$ and $\\langle\\mathbf{v}_j, \\mathbf{v}_j\\rangle = 1$, collapsing the sum to a single term.",
        tex: String.raw`\langle \mathbf{w}_2, \mathbf{v}_j \rangle = \langle \mathbf{u}, \mathbf{v}_j \rangle - \langle \mathbf{u}, \mathbf{v}_j \rangle(1) = 0 \quad (j=1,\dots,r)`,
        tags: [
          {
            tag: "[Def. Orthonormal]",
            title: "Kronecker Delta Property",
            detail: "$\\langle\\mathbf{v}_i, \\mathbf{v}_j\\rangle = \\delta_{ij}$: $1$ if $i=j$, $0$ if $i \\neq j$.",
          },
        ],
      },
      {
        id: "s4",
        statement: "Since $\\mathbf{w}_2$ is orthogonal to every basis vector of $W$, $\\mathbf{w}_2 \\in W^\\perp$. By uniqueness in the Projection Theorem (Thm 6.3.3), $\\operatorname{proj}_W\\mathbf{u} = \\mathbf{w}_1$. $\\square$",
        tags: [
          {
            tag: "[Theorem 6.3.3]",
            title: "Projection Theorem Uniqueness",
            detail: "Every $\\mathbf{u} \\in V$ decomposes uniquely as $\\mathbf{u} = \\mathbf{w}_1 + \\mathbf{w}_2$ with $\\mathbf{w}_1 \\in W$ and $\\mathbf{w}_2 \\in W^\\perp$.",
          },
        ],
      },
    ],
  },
];

/* ========================================================================== */
/* 2. "WORKING WITH PROOFS" PARSONS-PROBLEM ASSEMBLER                         */
/* ========================================================================== */

export const PARSONS_PROOFS: readonly ParsonsProofExercise[] = [
  /* ---------- CHAPTER 1 ---------- */
  {
    id: "pp-1-trace",
    chapter: "1",
    ref: "Ch. 1.3 · Working with Proofs",
    title: "Linearity of Trace: $\\operatorname{tr}(A + B) = \\operatorname{tr}(A) + \\operatorname{tr}(B)$",
    goal: "Assemble the proof that for any two $n \\times n$ matrices $A = [a_{ij}]$ and $B = [b_{ij}]$, $\\operatorname{tr}(A+B) = \\operatorname{tr}(A) + \\operatorname{tr}(B)$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p2",
        text: "Apply the definition of trace to the sum matrix $A + B$.",
        tex: String.raw`\operatorname{tr}(A + B) = \sum_{i=1}^n (A + B)_{ii} = \sum_{i=1}^n (a_{ii} + b_{ii})`,
        justification: "Definition of trace & matrix addition",
      },
      {
        id: "d1",
        text: "Assume $A$ and $B$ are both invertible so their diagonal entries are nonzero.",
        justification: "Unneeded extra hypothesis",
        isDistractor: true,
        distractorReason: "Trace additivity holds for ALL square $n \\times n$ matrices — invertibility is never needed!",
      },
      {
        id: "p4",
        text: "Recognize the two sums as $\\operatorname{tr}(A)$ and $\\operatorname{tr}(B)$ to conclude $\\operatorname{tr}(A+B) = \\operatorname{tr}(A) + \\operatorname{tr}(B)$.",
        tex: String.raw`= \operatorname{tr}(A) + \operatorname{tr}(B)`,
        justification: "Definition of trace",
      },
      {
        id: "p1",
        text: "Let $A = [a_{ij}]$ and $B = [b_{ij}]$ be $n \\times n$ matrices, so $(A + B)_{ii} = a_{ii} + b_{ii}$ for each $i = 1, \\dots, n$.",
        justification: "Setup & entrywise matrix addition",
      },
      {
        id: "p3",
        text: "Split the finite sum using associativity and commutativity of real addition.",
        tex: String.raw`\sum_{i=1}^n (a_{ii} + b_{ii}) = \sum_{i=1}^n a_{ii} + \sum_{i=1}^n b_{ii}`,
        justification: "Linearity of finite summation",
      },
    ],
  },
  {
    id: "pp-1-symskew",
    chapter: "1",
    ref: "Ch. 1.7 · Working with Proofs",
    title: "Symmetric + Skew-Symmetric Decomposition of Any Square Matrix",
    goal: "Prove that every square matrix $A$ decomposes as $A = \\frac{1}{2}(A + A^T) + \\frac{1}{2}(A - A^T)$, where the first term is symmetric and the second is skew-symmetric.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p3",
        text: "Check that $K = \\frac{1}{2}(A - A^T)$ is skew-symmetric by taking its transpose.",
        tex: String.raw`K^T = \tfrac{1}{2}(A^T - (A^T)^T) = \tfrac{1}{2}(A^T - A) = -K`,
        justification: "Theorem 1.4.8 (Transpose properties)",
      },
      {
        id: "p1",
        text: "Define $S = \\frac{1}{2}(A + A^T)$ and $K = \\frac{1}{2}(A - A^T)$, and verify algebraically that $S + K = A$.",
        tex: String.raw`S + K = \tfrac{1}{2}A + \tfrac{1}{2}A^T + \tfrac{1}{2}A - \tfrac{1}{2}A^T = A`,
        justification: "Matrix addition & scalar distributivity",
      },
      {
        id: "d1",
        text: "Take the determinant of both sides to get $\\det(A) = \\det(S) + \\det(K)$.",
        justification: "Invalid determinant rule",
        isDistractor: true,
        distractorReason: "$\\det(S + K) \\neq \\det(S) + \\det(K)$ in general, and determinants play no role in this proof!",
      },
      {
        id: "p4",
        text: "Since $A = S + K$ with $S^T = S$ and $K^T = -K$, every square matrix is a sum of a symmetric and a skew-symmetric matrix.",
        justification: "Conclusion",
      },
      {
        id: "p2",
        text: "Check that $S = \\frac{1}{2}(A + A^T)$ is symmetric by taking its transpose.",
        tex: String.raw`S^T = \tfrac{1}{2}(A^T + (A^T)^T) = \tfrac{1}{2}(A^T + A) = S`,
        justification: "Theorem 1.4.8: $(A^T)^T = A$ and $(X+Y)^T = X^T+Y^T$",
      },
    ],
  },
  {
    id: "pp-1-commute",
    chapter: "1",
    ref: "Ch. 1.9 · Working with Proofs",
    title: "Commuting Matrix Operators: $T_A \\circ T_B = T_B \\circ T_A \\iff AB = BA$",
    goal: "Prove that two matrix operators $T_A, T_B : \\mathbb{R}^n \\to \\mathbb{R}^n$ commute if and only if $AB = BA$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p2",
        text: "($\\Leftarrow$) If $AB = BA$, then $(T_A \\circ T_B)(\\mathbf{x}) = (AB)\\mathbf{x} = (BA)\\mathbf{x} = (T_B \\circ T_A)(\\mathbf{x})$ for all $\\mathbf{x} \\in \\mathbb{R}^n$.",
        justification: "Substitution of $AB = BA$",
      },
      {
        id: "p4",
        text: "Because every column $j$ of $AB$ equals column $j$ of $BA$, we conclude $AB = BA$.",
        justification: "Equality of matrices column-by-column",
      },
      {
        id: "d1",
        text: "Multiply both sides of $T_A \\circ T_B = T_B \\circ T_A$ by $A^{-1}$ and $B^{-1}$.",
        justification: "Assumes invertibility",
        isDistractor: true,
        distractorReason: "$A$ and $B$ do NOT need to be invertible for $T_A$ and $T_B$ to commute!",
      },
      {
        id: "p1",
        text: "By Theorem 1.9.1, $(T_A \\circ T_B)(\\mathbf{x}) = T_{AB}(\\mathbf{x}) = (AB)\\mathbf{x}$ and $(T_B \\circ T_A)(\\mathbf{x}) = T_{BA}(\\mathbf{x}) = (BA)\\mathbf{x}$.",
        justification: "Theorem 1.9.1 (Composition)",
      },
      {
        id: "p3",
        text: "($\\Rightarrow$) Conversely, if $T_A \\circ T_B = T_B \\circ T_A$, evaluate both sides on every standard basis vector $\\mathbf{e}_j$ ($j = 1, \\dots, n$).",
        tex: String.raw`(AB)\mathbf{e}_j = (BA)\mathbf{e}_j \implies \text{col}_j(AB) = \text{col}_j(BA)`,
        justification: "Standard basis extraction (Thm 1.8.3)",
      },
    ],
  },

  /* ---------- CHAPTER 2 ---------- */
  {
    id: "pp-2-ata-inv",
    chapter: "2",
    ref: "Ch. 2.3 · Working with Proofs",
    title: "For Square $A$: $A$ Is Invertible $\\iff A^T A$ Is Invertible",
    goal: "Use determinant properties to prove that an $n \\times n$ matrix $A$ is invertible if and only if $A^T A$ is invertible.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p3",
        text: "Observe that $(\\det(A))^2 \\neq 0$ holds if and only if $\\det(A) \\neq 0$.",
        tex: String.raw`\det(A^TA) \neq 0 \iff (\det(A))^2 \neq 0 \iff \det(A) \neq 0`,
        justification: "Zero-product property of real numbers",
      },
      {
        id: "p1",
        text: "Apply the multiplicative determinant rule to the square product $A^T A$.",
        tex: String.raw`\det(A^TA) = \det(A^T)\det(A)`,
        justification: "Theorem 2.3.4: $\\det(XY) = \\det(X)\\det(Y)$",
      },
      {
        id: "d1",
        text: "Since $(A^T A)^{-1} = A^{-1}(A^T)^{-1}$, assume $A^{-1}$ already exists in both directions.",
        justification: "Circular reasoning",
        isDistractor: true,
        distractorReason: "In the ($\\Leftarrow$) direction we cannot assume $A^{-1}$ exists — that is what we are trying to prove!",
      },
      {
        id: "p4",
        text: "By Theorem 2.3.3, $A^T A$ is invertible $\\iff \\det(A^T A) \\neq 0 \\iff \\det(A) \\neq 0 \\iff A$ is invertible.",
        justification: "Theorem 2.3.3 (Determinant Test)",
      },
      {
        id: "p2",
        text: "Use $\\det(A^T) = \\det(A)$ to simplify the product into a square.",
        tex: String.raw`\det(A^TA) = \det(A)\det(A) = (\det(A))^2`,
        justification: "Theorem 2.2.2: $\\det(A^T) = \\det(A)$",
      },
    ],
  },
  {
    id: "pp-2-det-ata-aat",
    chapter: "2",
    ref: "Ch. 2.3 · Working with Proofs",
    title: "Prove $\\det(A^T A) = \\det(A A^T)$ for Square $A$",
    goal: "Assemble the proof that for any square $n \\times n$ matrix $A$, $\\det(A^T A) = \\det(A A^T)$.",
    solutionOrder: ["p1", "p2", "p3"],
    steps: [
      {
        id: "p2",
        text: "Commute the two real scalars $\\det(A^T)$ and $\\det(A)$.",
        tex: String.raw`\det(A^T)\det(A) = \det(A)\det(A^T)`,
        justification: "Commutativity of real multiplication",
      },
      {
        id: "d1",
        text: "Conclude that $A^T A = A A^T$, so their determinants are identical.",
        justification: "False matrix identity",
        isDistractor: true,
        distractorReason: "$A^T A \\neq A A^T$ in general (non-normal matrices)! Their determinants are equal even when the matrices are NOT equal.",
      },
      {
        id: "p3",
        text: "Recombine the product of determinants back into $\\det(A A^T)$ via Theorem 2.3.4.",
        tex: String.raw`\det(A)\det(A^T) = \det(AA^T)`,
        justification: "Theorem 2.3.4 (reverse direction)",
      },
      {
        id: "p1",
        text: "Expand $\\det(A^T A)$ using the product rule for determinants of same-size square matrices.",
        tex: String.raw`\det(A^TA) = \det(A^T)\det(A)`,
        justification: "Theorem 2.3.4",
      },
    ],
  },
  {
    id: "pp-2-int-cramer",
    chapter: "2",
    ref: "Ch. 2.3 · Working with Proofs",
    title: "Integer System with $\\det(A) = 1$ Has an Integer Solution",
    goal: "Prove that if $A$ is an $n \\times n$ integer matrix with $\\det(A) = 1$ and $\\mathbf{b} \\in \\mathbb{Z}^n$, then the unique solution $\\mathbf{x}$ of $A\\mathbf{x} = \\mathbf{b}$ has all integer entries.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p3",
        text: "Every matrix $A_j$ (replacing column $j$ of $A$ with $\\mathbf{b}$) has all integer entries, so $\\det(A_j) \\in \\mathbb{Z}$.",
        justification: "Determinants use only $+, -, \\times$ on entries",
      },
      {
        id: "p1",
        text: "Since $\\det(A) = 1 \\neq 0$, $A$ is invertible and $A\\mathbf{x} = \\mathbf{b}$ has a unique solution given by Cramer's Rule.",
        tex: String.raw`x_j = \frac{\det(A_j)}{\det(A)} \quad (j = 1,\dots,n)`,
        justification: "Theorem 2.3.8 (Cramer's Rule)",
      },
      {
        id: "d1",
        text: "Row-reduce $[A \\mid \\mathbf{b}]$ without fractions, which always preserves integer entries during pivoting.",
        justification: "False claim",
        isDistractor: true,
        distractorReason: "Gaussian elimination can introduce intermediate fractions whenever a pivot is not $\\pm 1$!",
      },
      {
        id: "p4",
        text: "Hence every component $x_j = \\det(A_j) \\in \\mathbb{Z}$, so $\\mathbf{x}$ is an integer vector.",
        justification: "Conclusion",
      },
      {
        id: "p2",
        text: "Substitute $\\det(A) = 1$ into Cramer's formula to get $x_j = \\det(A_j)$.",
        tex: String.raw`x_j = \frac{\det(A_j)}{1} = \det(A_j)`,
        justification: "Hypothesis $\\det(A) = 1$",
      },
    ],
  },

  /* ---------- CHAPTER 3 ---------- */
  {
    id: "pp-3-parallelogram",
    chapter: "3",
    ref: "Ch. 3.2 · Working with Proofs",
    title: "Parallelogram Equation in $\\mathbb{R}^n$",
    goal: "Prove that for all $\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^n$, $\\|\\mathbf{u}+\\mathbf{v}\\|^2 + \\|\\mathbf{u}-\\mathbf{v}\\|^2 = 2(\\|\\mathbf{u}\\|^2 + \\|\\mathbf{v}\\|^2)$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p2",
        text: "Expand both dot products using bilinearity and symmetry ($\\mathbf{u}\\cdot\\mathbf{v} = \\mathbf{v}\\cdot\\mathbf{u}$).",
        tex: String.raw`\|\mathbf{u}+\mathbf{v}\|^2 = \|\mathbf{u}\|^2 + 2(\mathbf{u}\cdot\mathbf{v}) + \|\mathbf{v}\|^2,\quad \|\mathbf{u}-\mathbf{v}\|^2 = \|\mathbf{u}\|^2 - 2(\mathbf{u}\cdot\mathbf{v}) + \|\mathbf{v}\|^2`,
        justification: "Theorem 3.2.2 (Dot product properties)",
      },
      {
        id: "d1",
        text: "Assume $\\mathbf{u} \\perp \\mathbf{v}$ so that $\\mathbf{u}\\cdot\\mathbf{v} = 0$ in each term individually.",
        justification: "Too restrictive",
        isDistractor: true,
        distractorReason: "The Parallelogram Law holds for ALL vectors $\\mathbf{u}, \\mathbf{v}$ — the $+2(\\mathbf{u}\\cdot\\mathbf{v})$ and $-2(\\mathbf{u}\\cdot\\mathbf{v})$ terms cancel automatically without orthogonality!",
      },
      {
        id: "p4",
        text: "Factor out $2$ to obtain $2(\\|\\mathbf{u}\\|^2 + \\|\\mathbf{v}\\|^2)$.",
        tex: String.raw`= 2\|\mathbf{u}\|^2 + 2\|\mathbf{v}\|^2 = 2(\|\mathbf{u}\|^2 + \|\mathbf{v}\|^2)`,
        justification: "Algebraic factoring",
      },
      {
        id: "p1",
        text: "Rewrite both squared norms using $\\|\\mathbf{w}\\|^2 = \\mathbf{w}\\cdot\\mathbf{w}$.",
        tex: String.raw`\|\mathbf{u}+\mathbf{v}\|^2 + \|\mathbf{u}-\mathbf{v}\|^2 = (\mathbf{u}+\mathbf{v})\cdot(\mathbf{u}+\mathbf{v}) + (\mathbf{u}-\mathbf{v})\cdot(\mathbf{u}-\mathbf{v})`,
        justification: "Norm via dot product (§3.2)",
      },
      {
        id: "p3",
        text: "Add the two expansions so the cross terms $+2(\\mathbf{u}\\cdot\\mathbf{v})$ and $-2(\\mathbf{u}\\cdot\\mathbf{v})$ cancel.",
        justification: "Cancellation of opposite cross terms",
      },
    ],
  },

  /* ---------- CHAPTER 4 ---------- */
  {
    id: "pp-4-span",
    chapter: "4",
    ref: "Ch. 4.3 · Working with Proofs (Ex. 23)",
    title: "If $\\{\\mathbf{u}, \\mathbf{v}\\}$ Spans $V$, Then $\\{\\mathbf{u}, \\mathbf{u} + \\mathbf{v}\\}$ Spans $V$",
    goal: "Prove that replacing $\\mathbf{v}$ by $\\mathbf{u} + \\mathbf{v}$ preserves the spanning property of $\\{\\mathbf{u}, \\mathbf{v}\\}$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p3",
        text: "Rewrite $c_1\\mathbf{u} + c_2\\mathbf{v}$ by adding and subtracting $c_2\\mathbf{u}$ to expose $(\\mathbf{u} + \\mathbf{v})$.",
        tex: String.raw`\mathbf{w} = (c_1 - c_2)\mathbf{u} + c_2(\mathbf{u} + \mathbf{v})`,
        justification: "Vector space distributivity & associativity",
      },
      {
        id: "p1",
        text: "Let $\\mathbf{w} \\in V$ be an arbitrary vector.",
        justification: "Universal proof setup",
      },
      {
        id: "d1",
        text: "Compute $\\det\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix} = 1 \\neq 0$, assuming $V = \\mathbb{R}^2$.",
        justification: "Assumes $V = \\mathbb{R}^2$",
        isDistractor: true,
        distractorReason: "$V$ is an arbitrary general vector space (not necessarily $\\mathbb{R}^2$, and $\\{\\mathbf{u},\\mathbf{v}\\}$ might not even be independent)!",
      },
      {
        id: "p4",
        text: "Since every $\\mathbf{w} \\in V$ is a linear combination of $\\mathbf{u}$ and $\\mathbf{u}+\\mathbf{v}$, $\\{\\mathbf{u}, \\mathbf{u}+\\mathbf{v}\\}$ spans $V$.",
        justification: "Definition of spanning set",
      },
      {
        id: "p2",
        text: "Because $\\{\\mathbf{u}, \\mathbf{v}\\}$ spans $V$, there exist scalars $c_1, c_2 \\in \\mathbb{R}$ such that $\\mathbf{w} = c_1\\mathbf{u} + c_2\\mathbf{v}$.",
        justification: "Hypothesis: $\\operatorname{span}\\{\\mathbf{u},\\mathbf{v}\\} = V$",
      },
    ],
  },
  {
    id: "pp-4-rank-ka",
    chapter: "4",
    ref: "Ch. 4.9 · Working with Proofs (Ex. 39)",
    title: "Scaling a Matrix by $k \\neq 0$ Preserves Rank: $\\operatorname{rank}(kA) = \\operatorname{rank}(A)$",
    goal: "Prove that for any $m \\times n$ matrix $A$ and any nonzero scalar $k \\neq 0$, $\\operatorname{rank}(kA) = \\operatorname{rank}(A)$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p2",
        text: "Since $k \\neq 0$, multiplying each of the $m$ rows of $A$ by $k$ is a sequence of $m$ elementary row operations.",
        tex: String.raw`kA = E_m \cdots E_2 E_1 A`,
        justification: "Elementary row scaling ($k \\neq 0$)",
      },
      {
        id: "p4",
        text: "Hence $\\operatorname{rank}(kA) = \\dim(\\operatorname{row}(kA)) = \\dim(\\operatorname{row}(A)) = \\operatorname{rank}(A)$.",
        justification: "Definition of rank",
      },
      {
        id: "d1",
        text: "Use $\\det(kA) = k^n \\det(A)$ to conclude the ranks are equal.",
        justification: "Requires $A$ square",
        isDistractor: true,
        distractorReason: "$A$ can be rectangular $m \\times n$, where determinants aren't even defined!",
      },
      {
        id: "p1",
        text: "Let $A$ be any $m \\times n$ matrix and let $k \\neq 0$ be a nonzero real scalar.",
        justification: "Setup",
      },
      {
        id: "p3",
        text: "Because elementary row operations do not change the row space of a matrix, $\\operatorname{row}(kA) = \\operatorname{row}(A)$.",
        justification: "Theorem 4.8.3 (Row space invariance)",
      },
    ],
  },
  {
    id: "pp-4-orth-basis",
    chapter: "4",
    ref: "Ch. 4.9 · Working with Proofs (Ex. 43)",
    title: "Orthogonal to a Basis of $W \\implies \\mathbf{v} \\in W^\\perp$",
    goal: "Prove that if $\\mathbf{v} \\in \\mathbb{R}^n$ is orthogonal to every vector in a basis $\\{\\mathbf{w}_1, \\dots, \\mathbf{w}_r\\}$ for a subspace $W$, then $\\mathbf{v} \\in W^\\perp$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p3",
        text: "Compute $\\mathbf{v} \\cdot \\mathbf{w}$ using linearity of the dot product and substitute $\\mathbf{v} \\cdot \\mathbf{w}_i = 0$.",
        tex: String.raw`\mathbf{v}\cdot\mathbf{w} = c_1(\mathbf{v}\cdot\mathbf{w}_1) + \cdots + c_r(\mathbf{v}\cdot\mathbf{w}_r) = c_1(0) + \cdots + c_r(0) = 0`,
        justification: "Theorem 3.2.2 & hypothesis $\\mathbf{v}\\cdot\\mathbf{w}_i = 0$",
      },
      {
        id: "p1",
        text: "Let $\\mathbf{w} \\in W$ be an arbitrary vector.",
        justification: "Goal: show $\\mathbf{v} \\cdot \\mathbf{w} = 0$ for every $\\mathbf{w} \\in W$",
      },
      {
        id: "d1",
        text: "Normalize $\\mathbf{w}_1, \\dots, \\mathbf{w}_r$ and assume they are mutually orthogonal.",
        justification: "Unneeded assumption",
        isDistractor: true,
        distractorReason: "The basis of $W$ does NOT need to be orthogonal or normalized — spanning $W$ alone is enough!",
      },
      {
        id: "p4",
        text: "Because $\\mathbf{v} \\cdot \\mathbf{w} = 0$ for every $\\mathbf{w} \\in W$, we conclude $\\mathbf{v} \\in W^\\perp$.",
        justification: "Definition of orthogonal complement $W^\\perp$",
      },
      {
        id: "p2",
        text: "Because $\\{\\mathbf{w}_1, \\dots, \\mathbf{w}_r\\}$ is a basis for $W$, write $\\mathbf{w} = c_1\\mathbf{w}_1 + \\cdots + c_r\\mathbf{w}_r$ for scalars $c_i \\in \\mathbb{R}$.",
        justification: "Basis spans $W$",
      },
    ],
  },

  /* ---------- CHAPTER 5 ---------- */
  {
    id: "pp-5-similar-invariants",
    chapter: "5",
    ref: "Ch. 5.2 · Working with Proofs",
    title: "Similar Matrices Have Equal Rank, Nullity, and Trace",
    goal: "Prove that if $B = P^{-1}AP$ ($P$ invertible), then $\\operatorname{rank}(B) = \\operatorname{rank}(A)$, $\\operatorname{nullity}(B) = \\operatorname{nullity}(A)$, and $\\operatorname{tr}(B) = \\operatorname{tr}(A)$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p2",
        text: "Show $\\operatorname{rank}(B) = \\operatorname{rank}(A)$: multiplying by invertible $P^{-1}$ on the left (elementary row ops) and invertible $P$ on the right (elementary column ops) preserves rank.",
        tex: String.raw`\operatorname{rank}(P^{-1}AP) = \operatorname{rank}(AP) = \operatorname{rank}(A)`,
        justification: "Invertible factors are products of elementary matrices (Thm 1.5.3)",
      },
      {
        id: "d1",
        text: "Cancel $P^{-1}$ and $P$ inside $P^{-1}AP$ because matrix multiplication is commutative, yielding $B = A$.",
        justification: "Illegal matrix cancellation",
        isDistractor: true,
        distractorReason: "$P^{-1}AP \\neq A$ in general because $A$ and $P$ need not commute!",
      },
      {
        id: "p4",
        text: "For the trace, apply the cyclic trace identity $\\operatorname{tr}(XY) = \\operatorname{tr}(YX)$ with $X = P^{-1}A$ and $Y = P$.",
        tex: String.raw`\operatorname{tr}(B) = \operatorname{tr}((P^{-1}A)P) = \operatorname{tr}(P(P^{-1}A)) = \operatorname{tr}(IA) = \operatorname{tr}(A)`,
        justification: "Cyclic property of trace",
      },
      {
        id: "p1",
        text: "Let $B = P^{-1}AP$ where $A, B, P$ are $n \\times n$ matrices and $P$ is invertible.",
        justification: "Definition of similarity",
      },
      {
        id: "p3",
        text: "Deduce equal nullities directly from the Rank-Nullity Theorem (Thm 4.9.2).",
        tex: String.raw`\operatorname{nullity}(B) = n - \operatorname{rank}(B) = n - \operatorname{rank}(A) = \operatorname{nullity}(A)`,
        justification: "Theorem 4.9.2 (Rank-Nullity)",
      },
    ],
  },
  {
    id: "pp-5-similar-eigenvec",
    chapter: "5",
    ref: "Ch. 5.2 · Working with Proofs",
    title: "Eigenvector Transport Under Similarity: $B\\mathbf{v} = \\lambda\\mathbf{v} \\implies A(P\\mathbf{v}) = \\lambda(P\\mathbf{v})$",
    goal: "Prove that if $B = P^{-1}AP$ and $\\mathbf{v}$ is an eigenvector of $B$ for $\\lambda$, then $P\\mathbf{v}$ is an eigenvector of $A$ for the same eigenvalue $\\lambda$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p3",
        text: "Verify that $P\\mathbf{v} \\neq \\mathbf{0}$: since $P$ is invertible and $\\mathbf{v} \\neq \\mathbf{0}$, $P\\mathbf{v} = \\mathbf{0}$ would contradict Theorem 1.5.3.",
        justification: "Eigenvector must be nonzero!",
      },
      {
        id: "p1",
        text: "Substitute $B = P^{-1}AP$ into the eigenvalue equation $B\\mathbf{v} = \\lambda\\mathbf{v}$ (where $\\mathbf{v} \\neq \\mathbf{0}$).",
        tex: String.raw`(P^{-1}AP)\mathbf{v} = \lambda\mathbf{v}`,
        justification: "Hypotheses $B = P^{-1}AP$ and $B\\mathbf{v} = \\lambda\\mathbf{v}$",
      },
      {
        id: "d1",
        text: "Conclude that $\\mathbf{v}$ itself is an eigenvector of $A$ with eigenvalue $\\lambda$.",
        justification: "Common confusion",
        isDistractor: true,
        distractorReason: "Similar matrices share the same *eigenvalues*, NOT the same eigenvectors! The eigenvector transforms to $P\\mathbf{v}$.",
      },
      {
        id: "p4",
        text: "Since $A(P\\mathbf{v}) = \\lambda(P\\mathbf{v})$ and $P\\mathbf{v} \\neq \\mathbf{0}$, $P\\mathbf{v}$ is an eigenvector of $A$ corresponding to $\\lambda$.",
        justification: "Definition of eigenvector",
      },
      {
        id: "p2",
        text: "Multiply both sides on the left by $P$ and simplify $PP^{-1} = I$.",
        tex: String.raw`P(P^{-1}AP)\mathbf{v} = P(\lambda\mathbf{v}) \implies A(P\mathbf{v}) = \lambda(P\mathbf{v})`,
        justification: "Associativity & scalar pull-out",
      },
    ],
  },

  /* ---------- CHAPTER 6 ---------- */
  {
    id: "pp-6-pythagoras-r",
    chapter: "6",
    ref: "Ch. 6.2 · Working with Proofs",
    title: "Generalized Pythagorean Theorem for $r$ Pairwise Orthogonal Vectors",
    goal: "Prove that if $\\mathbf{v}_1, \\dots, \\mathbf{v}_r$ are pairwise orthogonal in an inner product space $V$, then $\\|\\sum_{i=1}^r \\mathbf{v}_i\\|^2 = \\sum_{i=1}^r \\|\\mathbf{v}_i\\|^2$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p2",
        text: "Expand the inner product by bilinearity into diagonal ($i = j$) and cross ($i \\neq j$) terms.",
        tex: String.raw`= \sum_{i=1}^r \sum_{j=1}^r \langle \mathbf{v}_i, \mathbf{v}_j \rangle = \sum_{i=1}^r \langle \mathbf{v}_i, \mathbf{v}_i \rangle + \sum_{i \neq j} \langle \mathbf{v}_i, \mathbf{v}_j \rangle`,
        justification: "Additivity of the inner product",
      },
      {
        id: "d1",
        text: "Divide each vector by $\\|\\mathbf{v}_i\\|$ so the right-hand side equals $r$.",
        justification: "Changes the norms",
        isDistractor: true,
        distractorReason: "Normalizing changes the lengths $\\|\\mathbf{v}_i\\|$ (and fails if any $\\mathbf{v}_i = \\mathbf{0}$); the vectors are only orthogonal, not necessarily unit!",
      },
      {
        id: "p4",
        text: "Replace each $\\langle \\mathbf{v}_i, \\mathbf{v}_i \\rangle$ with $\\|\\mathbf{v}_i\\|^2$ to conclude $\\|\\sum_{i=1}^r \\mathbf{v}_i\\|^2 = \\sum_{i=1}^r \\|\\mathbf{v}_i\\|^2$.",
        tex: String.raw`= \sum_{i=1}^r \|\mathbf{v}_i\|^2`,
        justification: "Definition of norm",
      },
      {
        id: "p1",
        text: "Express the squared norm of the sum as an inner product with itself.",
        tex: String.raw`\left\|\sum_{i=1}^r \mathbf{v}_i\right\|^2 = \left\langle \sum_{i=1}^r \mathbf{v}_i,\ \sum_{j=1}^r \mathbf{v}_j \right\rangle`,
        justification: "Definition $\\|\\mathbf{w}\\|^2 = \\langle\\mathbf{w},\\mathbf{w}\\rangle$",
      },
      {
        id: "p3",
        text: "Because the vectors are pairwise orthogonal, every cross term $\\langle \\mathbf{v}_i, \\mathbf{v}_j \\rangle = 0$ for $i \\neq j$.",
        justification: "Pairwise orthogonality hypothesis",
      },
    ],
  },
  {
    id: "pp-6-ls-consistent",
    chapter: "6",
    ref: "Ch. 6.4 · Working with Proofs",
    title: "Consistent System with Independent Columns: Least Squares = Exact Solution",
    goal: "Prove that if $A\\mathbf{x} = \\mathbf{b}$ is consistent and $A$ has linearly independent columns, then its unique least-squares solution $\\hat{\\mathbf{x}}$ equals its exact solution $\\mathbf{x}^*$.",
    solutionOrder: ["p1", "p2", "p3", "p4"],
    steps: [
      {
        id: "p3",
        text: "Because $A$ has linearly independent columns, $A^T A$ is invertible by Theorem 6.4.3.",
        justification: "Theorem 6.4.3 (Full column rank $\\implies A^T A$ invertible)",
      },
      {
        id: "p1",
        text: "Since $A\\mathbf{x} = \\mathbf{b}$ is consistent, let $\\mathbf{x}^*$ be an exact solution satisfying $A\\mathbf{x}^* = \\mathbf{b}$.",
        justification: "Consistency hypothesis",
      },
      {
        id: "d1",
        text: "Multiply $A\\mathbf{x}^* = \\mathbf{b}$ on the left by $A^{-1}$ to obtain $\\mathbf{x}^* = A^{-1}\\mathbf{b}$.",
        justification: "Assumes $A$ is square",
        isDistractor: true,
        distractorReason: "$A$ can be a tall rectangular $m \\times n$ matrix ($m > n$), so $A^{-1}$ does not exist — only $(A^T A)^{-1}$ exists!",
      },
      {
        id: "p4",
        text: "Multiply $A^T A \\mathbf{x}^* = A^T \\mathbf{b}$ on the left by $(A^T A)^{-1}$ to get $\\mathbf{x}^* = (A^T A)^{-1}A^T \\mathbf{b} = \\hat{\\mathbf{x}}$.",
        tex: String.raw`\mathbf{x}^* = (A^TA)^{-1}A^T\mathbf{b} = \hat{\mathbf{x}}`,
        justification: "Theorem 6.4.4 (Unique least-squares formula)",
      },
      {
        id: "p2",
        text: "Multiply both sides of $A\\mathbf{x}^* = \\mathbf{b}$ on the left by $A^T$, showing $\\mathbf{x}^*$ satisfies the normal equations.",
        tex: String.raw`A^T A \mathbf{x}^* = A^T \mathbf{b}`,
        justification: "Left multiplication by $A^T$",
      },
    ],
  },
];
