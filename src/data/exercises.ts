import type { ChapterId } from "@/lib/courseMeta";

export interface TrueFalseItem {
  readonly id: string;
  readonly chapter: ChapterId;
  readonly section: string;
  readonly statement: string;
  readonly answer: boolean;
  /** Choices for why the statement is True or False (valid proof or counterexample). */
  readonly justifications: readonly string[];
  readonly correctJustificationIndex: number;
  readonly takeaway: string;
}

export const TRUE_FALSE_DECK: readonly TrueFalseItem[] = [
  /* ===================== CHAPTER 1 ===================== */
  {
    id: "tf-12-1",
    chapter: "1",
    section: "1.2",
    statement: "Every matrix in reduced row echelon form (RREF) is also in row echelon form (REF).",
    answer: true,
    justifications: [
      "RREF satisfies all three REF conditions (leading 1's, zero rows at bottom, staircase) plus the extra condition of zeros above leading 1's.",
      "Every matrix has the same REF and RREF.",
      "False, because RREF allows zero rows in the middle.",
    ],
    correctJustificationIndex: 0,
    takeaway: "RREF is a stricter subset of REF (4 conditions instead of 3).",
  },
  {
    id: "tf-12-2",
    chapter: "1",
    section: "1.2",
    statement: "Applying an elementary row operation to a matrix in row echelon form (REF) always leaves it in REF.",
    answer: false,
    justifications: [
      "Row operations always preserve staircase structure.",
      "Swapping two rows (or scaling a pivot row by $2$) immediately breaks the staircase or leading-$1$ rule, e.g., $2I_2$ is not in REF.",
      "Only row addition can break REF; scaling never breaks REF.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Multiplying row 1 of $I_2$ by $2$ yields $\\operatorname{diag}(2, 1)$, which violates the leading-$1$ rule.",
  },
  {
    id: "tf-12-3",
    chapter: "1",
    section: "1.2",
    statement: "Every matrix has a unique row echelon form (REF).",
    answer: false,
    justifications: [
      "True, by the uniqueness theorem for Gaussian elimination.",
      "Different sequences of row operations can produce different REFs (for example $\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}$ and $\\begin{bmatrix}1&0\\\\0&1\\end{bmatrix}$ are both REFs of $I_2$), whereas **RREF** is unique.",
      "Only square matrices have unique REFs.",
    ],
    correctJustificationIndex: 1,
    takeaway: "REF is NOT unique; **RREF** is unique!",
  },
  {
    id: "tf-12-4",
    chapter: "1",
    section: "1.2",
    statement: "If the RREF of the augmented matrix for a homogeneous system in $n$ unknowns has $r$ leading $1$'s, then the general solution has $n - r$ free variables.",
    answer: true,
    justifications: [
      "A homogeneous system is always consistent, and each of the $n - r$ non-pivot columns corresponds to one free parameter.",
      "A homogeneous system can be inconsistent if $r < n$.",
      "The number of free variables equals $r$, not $n - r$.",
    ],
    correctJustificationIndex: 0,
    takeaway: "Homogeneous systems are always consistent, with $\\text{free variables} = n - r = \\operatorname{nullity}(A)$.",
  },
  {
    id: "tf-12-5",
    chapter: "1",
    section: "1.2",
    statement: "A linear system with more unknowns than equations always has infinitely many solutions.",
    answer: false,
    justifications: [
      "True, by the Free Variable Theorem.",
      "False: a **nonhomogeneous** system with more unknowns than equations can be **inconsistent** (e.g., $x + y + z = 1$ and $x + y + z = 2$ has $0$ solutions!).",
      "False: it always has a unique solution.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Only a **homogeneous** system with more unknowns than equations is guaranteed to have infinitely many solutions (Theorem 1.2.2)!",
  },
  {
    id: "tf-13-1",
    chapter: "1",
    section: "1.3",
    statement: "For all $2 \\times 2$ matrices $A$ and $B$, $AB = BA$.",
    answer: false,
    justifications: [
      "True for $2 \\times 2$ matrices, false only for $3 \\times 3$ and larger.",
      "False: matrix multiplication is not commutative — e.g., $\\begin{bmatrix}0&1\\\\0&0\\end{bmatrix}\\begin{bmatrix}1&0\\\\0&0\\end{bmatrix} = \\begin{bmatrix}0&0\\\\0&0\\end{bmatrix} \\neq \\begin{bmatrix}0&1\\\\0&0\\end{bmatrix}$.",
      "False only when $\\det(A) = 0$.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Even $2 \\times 2$ matrices generally fail to commute.",
  },
  {
    id: "tf-13-2",
    chapter: "1",
    section: "1.3",
    statement: "For all $n \\times n$ matrices $A$ and $B$, $\\operatorname{tr}(AB) = \\operatorname{tr}(A)\\operatorname{tr}(B)$.",
    answer: false,
    justifications: [
      "True, just like $\\det(AB) = \\det(A)\\det(B)$.",
      "False: counterexample $A = B = I_2$ gives $\\operatorname{tr}(I_2^2) = 2 \\neq 2 \\cdot 2 = 4$. (Trace IS cyclic: $\\operatorname{tr}(AB)=\\operatorname{tr}(BA)$, not multiplicative.)",
      "False only when $A$ and $B$ don't commute.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Check $A = B = I_2$: $\\operatorname{tr}(I_2) = 2$ while $\\operatorname{tr}(I_2)\\operatorname{tr}(I_2) = 4$.",
  },
  {
    id: "tf-13-3",
    chapter: "1",
    section: "1.3",
    statement: "For all conformable matrices $A$ and $B$, $(AB)^T = A^T B^T$.",
    answer: false,
    justifications: [
      "True, transpose preserves multiplication order.",
      "False: transpose **reverses** order — $(AB)^T = B^T A^T$ (Theorem 1.4.8). In fact $A^T B^T$ might not even be defined if $A, B$ are non-square!",
      "False only for symmetric matrices.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Socks-and-shoes rule: $(AB)^T = B^T A^T$.",
  },
  {
    id: "tf-13-4",
    chapter: "1",
    section: "1.3",
    statement: "If $AC = BC$ and $C \\neq 0$, then $A = B$.",
    answer: false,
    justifications: [
      "True: we can cancel any nonzero matrix $C$.",
      "False: cancellation fails when $C$ is singular — e.g., $A = \\begin{bmatrix}1&0\\\\0&0\\end{bmatrix}, B = \\begin{bmatrix}0&0\\\\0&0\\end{bmatrix}, C = \\begin{bmatrix}0&0\\\\0&1\\end{bmatrix}$ satisfy $AC = BC = 0$ with $C \\neq 0$ and $A \\neq B$.",
      "True whenever $A$ and $B$ are square.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Matrix cancellation requires $C$ to be **invertible**, not merely nonzero.",
  },
  {
    id: "tf-13-5",
    chapter: "1",
    section: "1.3",
    statement: "If $B$ has a column of zeros, then $AB$ also has a column of zeros (assuming $AB$ is defined).",
    answer: true,
    justifications: [
      "Column $j$ of $AB$ equals $A\\mathbf{b}_j$; if $\\mathbf{b}_j = \\mathbf{0}$, then $A\\mathbf{0} = \\mathbf{0}$, so column $j$ of $AB$ is a zero column.",
      "False: row combinations in $A$ can create nonzero entries in column $j$.",
      "True only when $A$ is square.",
    ],
    correctJustificationIndex: 0,
    takeaway: "By the column rule, $\\operatorname{col}_j(AB) = A\\operatorname{col}_j(B) = A\\mathbf{0} = \\mathbf{0}$.",
  },
  {
    id: "tf-14-1",
    chapter: "1",
    section: "1.4",
    statement: "For all $n \\times n$ matrices $A$ and $B$, $(A + B)^2 = A^2 + 2AB + B^2$.",
    answer: false,
    justifications: [
      "True by the binomial theorem.",
      "False: $(A+B)^2 = A^2 + AB + BA + B^2$, which equals $A^2 + 2AB + B^2$ if and only if $AB = BA$.",
      "False only when $A + B$ is singular.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Never combine $AB + BA$ into $2AB$ unless $A$ and $B$ commute!",
  },
  {
    id: "tf-14-2",
    chapter: "1",
    section: "1.4",
    statement: "If $A$ and $B$ are invertible $n \\times n$ matrices, then $(AB)^{-1} = A^{-1} B^{-1}$.",
    answer: false,
    justifications: [
      "True: inversion distributes directly across products.",
      "False: $(AB)^{-1} = B^{-1}A^{-1}$ (Theorem 1.4.6); $(AB)(A^{-1}B^{-1}) \\neq I$ unless $A$ and $B$ commute.",
      "False because $AB$ may not be invertible.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Reversal rule (Theorem 1.4.6): $(AB)^{-1} = B^{-1}A^{-1}$.",
  },
  {
    id: "tf-18-1",
    chapter: "1",
    section: "1.8",
    statement: "The translation $T(\\mathbf{x}) = \\mathbf{x} + \\mathbf{b}$ with $\\mathbf{b} \\neq \\mathbf{0}$ is a matrix operator on $\\mathbb{R}^n$.",
    answer: false,
    justifications: [
      "True: take $A = I + \\mathbf{b}$.",
      "False: every matrix operator satisfies $T_A(\\mathbf{0}) = A\\mathbf{0} = \\mathbf{0}$, whereas $T(\\mathbf{0}) = \\mathbf{b} \\neq \\mathbf{0}$.",
      "True when $\\mathbf{b}$ is a unit vector.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Quickest nonlinearity test: if $T(\\mathbf{0}) \\neq \\mathbf{0}$, $T$ is NOT linear!",
  },
  {
    id: "tf-18-2",
    chapter: "1",
    section: "1.8",
    statement: "If $T_A(\\mathbf{x}) = \\mathbf{0}$ for every $\\mathbf{x} \\in \\mathbb{R}^n$, then $A$ must be the zero matrix.",
    answer: true,
    justifications: [
      "Evaluating $T_A(\\mathbf{e}_j) = A\\mathbf{e}_j = \\mathbf{0}$ for each standard basis vector $\\mathbf{e}_j$ forces every column of $A$ to be $\\mathbf{0}$.",
      "False: any singular matrix $A$ maps all vectors to $\\mathbf{0}$.",
      "True only if $A$ is square.",
    ],
    correctJustificationIndex: 0,
    takeaway: "Standard basis vectors extract every column of $A$: $A\\mathbf{e}_j = \\operatorname{col}_j(A) = \\mathbf{0}$.",
  },

  /* ===================== CHAPTER 2 ===================== */
  {
    id: "tf-22-1",
    chapter: "2",
    section: "2.2",
    statement: "If $A$ is a $3 \\times 3$ matrix and $B$ is obtained by adding $5$ times row $1$ to both row $2$ and row $3$, then $\\det(B) = 25\\det(A)$.",
    answer: false,
    justifications: [
      "True: each addition multiplies the determinant by $5$.",
      "False: row replacement operations leave the determinant **unchanged**, so $\\det(B) = \\det(A)$ (Theorem 2.2.3(c)).",
      "False: $\\det(B) = 10\\det(A)$.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Adding a multiple of one row to another NEVER changes the determinant!",
  },
  {
    id: "tf-22-2",
    chapter: "2",
    section: "2.2",
    statement: "If $A$ is a square matrix with two identical columns, then $\\det(A) = 0$.",
    answer: true,
    justifications: [
      "Swapping the two identical columns leaves $A$ unchanged yet negates $\\det(A)$, so $\\det(A) = -\\det(A) \\implies \\det(A) = 0$ (Theorem 2.2.5).",
      "False: only identical *rows* make the determinant zero.",
      "False: $\\det(A)$ could be $1$.",
    ],
    correctJustificationIndex: 0,
    takeaway: "Since $\\det(A^T) = \\det(A)$, every row determinant rule also holds for columns.",
  },
  {
    id: "tf-23-1",
    chapter: "2",
    section: "2.3",
    statement: "For all $n \\times n$ matrices $A$ and $B$, $\\det(A + B) = \\det(A) + \\det(B)$.",
    answer: false,
    justifications: [
      "True by Theorem 2.3.1.",
      "False: counterexample $A = B = I_2$ gives $\\det(I_2 + I_2) = \\det(2I_2) = 4 \\neq 1 + 1 = 2$.",
      "True whenever $\\det(A) \\neq 0$ and $\\det(B) \\neq 0$.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Theorem 2.3.1 applies only when $A$ and $B$ differ in a **single** row or column!",
  },
  {
    id: "tf-23-2",
    chapter: "2",
    section: "2.3",
    statement: "If $A$ is an invertible $n \\times n$ matrix, then $\\det(3A^{-1}) = 3^n / \\det(A)$.",
    answer: true,
    justifications: [
      "By $\\det(kM) = k^n\\det(M)$ and Theorem 2.3.5 ($\\det(A^{-1}) = 1/\\det(A)$), $\\det(3A^{-1}) = 3^n \\det(A^{-1}) = 3^n / \\det(A)$.",
      "False: $\\det(3A^{-1}) = 3 / \\det(A)$.",
      "False: $\\det(3A^{-1}) = 3^{-n} \\det(A)$.",
    ],
    correctJustificationIndex: 0,
    takeaway: "Pulling a scalar $k$ out of an $n \\times n$ determinant produces $k^n$, not $k$.",
  },

  /* ===================== CHAPTER 3 ===================== */
  {
    id: "tf-32-1",
    chapter: "3",
    section: "3.2",
    statement: "If every component of a vector in $\\mathbb{R}^3$ is doubled, the norm of that vector is doubled.",
    answer: true,
    justifications: [
      "By Theorem 3.2.1(c), $\\|2\\mathbf{v}\\| = |2|\\|\\mathbf{v}\\| = 2\\|\\mathbf{v}\\|$.",
      "False: the norm is multiplied by $2^3 = 8$.",
      "False: the norm is multiplied by $4$.",
    ],
    correctJustificationIndex: 0,
    takeaway: "Norm is positive-homogeneous: $\\|k\\mathbf{v}\\| = |k|\\|\\mathbf{v}\\|$ in every dimension.",
  },
  {
    id: "tf-32-2",
    chapter: "3",
    section: "3.2",
    statement: "Every vector in $\\mathbb{R}^n$ has a strictly positive norm.",
    answer: false,
    justifications: [
      "True: norms represent lengths, which are always positive.",
      "False: the zero vector $\\mathbf{0}$ has norm $\\|\\mathbf{0}\\| = 0$, which is nonnegative, not strictly positive.",
      "False: vectors with negative entries have negative norms.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Watch the wording: $\\|\\mathbf{v}\\| \\ge 0$ (nonnegative), and $\\|\\mathbf{v}\\| = 0 \\iff \\mathbf{v} = \\mathbf{0}$.",
  },
  {
    id: "tf-32-3",
    chapter: "3",
    section: "3.2",
    statement: "If $\\mathbf{u} \\cdot \\mathbf{v} = \\mathbf{u} \\cdot \\mathbf{w}$ and $\\mathbf{u} \\neq \\mathbf{0}$, then $\\mathbf{v} = \\mathbf{w}$.",
    answer: false,
    justifications: [
      "True: divide both sides by $\\mathbf{u}$.",
      "False: $\\mathbf{u}\\cdot(\\mathbf{v}-\\mathbf{w}) = 0$ only tells us $\\mathbf{v}-\\mathbf{w} \\perp \\mathbf{u}$ — e.g., $\\mathbf{u}=(1,0)$, $\\mathbf{v}=(2,5)$, $\\mathbf{w}=(2,-1)$ give $\\mathbf{u}\\cdot\\mathbf{v}=\\mathbf{u}\\cdot\\mathbf{w}=2$ with $\\mathbf{v}\\neq\\mathbf{w}$.",
      "True in $\\mathbb{R}^2$ and $\\mathbb{R}^3$, false only in $\\mathbb{R}^4$.",
    ],
    correctJustificationIndex: 1,
    takeaway: "You cannot cancel a vector from a dot product!",
  },
  {
    id: "tf-34-1",
    chapter: "3",
    section: "3.4",
    statement: "All solution vectors of $A\\mathbf{x} = \\mathbf{b}$ are orthogonal to the row vectors of $A$ if and only if $\\mathbf{b} = \\mathbf{0}$.",
    answer: true,
    justifications: [
      "The $i$-th equation is $\\mathbf{r}_i \\cdot \\mathbf{x} = b_i$, so $\\mathbf{r}_i \\cdot \\mathbf{x} = 0$ for all $i$ holds iff $b_i = 0$ for all $i$ (Theorem 3.4.3).",
      "False: solutions are orthogonal to the *columns* of $A$, not the rows.",
      "False: this holds for any constant vector $\\mathbf{b}$.",
    ],
    correctJustificationIndex: 0,
    takeaway: "Homogeneous solutions live in $\\operatorname{row}(A)^\\perp$.",
  },
  {
    id: "tf-34-2",
    chapter: "3",
    section: "3.4",
    statement: "If $\\mathbf{x}_1$ and $\\mathbf{x}_2$ are two solutions of $A\\mathbf{x} = \\mathbf{b}$, then $\\mathbf{x}_1 - \\mathbf{x}_2$ is a solution of $A\\mathbf{x} = \\mathbf{0}$.",
    answer: true,
    justifications: [
      "By linearity of matrix multiplication, $A(\\mathbf{x}_1 - \\mathbf{x}_2) = A\\mathbf{x}_1 - A\\mathbf{x}_2 = \\mathbf{b} - \\mathbf{b} = \\mathbf{0}$.",
      "False: $\\mathbf{x}_1 - \\mathbf{x}_2$ solves $A\\mathbf{x} = 2\\mathbf{b}$.",
      "True only when $A$ is invertible.",
    ],
    correctJustificationIndex: 0,
    takeaway: "This is why the general solution of $A\\mathbf{x}=\\mathbf{b}$ is a translation $\\mathbf{x}_0 + \\operatorname{null}(A)$!",
  },

  /* ===================== CHAPTER 4 ===================== */
  {
    id: "tf-43-1",
    chapter: "4",
    section: "4.3",
    statement: "The span of a single vector in $\\mathbb{R}^2$ is always a line through the origin.",
    answer: false,
    justifications: [
      "True: every scalar multiple $k\\mathbf{v}$ sweeps out a line.",
      "False: if $\\mathbf{v} = \\mathbf{0}$, then $\\operatorname{span}\\{\\mathbf{0}\\} = \\{\\mathbf{0}\\}$ (a single point, not a line!).",
      "False: it could be a line not passing through the origin.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Always check the zero-vector edge case!",
  },
  {
    id: "tf-43-2",
    chapter: "4",
    section: "4.3",
    statement: "The span of two vectors in $\\mathbb{R}^3$ is always a plane through the origin.",
    answer: false,
    justifications: [
      "True: two vectors define two independent directions.",
      "False: if the two vectors are collinear (scalar multiples of each other, or both $\\mathbf{0}$), their span is a **line** or $\\{\\mathbf{0}\\}$, not a plane!",
      "False: two vectors in $\\mathbb{R}^3$ span all of $\\mathbb{R}^3$.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Only two **noncollinear** (linearly independent) vectors in $\\mathbb{R}^3$ span a plane.",
  },
  {
    id: "tf-43-3",
    chapter: "4",
    section: "4.3",
    statement: "For any nonempty subset $S$ of a vector space $V$, $\\operatorname{span}(S)$ is the smallest subspace of $V$ that contains $S$.",
    answer: true,
    justifications: [
      "By Theorem 4.3.1, $\\operatorname{span}(S)$ is a subspace containing $S$, and every subspace containing $S$ must be closed under linear combinations and thus contains $\\operatorname{span}(S)$.",
      "False: $\\{\\mathbf{0}\\}$ is always the smallest subspace containing $S$.",
      "True only in finite-dimensional spaces.",
    ],
    correctJustificationIndex: 0,
    takeaway: "Theorem 4.3.1: every subspace containing $S$ contains $\\operatorname{span}(S)$.",
  },
  {
    id: "tf-49-1",
    chapter: "4",
    section: "4.9",
    statement: "Adding one additional column to a matrix always increases its rank by $1$.",
    answer: false,
    justifications: [
      "True: each column contributes one pivot.",
      "False: if the new column is already a linear combination of the existing columns (e.g., adding a zero column), $\\operatorname{col}(A)$ and $\\operatorname{rank}(A)$ do **not** change!",
      "False: adding a column decreases the rank by $1$.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Adding a column increases rank by $1$ only if the new column lies outside $\\operatorname{col}(A)$.",
  },
  {
    id: "tf-49-2",
    chapter: "4",
    section: "4.9",
    statement: "There is no $3 \\times 3$ matrix $A$ whose row space and null space are both lines through the origin in $\\mathbb{R}^3$.",
    answer: true,
    justifications: [
      "By Rank-Nullity (Theorem 4.9.2), $\\operatorname{rank}(A) + \\operatorname{nullity}(A) = 3$, whereas two lines would give $1 + 1 = 2 \\neq 3$!",
      "False: take any diagonal matrix with one nonzero entry.",
      "False: both can be lines if $\\det(A) = 0$.",
    ],
    correctJustificationIndex: 0,
    takeaway: "For $3 \\times 3$, $\\dim(\\operatorname{row}(A)) + \\dim(\\operatorname{null}(A)) = 3$ — never $1 + 1 = 2$!",
  },
  {
    id: "tf-49-3",
    chapter: "4",
    section: "4.9",
    statement: "If $W$ and $V$ are subspaces of $\\mathbb{R}^n$ with $W \\subseteq V$, then $W^\\perp \\subseteq V^\\perp$.",
    answer: false,
    justifications: [
      "True: orthogonal complements preserve inclusion order.",
      "False: inclusion **reverses** to $V^\\perp \\subseteq W^\\perp$! Any vector orthogonal to all of $V$ is automatically orthogonal to the smaller subset $W$, but not vice versa.",
      "False: $W^\\perp$ and $V^\\perp$ are always disjoint.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Orthogonal complement is inclusion-reversing: $W \\subseteq V \\implies V^\\perp \\subseteq W^\\perp$.",
  },

  /* ===================== CHAPTER 5 ===================== */
  {
    id: "tf-53-1",
    chapter: "5",
    section: "5.3",
    statement: "There exists a real $5 \\times 5$ matrix with no real eigenvalues.",
    answer: false,
    justifications: [
      "True: any $5 \\times 5$ rotation matrix has no real eigenvalues.",
      "False: the characteristic polynomial $\\det(\\lambda I - A)$ is a real polynomial of **odd degree $5$**, which by the Intermediate Value Theorem (and conjugate pairs) must have at least one real root!",
      "False only for symmetric $5 \\times 5$ matrices.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Every odd-order real matrix has at least one real eigenvalue because nonreal roots come in conjugate pairs!",
  },
  {
    id: "tf-53-2",
    chapter: "5",
    section: "5.3",
    statement: "A real $2 \\times 2$ matrix $A$ has two distinct eigenvalues (real or complex) if and only if $\\operatorname{tr}(A)^2 \\neq 4\\det(A)$.",
    answer: true,
    justifications: [
      "The characteristic polynomial is $\\lambda^2 - \\operatorname{tr}(A)\\lambda + \\det(A) = 0$, whose discriminant is $\\Delta = \\operatorname{tr}(A)^2 - 4\\det(A)$; roots are distinct iff $\\Delta \\neq 0$.",
      "False: distinct eigenvalues require $\\operatorname{tr}(A)^2 > 4\\det(A)$ even over $\\mathbb{C}$.",
      "False: the discriminant is $\\det(A)^2 - 4\\operatorname{tr}(A)$.",
    ],
    correctJustificationIndex: 0,
    takeaway: "$\\Delta > 0$: 2 distinct real; $\\Delta = 0$: repeated real; $\\Delta < 0$: 2 distinct complex conjugate eigenvalues!",
  },
  {
    id: "tf-52-1",
    chapter: "5",
    section: "5.2",
    statement: "If an $n \\times n$ matrix $A$ has a repeated eigenvalue, then $A$ cannot be diagonalizable.",
    answer: false,
    justifications: [
      "True: Theorem 5.2.2 requires $n$ distinct eigenvalues.",
      "False: $I_2$ has repeated eigenvalue $\\lambda = 1$ (algebraic multiplicity $2$) and is already diagonal because $\\dim(E_1) = 2$.",
      "True unless $\\det(A) = 0$.",
    ],
    correctJustificationIndex: 1,
    takeaway: "$n$ distinct eigenvalues is *sufficient*, not necessary (Theorem 5.2.4: geom. mult. = alg. mult.).",
  },

  /* ===================== CHAPTER 6 ===================== */
  {
    id: "tf-64-1",
    chapter: "6",
    section: "6.4",
    statement: "If $A^T A$ is invertible, then $A$ must be invertible.",
    answer: false,
    justifications: [
      "True by Theorem 1.6.5.",
      "False: $A$ need not even be square! For any tall $m \\times n$ matrix ($m > n$) with linearly independent columns (full column rank), $A^T A$ is invertible (Thm 6.4.3) even though $A$ is rectangular and not invertible.",
      "False only when $A$ is symmetric.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Theorem 6.4.3: $A^T A$ is invertible $\\iff A$ has **linearly independent columns** (squareness not required!).",
  },
  {
    id: "tf-64-2",
    chapter: "6",
    section: "6.4",
    statement: "Every linear system $A\\mathbf{x} = \\mathbf{b}$ has at least one least-squares solution.",
    answer: true,
    justifications: [
      "By Theorem 6.4.2, the normal system $A^T A \\mathbf{x} = A^T \\mathbf{b}$ is **always consistent** because $\\operatorname{proj}_{\\operatorname{col}(A)}\\mathbf{b}$ always lies in $\\operatorname{col}(A)$.",
      "False: overdetermined inconsistent systems have no least-squares solution.",
      "True only when $A$ has linearly independent columns.",
    ],
    correctJustificationIndex: 0,
    takeaway: "Even when $A\\mathbf{x}=\\mathbf{b}$ is inconsistent, the normal equations $A^T A \\mathbf{x} = A^T \\mathbf{b}$ always have at least one solution!",
  },
  {
    id: "tf-64-3",
    chapter: "6",
    section: "6.4",
    statement: "Every linear system $A\\mathbf{x} = \\mathbf{b}$ has a *unique* least-squares solution.",
    answer: false,
    justifications: [
      "True: $\\operatorname{proj}_{\\operatorname{col}(A)}\\mathbf{b}$ is always unique, so $\\hat{\\mathbf{x}}$ is unique.",
      "False: while $A\\hat{\\mathbf{x}} = \\operatorname{proj}_{\\operatorname{col}(A)}\\mathbf{b}$ is unique, $\\hat{\\mathbf{x}}$ itself is unique **if and only if** $A$ has linearly independent columns (Theorem 6.4.3). If $\\operatorname{null}(A) \\neq \\{\\mathbf{0}\\}$, there are infinitely many least-squares solutions.",
      "False because some systems have zero least-squares solutions.",
    ],
    correctJustificationIndex: 1,
    takeaway: "Projection $A\\hat{\\mathbf{x}}$ is always unique, but $\\hat{\\mathbf{x}}$ is unique $\\iff$ columns of $A$ are linearly independent.",
  },
];

/* ========================================================================== */
/* Matrix Equation Algebra Drill Items (Chapter 1)                            */
/* ========================================================================== */

export interface MatrixAlgebraPuzzle {
  readonly id: string;
  readonly equation: string;
  readonly solveFor: string;
  readonly assumptions: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly hints: readonly string[];
  readonly solutionTex: string;
}

export const CH1_MATRIX_EQUATIONS: readonly MatrixAlgebraPuzzle[] = [
  {
    id: "me-1",
    equation: String.raw`A B C^T D B A^T C = A B^T`,
    solveFor: "D",
    assumptions: "$A, B, C, D$ are invertible $n \\times n$ matrices.",
    options: [
      String.raw`D = (C^T)^{-1} B^{-1} B^T C^{-1} (A^T)^{-1} B^{-1}`,
      String.raw`D = B^{-1} (C^T)^{-1} B^T C^{-1} (A^T)^{-1} B^{-1}`,
      String.raw`D = (C^T)^{-1} B^{-1} A^{-1} B^T B^{-1} (A^T)^{-1} C^{-1}`,
      String.raw`D = (C^T)^{-1} B^T B^{-1} C^{-1} (A^T)^{-1}`,
    ],
    correctIndex: 0,
    hints: [
      "Peel off matrices from the **left** of $D$ one by one: first $A^{-1}$, then $B^{-1}$, then $(C^T)^{-1}$. Notice $A^{-1} A = I$ cancels $A$ immediately!",
      "Now peel off matrices from the **right** of $D$ in reverse order: first $C^{-1}$, then $(A^T)^{-1}$, then $B^{-1}$.",
    ],
    solutionTex: String.raw`\begin{aligned}
A B C^T D B A^T C &= A B^T \\
B C^T D B A^T C &= B^T \quad (\text{left-multiply by } A^{-1}) \\
D B A^T C &= (C^T)^{-1} B^{-1} B^T \quad (\text{left by } (C^T)^{-1} B^{-1}) \\
D &= (C^T)^{-1} B^{-1} B^T C^{-1} (A^T)^{-1} B^{-1} \quad (\text{right by } C^{-1}(A^T)^{-1}B^{-1})
\end{aligned}`,
  },
  {
    id: "me-2",
    equation: String.raw`(A D^T B)^{-1} = C`,
    solveFor: "D",
    assumptions: "$A, B, C, D$ are invertible $n \\times n$ matrices.",
    options: [
      String.raw`D = (A^{-1} C^{-1} B^{-1})^T = (B^{-1})^T (C^{-1})^T (A^{-1})^T`,
      String.raw`D = (A C^{-1} B)^T`,
      String.raw`D = A^{-1} C^{-1} B^{-1}`,
      String.raw`D = (B^{-1} C^{-1} A^{-1})^T`,
    ],
    correctIndex: 0,
    hints: [
      "Invert both sides first: $A D^T B = C^{-1}$.",
      "Isolate $D^T = A^{-1} C^{-1} B^{-1}$, then take the transpose of both sides (remembering $(XYZ)^T = Z^T Y^T X^T$!).",
    ],
    solutionTex: String.raw`A D^T B = C^{-1} \implies D^T = A^{-1} C^{-1} B^{-1} \implies D = (B^{-1})^T (C^{-1})^T (A^{-1})^T`,
  },
];

/* ========================================================================== */
/* Parameterized Consistency Systems (Chapter 1)                              */
/* ========================================================================== */

export interface ParameterizedSystemDrill {
  readonly id: string;
  readonly title: string;
  readonly systemTex: string;
  readonly question: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly hints: readonly string[];
  readonly rrefTex: string;
}

export const CH1_PARAM_SYSTEMS: readonly ParameterizedSystemDrill[] = [
  {
    id: "ps-1",
    title: "Anton §1.2 Ex. — 3×3 Parameterized Consistency",
    systemTex: String.raw`\begin{cases} x + y + 2z = a \\ x + z = b \\ 2x + y + 3z = c \end{cases}`,
    question: "What condition on $a, b, c$ guarantees this system is **consistent**?",
    options: [
      "$c = a + b$",
      "$c = a - b$",
      "$a + b + c = 0$",
      "Consistent for all real $a, b, c$",
    ],
    correctIndex: 0,
    hints: [
      "Compare Row 3 of the coefficient matrix with Row 1 + Row 2!",
      "Notice $(1, 1, 2) + (1, 0, 1) = (2, 1, 3)$, so subtracting Row 1 and Row 2 from Row 3 produces $[0\\ 0\\ 0 \\mid c - a - b]$.",
    ],
    rrefTex: String.raw`\left[\begin{array}{ccc|c} 1 & 1 & 2 & a \\ 1 & 0 & 1 & b \\ 2 & 1 & 3 & c \end{array}\right] \xrightarrow{R_3 - R_1 - R_2} \left[\begin{array}{ccc|c} 1 & 0 & 1 & b \\ 0 & 1 & 1 & a - b \\ 0 & 0 & 0 & c - a - b \end{array}\right] \implies c = a + b`,
  },
  {
    id: "ps-2",
    title: "Anton §1.2 — Dependent Rows with Scaling",
    systemTex: String.raw`\begin{cases} x_1 + 2x_2 - 3x_3 = a \\ 2x_1 + 6x_2 - 11x_3 = b \\ x_1 - 2x_2 + 7x_3 = c \end{cases}`,
    question: "Find the exact consistency condition on $a, b, c$.",
    options: [
      "$c + 2b - 5a = 0$ (i.e. $5a - 2b - c = 0$)",
      "$a + b + c = 0$",
      "$2a - b + c = 0$",
      "$3a - b - c = 0$",
    ],
    correctIndex: 0,
    hints: [
      "Eliminate $x_1$ from Row 2 ($R_2 - 2R_1$) and Row 3 ($R_3 - R_1$).",
      "Row 2 becomes $[0, 2, -5 \\mid b - 2a]$ and Row 3 becomes $[0, -4, 10 \\mid c - a]$. Now compute $R_3 + 2R_2$!",
    ],
    rrefTex: String.raw`\left[\begin{array}{ccc|c} 1 & 2 & -3 & a \\ 0 & 2 & -5 & b - 2a \\ 0 & -4 & 10 & c - a \end{array}\right] \xrightarrow{R_3 + 2R_2} \left[\begin{array}{ccc|c} 1 & 2 & -3 & a \\ 0 & 2 & -5 & b - 2a \\ 0 & 0 & 0 & c + 2b - 5a \end{array}\right] \implies 5a - 2b - c = 0`,
  },
];
