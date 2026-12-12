# Content Inventory — Diskrete Mathematik (DM24 script)

Source: U. Maurer, *Diskrete Mathematik*, ETH Zürich, HS 2024 lecture notes
(178 pp., English body). The script itself is **never** committed to the repo
(see CLAUDE.md, content rights); this inventory contains only item numbers
and short original labels — no script text. It is the authoring source for
`src/content/concepts/`; statements there are paraphrased (verbatim only in
very exceptional cases), always citing the script's numbering (ADR-0008).

Conventions in the script:

- **Definitions** have their own per-chapter counter (Definition 2.1, 2.2, …).
- **Theorems, lemmas, and corollaries share one per-chapter counter**
  (Lemma 2.1 … Theorem 2.10 … Theorem 2.11), so "3.11" identifies one result
  regardless of kind.
- Items marked **\*** come from starred (optional/deepening) sections; lower
  priority for the Atlas.
- "Depends on" lists *direct* prerequisite edges I could identify — curated,
  not exhaustive. Reverse edges ("used by") are derived by tooling, never
  authored.
- Chapter 1 (Introduction and Motivation) has no numbered items and is
  omitted.

---

## Chapter 2 — Mathematical Reasoning, Proofs, and a First Approach to Logic

Sections: 2.1 Mathematical Statements · 2.2 The Concept of a Proof ·
2.3 First Introduction to Propositional Logic · 2.4 First Introduction to
Predicate Logic · 2.5 Logical Formulas vs. Mathematical Statements ·
2.6 Some Proof Patterns

Seed material of special product value:

- **§2.2.2 Examples of False Proofs** — seed corpus for the Broken Proof
  Gallery (3 worked false proofs).
- **§2.2.3 Two Meanings of the Symbol ⟹** — the script explicitly separates
  "S ⟹ T as a composite statement" from "the proof step of deriving T from
  S"; core content for the syntax-vs-semantics drills.
- **§2.5** — formulas vs. statements, fixed interpretations; the other core
  syntax/semantics text.

| Ref | Kind | Concept | Depends on |
|---|---|---|---|
| 2.1 | Def | mathematical statement (proposition) | — |
| 2.2 | Def | proof (informal) | 2.1 |
| 2.3 | Def | logical constants 0/1 | — |
| 2.4 | Def | logical operators ¬, ∧, ∨, →, ↔ | 2.3 |
| 2.5 | Def | formula of propositional logic | 2.4 |
| 2.6 | Def | equivalence of formulas (≡) | 2.5 |
| L 2.1 | Lem | basic equivalence laws (idempotence, commutativity, associativity, absorption, distributivity, De Morgan, double negation) | 2.6 |
| 2.7 | Def | logical consequence (⊨) | 2.5 |
| 2.8 | Def | tautology / valid formula | 2.5 |
| 2.9 | Def | satisfiable / unsatisfiable formula | 2.5 |
| L 2.2 | Lem | F tautology ⇔ ¬F unsatisfiable | 2.8, 2.9 |
| L 2.3 | Lem | F → G tautology ⇔ F ⊨ G | 2.7, 2.8 |
| 2.10 | Def | k-ary predicate | 2.1 |
| 2.11 | Def | quantifiers ∀, ∃ | 2.10 |
| L 2.4 | Lem | ⊨ between formulas yields implication between interpreted statements | 2.7, 2.11 (§2.5 context) |
| 2.12 | Def | proof step: composition of implications | 2.2 |
| L 2.5 | Lem | soundness of composing implications | 2.7, 2.12 |
| 2.13 | Def | direct proof of an implication | 2.2 |
| 2.14 | Def | indirect proof (contrapositive) | 2.2, 2.13 |
| L 2.6 | Lem | soundness of the contrapositive step | 2.7, 2.14 |
| 2.15 | Def | proof by modus ponens | 2.2 |
| L 2.7 | Lem | soundness of modus ponens | 2.7, 2.15 |
| 2.16 | Def | proof by case distinction | 2.2 |
| L 2.8 | Lem | soundness of case distinction | 2.7, 2.16 |
| 2.17 | Def | proof by contradiction | 2.2 |
| L 2.9 | Lem | soundness of proof by contradiction | 2.7, 2.17 |
| 2.18 | Def | existence proof; constructive vs. non-constructive | 2.11 |
| T 2.10 | Thm | pigeonhole principle | — |
| 2.19 | Def | proof by counterexample | 2.11 |
| T 2.11 | Thm | principle of mathematical induction | 2.10, 2.11 |

## Chapter 3 — Sets, Relations, and Functions

Sections: 3.1 Introduction (incl. Russell's paradox, unnumbered) · 3.2 Sets
and Operations · 3.3 Relations · 3.4 Equivalence Relations · 3.5 Partial
Order Relations · 3.6 Functions · 3.7 Countable and Uncountable Sets

| Ref | Kind | Concept | Depends on |
|---|---|---|---|
| 3.1 | Def | cardinality of a finite set (informal) | — |
| 3.2 | Def | set equality | 2.11 |
| L 3.1 | Lem | singleton equality implies element equality | 3.2 |
| 3.3 | Def | subset (⊆) | 3.2 |
| L 3.2 | Lem | equality via mutual inclusion | 3.2, 3.3 |
| L 3.3 | Lem | transitivity of ⊆ | 3.3 |
| 3.4 | Def | union and intersection | 3.2, 2.4 |
| 3.5 | Def | set difference | 3.4 |
| T 3.4 | Thm | laws of set algebra | 3.4, L 2.1 |
| 3.6 | Def | empty set | 3.2 |
| L 3.5 | Lem | uniqueness of the empty set | 3.6, L 3.2 |
| L 3.6 | Lem | ∅ is a subset of every set | 3.6, 3.3 |
| 3.7 | Def | power set | 3.3 |
| 3.8 | Def | Cartesian product | 3.2 |
| 3.9 | Def | (binary) relation; relation on a set | 3.8 |
| 3.10 | Def | identity relation | 3.9 |
| 3.11 | Def | inverse relation | 3.9 |
| 3.12 | Def | composition of relations | 3.9 |
| L 3.7 | Lem | associativity of relation composition | 3.12 |
| L 3.8 | Lem | inverse of a composition | 3.11, 3.12 |
| 3.13 | Def | reflexive relation | 3.9, 3.10 |
| 3.14 | Def | irreflexive relation | 3.9, 3.10 |
| 3.15 | Def | symmetric relation | 3.9, 3.11 |
| 3.16 | Def | antisymmetric relation | 3.9, 3.11 |
| 3.17 | Def | transitive relation | 3.9, 3.12 |
| L 3.9 | Lem | transitivity ⇔ ρ² ⊆ ρ | 3.17, 3.12, 3.3 |
| 3.18 | Def | transitive closure ρ* | 3.12, 3.17 |
| 3.19 | Def | equivalence relation | 3.13, 3.15, 3.17 |
| 3.20 | Def | equivalence class [a] | 3.19 |
| L 3.10 | Lem | intersection of equivalence relations is one | 3.19, 3.4 |
| 3.21 | Def | partition | 3.4, 3.6 |
| 3.22 | Def | quotient set A/θ | 3.20 |
| T 3.11 | Thm | equivalence classes form a partition | 3.20, 3.21, 3.22 |
| 3.23 | Def | partial order; poset | 3.13, 3.16, 3.17 |
| 3.24 | Def | comparable / incomparable elements | 3.23 |
| 3.25 | Def | total (linear) order | 3.23, 3.24 |
| 3.26 | Def | cover relation | 3.23 |
| 3.27 | Def | Hasse diagram | 3.26 |
| 3.28 | Def | direct product of posets | 3.23, 3.8 |
| T 3.12 | Thm | product of posets is a poset | 3.28 |
| T 3.13 | Thm | lexicographic order on a product of posets | 3.28, 3.25 |
| 3.29 | Def | minimal/maximal, least/greatest elements; bounds | 3.23 |
| 3.30 | Def | well-ordered poset | 3.25, 3.29 |
| 3.31 | Def | meet and join | 3.29 |
| 3.32 | Def | lattice | 3.31 |
| 3.33 | Def | function (as special relation) | 3.9 |
| 3.34 | Def | set of functions Bᴬ | 3.33 |
| 3.35 | Def | partial function | 3.33 |
| 3.36 | Def | image of a subset | 3.33 |
| 3.37 | Def | image (range) of a function | 3.36 |
| 3.38 | Def | preimage | 3.33 |
| 3.39 | Def | injective / surjective / bijective | 3.33 |
| 3.40 | Def | inverse function | 3.39, 3.11 |
| 3.41 | Def | function composition | 3.33, 3.12 |
| L 3.14 | Lem | associativity of function composition | 3.41, L 3.7 |
| 3.42 | Def | equinumerosity (∼), domination (⪯), countability | 3.39 |
| L 3.15 | Lem | ∼ is an equivalence relation; ⪯ is transitive | 3.42, 3.19 |
| T 3.16 | Thm | Schröder–Bernstein (A⪯B ∧ B⪯A ⟹ A∼B) | 3.42 |
| T 3.17 | Thm | countable ⇔ finite or ∼ ℕ | 3.42 |
| T 3.18 | Thm | {0,1}* is countable | 3.42 |
| T 3.19 | Thm | ℕ×ℕ is countable | 3.42, 3.8 |
| C 3.20 | Cor | product of countable sets is countable | T 3.19 |
| C 3.21 | Cor | ℚ is countable | C 3.20 |
| T 3.22 | Thm | finite tuples over and countable unions of countable sets are countable | C 3.20 |
| 3.43 | Def | {0,1}∞ (semi-infinite binary sequences) | 3.34 |
| T 3.23 | Thm | {0,1}∞ is uncountable (diagonalization) | 3.43, 3.42 |
| 3.44 | Def | computable function ℕ → {0,1} | 3.33 |
| C 3.24 | Cor | uncomputable functions exist | T 3.23, 3.44 |

## Chapter 4 — Number Theory

Sections: 4.1 Introduction · 4.2 Divisors and Division · 4.3 Factorization
into Primes · 4.4 Some Basic Facts About Primes\* · 4.5 Congruences and
Modular Arithmetic · 4.6 Application: Diffie-Hellman (no numbered items)

| Ref | Kind | Concept | Depends on |
|---|---|---|---|
| 4.1 | Def | divisibility (a \| b), divisor, multiple, quotient | — |
| T 4.1 | Thm | Euclid: division with unique quotient and remainder | 4.1 |
| 4.2 | Def | greatest common divisor (via divisibility) | 4.1 |
| 4.3 | Def | gcd(a,b) as the positive gcd; relatively prime | 4.2 |
| L 4.2 | Lem | gcd(m, n−qm) = gcd(m, n) (Euclidean algorithm step) | 4.3, T 4.1 |
| 4.4 | Def | ideal generated by a, b | 4.1 |
| L 4.3 | Lem | (a,b) is a principal ideal (d) | 4.4, T 4.1 |
| L 4.4 | Lem | generator of (a,b) is a gcd | L 4.3, 4.2 |
| C 4.5 | Cor | gcd(a,b) = ua + vb (Bézout) | L 4.3, L 4.4 |
| 4.5 | Def | least common multiple | 4.1 |
| 4.6 | Def | prime, composite | 4.1 |
| T 4.6 | Thm | fundamental theorem of arithmetic | 4.6, L 4.7 |
| L 4.7 | Lem | prime dividing a product divides a factor | 4.6, C 4.5 |
| T 4.8 | Thm | √n irrational unless n is a square \* | T 4.6 |
| T 4.9 | Thm | infinitude of primes \* | 4.6 |
| T 4.10 | Thm | prime gaps are arbitrarily large \* | 4.6 |
| 4.7 | Def | prime counting function π(x) \* | 4.6 |
| T 4.11 | Thm | prime number theorem (asymptotics of π) \* | 4.7 |
| L 4.12 | Lem | composite n has a prime divisor ≤ √n \* | 4.6 |
| 4.8 | Def | congruence modulo m (≡ₘ) | 4.1 |
| L 4.13 | Lem | ≡ₘ is an equivalence relation | 4.8, 3.19 |
| L 4.14 | Lem | ≡ₘ is compatible with + and · | 4.8 |
| C 4.15 | Cor | compatibility extends to integer polynomials | L 4.14 |
| L 4.16 | Lem | properties of the remainder operator Rₘ | 4.8, T 4.1 |
| C 4.17 | Cor | evaluate polynomials mod m via remainders | C 4.15, L 4.16 |
| L 4.18 | Lem | ax ≡ₘ 1 solvable ⇔ gcd(a,m)=1 | 4.8, C 4.5 |
| 4.9 | Def | multiplicative inverse modulo m | L 4.18 |
| T 4.19 | Thm | Chinese remainder theorem | 4.8, 4.9 |

## Chapter 5 — Algebra

Sections: 5.1 Introduction · 5.2 Monoids and Groups · 5.3 The Structure of
Groups · 5.4 Application: RSA (T 5.16 lives here) · 5.5 Rings and Fields ·
5.6 Polynomials over a Field · 5.7 Polynomials as Functions · 5.8 Finite
Fields · 5.9 Application: Error-Correcting Codes

| Ref | Kind | Concept | Depends on |
|---|---|---|---|
| 5.1 | Def | operation on a set; arity | 3.33 |
| 5.2 | Def | algebra ⟨S; Ω⟩ | 5.1 |
| 5.3 | Def | left/right/neutral element | 5.2 |
| L 5.1 | Lem | uniqueness of the neutral element | 5.3 |
| 5.4 | Def | associativity of a binary operation | 5.1 |
| 5.5 | Def | monoid | 5.3, 5.4 |
| 5.6 | Def | left/right/inverse element | 5.3 |
| L 5.2 | Lem | uniqueness of inverses in a monoid | 5.5, 5.6 |
| 5.7 | Def | group (axioms G1–G3) | 5.5, 5.6 |
| 5.8 | Def | commutative (abelian) group | 5.7 |
| L 5.3 | Lem | computation rules in groups (double inverse, cancellation, unique equation solutions) | 5.7 |
| 5.9 | Def | direct product of groups | 5.7, 3.8 |
| L 5.4 | Lem | the direct product is a group | 5.9 |
| 5.10 | Def | group homomorphism; isomorphism | 5.7, 3.33 |
| L 5.5 | Lem | homomorphisms preserve neutral element and inverses | 5.10 |
| 5.11 | Def | subgroup | 5.7, 3.3 |
| 5.12 | Def | order of a group element | 5.7 |
| L 5.6 | Lem | in a finite group every element has finite order | 5.12 |
| 5.13 | Def | order of a group | 5.7, 3.1 |
| 5.14 | Def | subgroup generated by a: ⟨a⟩ | 5.11, 5.12 |
| 5.15 | Def | cyclic group; generator | 5.14 |
| T 5.7 | Thm | cyclic group of order n ≅ ⟨ℤₙ; ⊕⟩ | 5.15, 5.10 |
| T 5.8 | Thm | Lagrange: subgroup order divides group order | 5.11, 5.13, 3.21 |
| C 5.9 | Cor | element order divides group order | T 5.8, 5.12, 5.14 |
| C 5.10 | Cor | a^{\|G\|} = e | C 5.9 |
| C 5.11 | Cor | groups of prime order are cyclic | T 5.8, 5.15 |
| 5.16 | Def | ℤ*ₘ (units modulo m) | 4.3 |
| 5.17 | Def | Euler function φ | 5.16, 3.1 |
| L 5.12 | Lem | φ from the prime factorization | 5.17, T 4.6 |
| T 5.13 | Thm | ⟨ℤ*ₘ; ⊙⟩ is a group | 5.16, 5.7, L 4.18 |
| C 5.14 | Cor | Fermat–Euler: a^{φ(m)} ≡ₘ 1 | T 5.13, C 5.10 |
| T 5.15 | Thm | ℤ*ₘ cyclic ⇔ m ∈ {2, 4, pᵉ, 2pᵉ} | T 5.13, 5.15 |
| T 5.16 | Thm | x ↦ xᵉ bijective when gcd(e,\|G\|)=1; e-th roots (RSA basis) | C 5.10 |
| 5.18 | Def | ring | 5.8, 5.5 |
| L 5.17 | Lem | computation rules in rings (0·a = 0, sign rules) | 5.18 |
| 5.19 | Def | characteristic of a ring | 5.18, 5.12 |
| 5.20 | Def | unit; group of units R* | 5.18 |
| L 5.18 | Lem | R* is a group | 5.20, 5.7 |
| 5.21 | Def | divisibility in a ring | 5.18, 4.1 |
| L 5.19 | Lem | divisibility properties in commutative rings | 5.21 |
| 5.22 | Def | gcd in a ring | 5.21, 4.2 |
| 5.23 | Def | zerodivisor | 5.18 |
| 5.24 | Def | integral domain | 5.23 |
| L 5.20 | Lem | quotients are unique in integral domains | 5.24, 5.21 |
| 5.25 | Def | polynomial over a ring; R[x] | 5.18 |
| T 5.21 | Thm | R[x] is a commutative ring | 5.25 |
| L 5.22 | Lem | D[x] is an integral domain; degrees add | 5.25, 5.24 |
| 5.26 | Def | field | 5.20, 5.24 |
| T 5.23 | Thm | ℤₚ is a field ⇔ p prime | 5.26, L 4.18 |
| T 5.24 | Thm | every field is an integral domain | 5.26, 5.24 |
| 5.27 | Def | monic polynomial | 5.25 |
| 5.28 | Def | irreducible polynomial | 5.25, 5.26 |
| 5.29 | Def | gcd of polynomials | 5.28, 5.22 |
| T 5.25 | Thm | polynomial division with remainder in F[x] | 5.25, 5.26, T 4.1 |
| 5.30 | Def | associates in an integral domain \* | 5.24, 5.20 |
| 5.31 | Def | irreducible element of an integral domain \* | 5.24 |
| L 5.26 | Lem | associates ⇔ mutual divisibility \* | 5.30, 5.21 |
| 5.32 | Def | Euclidean domain \* | 5.24, T 4.1 |
| T 5.27 | Thm | unique factorization in Euclidean domains \* | 5.32, 5.31 |
| L 5.28 | Lem | evaluation is compatible with ring operations | 5.25 |
| 5.33 | Def | root of a polynomial | 5.25, L 5.28 |
| L 5.29 | Lem | α is a root ⇔ (x−α) divides a(x) | 5.33, T 5.25 |
| C 5.30 | Cor | degree-2/3 polynomial irreducible ⇔ no root | L 5.29, 5.28 |
| T 5.31 | Thm | a degree-d polynomial has at most d roots | L 5.29, L 5.22 |
| L 5.32 | Lem | uniqueness of degree-≤d interpolation through d+1 points | T 5.31 |
| L 5.33 | Lem | congruence mod m(x): equivalence with canonical representatives | T 5.25, 3.19, 4.8 |
| 5.34 | Def | the quotient structure F[x]_{m(x)} | L 5.33 |
| L 5.34 | Lem | \|F[x]_{m(x)}\| = q^d | 5.34 |
| L 5.35 | Lem | F[x]_{m(x)} is a ring | 5.34, 5.18 |
| L 5.36 | Lem | invertibility in F[x]_{m(x)} ⇔ gcd with m(x) is 1 | 5.34, 5.29, L 4.18 |
| T 5.37 | Thm | F[x]_{m(x)} is a field ⇔ m(x) irreducible | L 5.35, L 5.36, 5.28 |
| T 5.38 | Thm | irreducible polynomials of every degree over GF(p) exist ⇒ fields of order p^d exist \* | T 5.37 |
| T 5.39 | Thm | finite fields exist exactly at prime-power orders; uniqueness up to isomorphism \* | T 5.38, T 5.23 |
| T 5.40 | Thm | the multiplicative group of a finite field is cyclic \* | 5.26, 5.15 |
| 5.35 | Def | (n,k)-encoding function | 3.39 |
| 5.36 | Def | (n,k) error-correcting code | 5.35 |
| 5.37 | Def | Hamming distance | — |
| 5.38 | Def | minimum distance of a code | 5.36, 5.37 |
| 5.39 | Def | decoding function | 5.35 |
| 5.40 | Def | t-error-correcting decoding function | 5.39, 5.37 |
| T 5.41 | Thm | t-error correction ⇔ dₘᵢₙ ≥ 2t+1 | 5.38, 5.40 |
| T 5.42 | Thm | polynomial-evaluation (Reed–Solomon-type) codes achieve dₘᵢₙ = n−k+1 | L 5.32, 5.36, T 5.37 |

## Chapter 6 — Logic

Sections: 6.1 Introduction · 6.2 Proof Systems · 6.3 Elementary General
Concepts in Logic · 6.4 Logical Calculi · 6.5 Propositional Logic ·
6.6 Predicate Logic · 6.7 Beyond Predicate Logic\* (no numbered items)

This chapter *re-grounds* the informal Chapter 2 notions in a formal
treatment — the ⊨/⊢ distinction lives here (D 6.12 vs. D 6.20). Atlas edges
between the "informal" (ch. 2) and "formal" (ch. 6) versions of the same
concept should be explicit `refines` edges, not identity.

| Ref | Kind | Concept | Depends on |
|---|---|---|---|
| 6.1 | Def | proof system (S, P, τ, φ) | 3.33 |
| 6.2 | Def | soundness of a proof system | 6.1 |
| 6.3 | Def | completeness of a proof system | 6.1 |
| 6.4 | Def | syntax of a logic | — |
| 6.5 | Def | free-symbol function of a formula | 6.4 |
| 6.6 | Def | interpretation | 6.4 |
| 6.7 | Def | suitable interpretation | 6.5, 6.6 |
| 6.8 | Def | semantics: truth value σ(F, A) | 6.7 |
| 6.9 | Def | model; A ⊨ F | 6.8 |
| 6.10 | Def | satisfiable / unsatisfiable (general); ⊥ | 6.9, 2.9 (refines) |
| 6.11 | Def | tautology / valid (general); ⊤ | 6.9, 2.8 (refines) |
| 6.12 | Def | logical consequence F ⊨ G (general) | 6.9, 2.7 (refines) |
| 6.13 | Def | equivalence of formulas (general) | 6.12, 2.6 (refines) |
| 6.14 | Def | notation ⊨ F for tautologies | 6.11 |
| 6.15 | Def | syntax of ¬, ∧, ∨ | 6.4 |
| 6.16 | Def | semantics of ¬, ∧, ∨ | 6.15, 6.8 |
| L 6.1 | Lem | basic equivalences (general form of L 2.1) | 6.13, 6.16 |
| L 6.2 | Lem | tautology ⇔ negation unsatisfiable | 6.10, 6.11 |
| L 6.3 | Lem | consequence ⇔ implication-tautology ⇔ unsatisfiability of M ∪ {¬G} | 6.10, 6.11, 6.12 |
| 6.17 | Def | derivation rule | 6.4 |
| 6.18 | Def | application of a derivation rule | 6.17 |
| 6.19 | Def | logical calculus | 6.17 |
| 6.20 | Def | derivation M ⊢_K G | 6.18, 6.19 |
| 6.21 | Def | correctness of a derivation rule | 6.17, 6.12 |
| 6.22 | Def | soundness of a calculus (completeness treated in §6.4.3) | 6.20, 6.21, 6.12 |
| 6.23 | Def | syntax of propositional logic | 6.4, 6.15, 2.5 (refines) |
| 6.24 | Def | truth assignments as interpretations | 6.23, 6.6 |
| 6.25 | Def | literal | 6.23 |
| 6.26 | Def | conjunctive normal form (CNF) | 6.25 |
| 6.27 | Def | disjunctive normal form (DNF) | 6.25 |
| T 6.4 | Thm | every formula has equivalent CNF and DNF | 6.26, 6.27, 6.13 |
| 6.28 | Def | clause | 6.25 |
| 6.29 | Def | clause set of a CNF formula | 6.26, 6.28 |
| 6.30 | Def | resolvent of two clauses | 6.28 |
| L 6.5 | Lem | soundness of the resolution calculus | 6.30, 6.22 |
| T 6.6 | Thm | resolution refutation-completeness: M unsatisfiable ⇔ K(M) ⊢ ∅ | 6.29, 6.30, 6.10 |
| 6.31 | Def | syntax of predicate logic (variables, function/predicate symbols, terms, formulas) | 6.4 |
| 6.32 | Def | free and bound variables; closed formula | 6.31 |
| 6.33 | Def | substitution F[x/t] | 6.31, 6.32 |
| 6.34 | Def | interpretation (structure) for predicate logic | 6.31, 6.6 |
| 6.35 | Def | suitable structure | 6.34, 6.32 |
| 6.36 | Def | semantics of predicate logic | 6.34, 6.8 |
| L 6.7 | Lem | quantifier equivalences (negation, distribution, scope extension) | 6.36, 6.13 |
| L 6.8 | Lem | replacing a subformula by an equivalent one preserves equivalence | 6.13 |
| L 6.9 | Lem | renaming of bound variables | 6.33, L 6.8 |
| 6.37 | Def | rectified form | 6.32 |
| 6.38 | Def | prenex form | 6.31, 6.37 |
| T 6.10 | Thm | every formula has an equivalent prenex form | 6.38, L 6.7, L 6.9 |
| L 6.11 | Lem | universal instantiation: ∀x F ⊨ F[x/t] | 6.33, 6.36, 6.12 |
| T 6.12 | Thm | the diagonalization tautology ¬∃x∀y (P(y,x) ↔ ¬P(y,y)) | 6.36 |
| C 6.13 | Cor | Russell: {S \| S ∉ S} is not a set | T 6.12 |
| C 6.14 | Cor | {0,1}∞ uncountable (via T 6.12) | T 6.12, 3.43 |
| C 6.15 | Cor | uncomputable functions exist (via T 6.12) | T 6.12, 3.44 |
| C 6.16 | Cor | a concrete uncomputable function (diagonal on programs) | C 6.15 |

---

## Key cross-chapter edges

These are the load-bearing bridges the Atlas must make visible:

- **≡ₘ is an equivalence relation** (L 4.13 ← 3.19): modular arithmetic is the
  first serious payoff of ch. 3.
- **ℤₘ as quotient**: 4.8 + 3.22 → the elements of ℤₘ are equivalence classes.
- **ℤ*ₘ is a group** (T 5.13 ← 5.7, 5.16, L 4.18): number theory feeds algebra.
- **Lagrange → Fermat–Euler → RSA** (T 5.8 → C 5.10 → C 5.14 / T 5.16): the
  script's showcase chain.
- **The clock-model arc**: T 5.23 (ℤₚ field ⇔ p prime, zero divisors when
  composite ← 5.23) is structurally identical to T 5.37 (F[x]_{m(x)} field ⇔
  m(x) irreducible), culminating in T 5.39 (finite fields exactly at
  prime-power orders). L 4.18 and L 5.36 are the same lemma one level apart.
- **Division with remainder** (T 4.1 → T 5.25 → 5.32*): the ℤ ↔ F[x] analogy.
- **Diagonalization three ways**: T 3.23 (sets) and T 6.12 with C 6.13–6.16
  (logic) are the same argument; the Atlas should link them.
- **Ch. 2 → Ch. 6 refinement**: 2.5→6.23, 2.6→6.13, 2.7→6.12, 2.8→6.11,
  2.9→6.10 (marked `refines` above). The ⊨ (D 6.12) vs. ⊢ (D 6.20)
  distinction is the single most important edge pair in the corpus.

## Notes and caveats

- Counts: 152 definitions and ~119 theorems/lemmas/corollaries; the script
  also has 216 numbered examples, which are **not** inventoried here — decide
  separately which to mirror as (paraphrased) Atlas examples
  (see open-questions).
- §4.6 (Diffie-Hellman) and §6.7 contain no numbered items but are natural
  Atlas "application" nodes.
- Section 3.6 (Functions) is unusually dense in definitions (3.33–3.41) with
  few numbered lemmas; most function facts appear as unnumbered text or
  exercises.
- Numbering is from the **HS24 edition**. Concept ids in `src/content/` are
  stable slugs; `scriptRef` carries this numbering and is the only field to
  update if a future edition renumbers.
