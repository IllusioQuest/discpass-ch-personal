/**
 * Paraphrased statements of every numbered definition and result (ADR-0008:
 * paraphrase first). Written in original wording, using the script's
 * notation. Inline math is delimited by `$…$` and rendered with KaTeX.
 *
 * Format: one entry per line, `<concept id> | <statement>`. Kept as a single
 * raw template so LaTeX backslashes need no escaping.
 */
const RAW = String.raw`
def-2.1 | A mathematical statement (proposition) is a claim that is either true or false — never both, never neither.
def-2.2 | Informally, a proof of a statement is a finite chain of simple, easily checkable steps leading from axioms and already proven statements to the statement.
def-2.3 | The two logical values (constants) are "true" and "false", written $1$ and $0$.
def-2.4 | The operators $\neg$, $\wedge$, $\vee$, $\rightarrow$, $\leftrightarrow$ are defined by their truth tables; e.g. $A \rightarrow B$ is false only when $A$ is true and $B$ is false.
def-2.5 | A formula of propositional logic is a well-formed expression built from propositional symbols $A, B, C, \dots$ with logical operators and parentheses.
def-2.6 | Formulas $F$ and $G$ are equivalent, $F \equiv G$, if they define the same function, i.e. they have the same truth value under every truth assignment.
lem-2.1 | Basic laws: $\wedge$ and $\vee$ are idempotent, commutative and associative; absorption $A \wedge (A \vee B) \equiv A$; distributivity in both directions; De Morgan $\neg(A \wedge B) \equiv \neg A \vee \neg B$; double negation $\neg\neg A \equiv A$; and $A \rightarrow B \equiv \neg A \vee B$.
def-2.7 | $G$ is a logical consequence of $F$, written $F \models G$, if every truth assignment that makes $F$ true also makes $G$ true.
def-2.8 | A formula is a tautology (valid), written $\top$, if it is true under every truth assignment.
def-2.9 | A formula is satisfiable if at least one truth assignment makes it true; otherwise it is unsatisfiable ($\bot$).
lem-2.2 | $F$ is a tautology if and only if $\neg F$ is unsatisfiable.
lem-2.3 | For all formulas $F, G$: $F \rightarrow G$ is a tautology if and only if $F \models G$.
def-2.10 | A $k$-ary predicate on a universe $U$ is a function $P : U^k \to \{0,1\}$.
def-2.11 | $\forall x\, P(x)$ is true iff $P(x)$ is true for every $x$ in the universe; $\exists x\, P(x)$ is true iff $P(x)$ is true for at least one $x$.
lem-2.4 | If $F \models G$ (for predicate formulas), then: if $F$ is true for every interpretation, $G$ is also true for every interpretation.
def-2.12 | Composing implications: to prove $S \Rightarrow U$, prove $S \Rightarrow T$ and $T \Rightarrow U$ for a suitable intermediate statement $T$.
lem-2.5 | $(A \rightarrow B) \wedge (B \rightarrow C) \models A \rightarrow C$ — composing implications is sound.
def-2.13 | A direct proof of $S \Rightarrow T$ assumes $S$ and derives $T$.
def-2.14 | An indirect proof of $S \Rightarrow T$ assumes $T$ is false and derives that $S$ is false (proof of the contrapositive).
lem-2.6 | $\neg B \rightarrow \neg A \models A \rightarrow B$ — proving the contrapositive is sound.
def-2.15 | Modus ponens: find a statement $R$, prove $R$, and prove $R \Rightarrow S$; this proves $S$.
lem-2.7 | $A \wedge (A \rightarrow B) \models B$ — modus ponens is sound.
def-2.16 | Case distinction: find statements $R_1, \dots, R_k$ such that at least one always holds, and prove $R_i \Rightarrow S$ for every $i$.
lem-2.8 | $(A_1 \vee \dots \vee A_k) \wedge (A_1 \rightarrow B) \wedge \dots \wedge (A_k \rightarrow B) \models B$ — case distinction is sound.
def-2.17 | Proof by contradiction of $S$: find a statement $T$ known to be false, and prove that $\neg S$ implies $T$.
lem-2.9 | $(\neg A \rightarrow B) \wedge \neg B \models A$ — proof by contradiction is sound.
def-2.18 | An existence proof shows $\exists x\, P_x$. It is constructive if it exhibits a concrete $x$ with $P_x$ true, and non-constructive otherwise.
thm-2.10 | Pigeonhole principle: if a set of $n$ objects is split into $k < n$ subsets, some subset contains at least $\lceil n/k \rceil \ge 2$ objects.
def-2.19 | Proof by counterexample: to disprove $\forall x\, P_x$, exhibit one $a$ for which $P_a$ is false.
thm-2.11 | Induction: if $P(0)$ holds and $P(n) \rightarrow P(n+1)$ holds for all $n \in \mathbb{N}$, then $P(n)$ holds for all $n \in \mathbb{N}$.
def-3.1 | (Informal) The cardinality $|A|$ of a finite set $A$ is its number of elements.
def-3.2 | Two sets are equal iff they have exactly the same elements: $A = B \iff \forall x\,(x \in A \leftrightarrow x \in B)$.
lem-3.1 | For all $a, b$: $\{a\} = \{b\}$ implies $a = b$.
def-3.3 | $A \subseteq B$ if every element of $A$ is also an element of $B$: $\forall x\,(x \in A \rightarrow x \in B)$.
lem-3.2 | $A = B \iff (A \subseteq B) \wedge (B \subseteq A)$ — the standard way to prove set equality.
lem-3.3 | $\subseteq$ is transitive: $A \subseteq B \wedge B \subseteq C \Rightarrow A \subseteq C$.
def-3.4 | $A \cup B = \{x \mid x \in A \vee x \in B\}$ and $A \cap B = \{x \mid x \in A \wedge x \in B\}$; for a set of sets $\mathcal{A}$, $\bigcup \mathcal{A}$ and $\bigcap \mathcal{A}$ are defined analogously.
def-3.5 | The difference $B \setminus A$ consists of the elements of $B$ that are not in $A$.
thm-3.4 | Set algebra: $\cup, \cap$ are idempotent, commutative, associative; absorption $A \cap (A \cup B) = A$; distributivity in both directions; consistency $A \subseteq B \iff A \cap B = A \iff A \cup B = B$.
def-3.6 | A set is empty if it has no elements.
lem-3.5 | There is exactly one empty set, written $\emptyset$ or $\{\}$.
lem-3.6 | $\emptyset \subseteq A$ for every set $A$.
def-3.7 | The power set $\mathcal{P}(A)$ is the set of all subsets of $A$; if $|A| = n$ then $|\mathcal{P}(A)| = 2^n$.
def-3.8 | The Cartesian product is $A \times B = \{(a, b) \mid a \in A \wedge b \in B\}$, the set of ordered pairs.
def-3.9 | A (binary) relation $\rho$ from $A$ to $B$ is a subset of $A \times B$; we write $a \,\rho\, b$ for $(a,b) \in \rho$. If $A = B$, $\rho$ is a relation on $A$.
def-3.10 | The identity relation on $A$ is $\mathrm{id}_A = \{(a, a) \mid a \in A\}$.
def-3.11 | The inverse of $\rho$ (from $A$ to $B$) is $\widehat{\rho} = \{(b, a) \mid (a, b) \in \rho\}$, a relation from $B$ to $A$.
def-3.12 | For $\rho$ from $A$ to $B$ and $\sigma$ from $B$ to $C$: $\rho \circ \sigma = \rho\sigma = \{(a, c) \mid \exists b\,((a,b) \in \rho \wedge (b,c) \in \sigma)\}$ — first $\rho$, then $\sigma$. $\rho^n$ is the $n$-fold composition of $\rho$ with itself.
lem-3.7 | Composition of relations is associative: $\rho \circ (\sigma \circ \phi) = (\rho \circ \sigma) \circ \phi$.
lem-3.8 | The inverse of a composition reverses the order: $\widehat{\rho\sigma} = \widehat{\sigma}\,\widehat{\rho}$.
def-3.13 | $\rho$ on $A$ is reflexive if $a \,\rho\, a$ for all $a \in A$, i.e. $\mathrm{id} \subseteq \rho$.
def-3.14 | $\rho$ on $A$ is irreflexive if $a \not\!\rho\, a$ for all $a \in A$, i.e. $\rho \cap \mathrm{id} = \emptyset$.
def-3.15 | $\rho$ is symmetric if $a \,\rho\, b \leftrightarrow b \,\rho\, a$ for all $a, b$, i.e. $\rho = \widehat{\rho}$.
def-3.16 | $\rho$ is antisymmetric if $a \,\rho\, b \wedge b \,\rho\, a \rightarrow a = b$ for all $a, b$, i.e. $\rho \cap \widehat{\rho} \subseteq \mathrm{id}$.
def-3.17 | $\rho$ is transitive if $a \,\rho\, b \wedge b \,\rho\, c \rightarrow a \,\rho\, c$ for all $a, b, c$.
lem-3.9 | $\rho$ is transitive if and only if $\rho^2 \subseteq \rho$.
def-3.18 | The transitive closure of $\rho$ on $A$ is $\rho^* = \bigcup_{n \in \mathbb{N}\setminus\{0\}} \rho^n$: $a \,\rho^*\, b$ iff there is a walk of length $\ge 1$ from $a$ to $b$ in the graph of $\rho$.
def-3.19 | An equivalence relation is a relation that is reflexive, symmetric and transitive.
def-3.20 | For an equivalence relation $\theta$ on $A$, the equivalence class of $a$ is $[a]_\theta = \{b \in A \mid b \,\theta\, a\}$.
lem-3.10 | The intersection of two equivalence relations on the same set is again an equivalence relation.
def-3.21 | A partition of $A$ is a set of non-empty, pairwise disjoint subsets of $A$ whose union is $A$.
def-3.22 | The quotient set $A/\theta$ is the set of all equivalence classes of $\theta$.
thm-3.11 | For every equivalence relation $\theta$ on $A$, the set $A/\theta$ of equivalence classes is a partition of $A$.
def-3.23 | A partial order on $A$ is a relation that is reflexive, antisymmetric and transitive; written $\preceq$, and $(A; \preceq)$ is a poset.
def-3.24 | In a poset, $a$ and $b$ are comparable if $a \preceq b$ or $b \preceq a$; otherwise incomparable.
def-3.25 | A poset in which every two elements are comparable is totally (linearly) ordered.
def-3.26 | $b$ covers $a$ if $a \prec b$ and there is no $c$ with $a \prec c \prec b$ (where $a \prec b$ means $a \preceq b \wedge a \neq b$).
def-3.27 | The Hasse diagram of a finite poset is the graph with an edge from $a$ up to $b$ whenever $b$ covers $a$; reflexive loops and transitive shortcuts are omitted.
def-3.28 | The direct product of posets $(A;\preceq)$ and $(B;\sqsubseteq)$ orders $A \times B$ componentwise: $(a_1,b_1) \le (a_2,b_2) \iff a_1 \preceq a_2 \wedge b_1 \sqsubseteq b_2$.
thm-3.12 | The direct product of two posets is a poset.
thm-3.13 | The lexicographic order $(a_1,b_1) \le_{\text{lex}} (a_2,b_2) \iff a_1 \prec a_2 \vee (a_1 = a_2 \wedge b_1 \sqsubseteq b_2)$ is a partial order on $A \times B$, and it is total if both orders are total.
def-3.29 | For a poset $(A;\preceq)$ and $S \subseteq A$: minimal/maximal elements (nothing strictly below/above), least/greatest elements (below/above everything), lower/upper bounds of $S$, and the greatest lower bound / least upper bound of $S$ (greatest lower bound = greatest element among all lower bounds).
def-3.30 | A poset is well-ordered if it is totally ordered and every non-empty subset has a least element.
def-3.31 | The meet $a \wedge b$ is the greatest lower bound of $\{a, b\}$ and the join $a \vee b$ is the least upper bound, if they exist.
def-3.32 | A lattice is a poset in which every pair of elements has a meet and a join.
def-3.33 | A function $f : A \to B$ is a relation from $A$ to $B$ that relates every $a \in A$ to exactly one $b \in B$, written $f(a) = b$.
def-3.34 | $B^A$ denotes the set of all functions $A \to B$.
def-3.35 | A partial function $A \to B$ relates every $a \in A$ to at most one element of $B$.
def-3.36 | The image of $S \subseteq A$ under $f$ is $f(S) = \{f(a) \mid a \in S\}$.
def-3.37 | The image (range) of $f$ is $\mathrm{Im}(f) = f(A)$.
def-3.38 | The preimage of $T \subseteq B$ is $f^{-1}(T) = \{a \in A \mid f(a) \in T\}$ — defined for every function, not only bijections.
def-3.39 | $f : A \to B$ is injective if $a \neq b \Rightarrow f(a) \neq f(b)$, surjective if $f(A) = B$, and bijective if both.
def-3.40 | The inverse function $f^{-1}$ of a bijection $f$ is its inverse relation $\widehat{f}$.
def-3.41 | The composition of $f : A \to B$ and $g : B \to C$ is $g \circ f : A \to C$, $(g \circ f)(a) = g(f(a))$ — note the order differs from relation composition.
lem-3.14 | Function composition is associative: $(h \circ g) \circ f = h \circ (g \circ f)$.
def-3.42 | $A \sim B$ (equinumerous) if a bijection $A \to B$ exists; $A \preceq B$ ($B$ dominates $A$) if an injection $A \to B$ exists; $A$ is countable if $A \preceq \mathbb{N}$, and uncountable otherwise.
lem-3.15 | $\sim$ is an equivalence relation; $\preceq$ is transitive; and $A \subseteq B$ implies $A \preceq B$.
thm-3.16 | (Bernstein–Schröder) $A \preceq B \wedge B \preceq A \Rightarrow A \sim B$: injections both ways give a bijection.
thm-3.17 | A set is countable if and only if it is finite or equinumerous to $\mathbb{N}$.
thm-3.18 | The set $\{0,1\}^*$ of finite binary strings is countable.
thm-3.19 | $\mathbb{N} \times \mathbb{N}$ is countable.
cor-3.20 | The Cartesian product of two countable sets is countable.
cor-3.21 | $\mathbb{Q}$ is countable.
thm-3.22 | If $A$ and all $A_i$ are countable: $A^n$ is countable, the countable union $\bigcup_{i \in \mathbb{N}} A_i$ is countable, and the set $A^*$ of finite sequences over $A$ is countable.
def-3.43 | $\{0,1\}^\infty$ is the set of semi-infinite binary sequences, equivalently the functions $\mathbb{N} \to \{0,1\}$.
thm-3.23 | $\{0,1\}^\infty$ is uncountable (Cantor's diagonal argument: flip the $i$-th bit of the $i$-th sequence).
def-3.44 | $f : \mathbb{N} \to \{0,1\}$ is computable if some program computes $f(n)$ for every input $n$.
cor-3.24 | There exist functions $\mathbb{N} \to \{0,1\}$ that are not computable (programs are countable, functions are not).
def-4.1 | $a$ divides $b$, written $a \mid b$, if $b = ac$ for some integer $c$.
thm-4.1 | (Euclid) For all integers $a$ and $d \neq 0$ there are unique $q, r$ with $a = dq + r$ and $0 \le r < |d|$; we write $r = R_d(a)$.
def-4.2 | $d$ is a greatest common divisor of $a$ and $b$ (not both $0$) if $d$ divides both, and every common divisor of $a$ and $b$ divides $d$.
def-4.3 | $\gcd(a, b)$ is the unique positive greatest common divisor; $a$ and $b$ are relatively prime if $\gcd(a, b) = 1$.
lem-4.2 | $\gcd(m, n - qm) = \gcd(m, n)$ for all integers $m, n, q$ — the step of Euclid's algorithm.
def-4.4 | The ideal generated by $a$ and $b$ is $(a, b) = \{ua + vb \mid u, v \in \mathbb{Z}\}$; $(a) = \{ua \mid u \in \mathbb{Z}\}$.
lem-4.3 | For all $a, b \in \mathbb{Z}$ there is a $d$ with $(a, b) = (d)$.
lem-4.4 | If $(a, b) = (d)$, then $d$ is a greatest common divisor of $a$ and $b$.
cor-4.5 | (Bézout) There are $u, v \in \mathbb{Z}$ with $\gcd(a, b) = ua + vb$; they are found with the extended Euclidean algorithm.
def-4.5 | $\mathrm{lcm}(a, b)$ is the common multiple of $a$ and $b$ that divides every common multiple.
def-4.6 | An integer $p > 1$ is prime if its only positive divisors are $1$ and $p$; an integer $> 1$ that is not prime is composite.
thm-4.6 | (Fundamental theorem of arithmetic) Every positive integer is a product of primes, uniquely up to the order of the factors.
lem-4.7 | If a prime $p$ divides $x_1 x_2 \cdots x_n$, then $p$ divides at least one $x_i$.
thm-4.8 | $\sqrt{n}$ is irrational unless $n$ is a perfect square.
thm-4.9 | There are infinitely many primes.
thm-4.10 | Gaps between consecutive primes can be arbitrarily large.
def-4.7 | The prime counting function $\pi(x)$ is the number of primes $\le x$.
thm-4.11 | (Prime number theorem) $\pi(x)$ grows like $x / \ln x$.
lem-4.12 | Every composite $n$ has a prime divisor $\le \sqrt{n}$.
def-4.8 | $a \equiv_m b$ ($a$ congruent to $b$ modulo $m \ge 1$) if $m \mid (a - b)$.
lem-4.13 | For every $m \ge 1$, $\equiv_m$ is an equivalence relation on $\mathbb{Z}$.
lem-4.14 | If $a \equiv_m b$ and $c \equiv_m d$, then $a + c \equiv_m b + d$ and $ac \equiv_m bd$.
cor-4.15 | If $a_i \equiv_m b_i$ for all $i$, then $f(a_1, \dots, a_k) \equiv_m f(b_1, \dots, b_k)$ for every polynomial $f$ with integer coefficients.
lem-4.16 | $a \equiv_m R_m(a)$, and $a \equiv_m b \iff R_m(a) = R_m(b)$.
cor-4.17 | $R_m(f(a_1, \dots, a_k)) = R_m(f(R_m(a_1), \dots, R_m(a_k)))$: reduce intermediate results modulo $m$ whenever convenient.
lem-4.18 | $ax \equiv_m 1$ has a solution $x \in \mathbb{Z}_m$ if and only if $\gcd(a, m) = 1$; the solution is then unique.
def-4.9 | If $\gcd(a, m) = 1$, the unique $x \in \mathbb{Z}_m$ with $ax \equiv_m 1$ is the multiplicative inverse of $a$ modulo $m$, written $a^{-1} \bmod m$.
thm-4.19 | (CRT) For pairwise relatively prime $m_1, \dots, m_r$ with $M = \prod m_i$ and any $a_1, \dots, a_r$, the system $x \equiv_{m_i} a_i$ has exactly one solution $x \in \mathbb{Z}_M$, namely $x = R_M\left(\sum_i a_i M_i N_i\right)$ with $M_i = M/m_i$ and $N_i = M_i^{-1} \bmod m_i$.
def-5.1 | An $n$-ary operation on $S$ is a function $S^n \to S$; $n$ is its arity (constants are $0$-ary operations).
def-5.2 | An algebra $\langle S; \Omega \rangle$ is a set $S$ together with a list $\Omega$ of operations on $S$.
def-5.3 | $e$ is a left neutral element if $e * a = a$ for all $a$, right neutral if $a * e = a$, and neutral if both.
lem-5.1 | If $\langle S; * \rangle$ has a left and a right neutral element, they are equal — so a neutral element is unique.
def-5.4 | A binary operation $*$ is associative if $a * (b * c) = (a * b) * c$ for all $a, b, c$.
def-5.5 | A monoid $\langle M; *, e \rangle$ is an algebra with an associative operation $*$ and a neutral element $e$.
def-5.6 | In $\langle S; *, e \rangle$, $b$ is a left inverse of $a$ if $b * a = e$, a right inverse if $a * b = e$, and an inverse if both.
lem-5.2 | In a monoid, if $a$ has a left and a right inverse, they are equal — so inverses are unique.
def-5.7 | A group $\langle G; *, \widehat{\ }, e \rangle$ satisfies G1: $*$ is associative; G2: $e$ is neutral; G3: every $a$ has an inverse $\widehat{a}$ with $a * \widehat{a} = \widehat{a} * a = e$.
def-5.8 | A group (or monoid) is commutative (abelian) if $a * b = b * a$ for all $a, b$.
lem-5.3 | In every group: $\widehat{\widehat{a}} = a$; $\widehat{a * b} = \widehat{b} * \widehat{a}$; left and right cancellation ($a * b = a * c \Rightarrow b = c$); and $a * x = b$ has the unique solution $x = \widehat{a} * b$.
def-5.9 | The direct product $G_1 \times \dots \times G_n$ of groups uses componentwise operations: $(a_1, \dots, a_n) \star (b_1, \dots, b_n) = (a_1 *_1 b_1, \dots, a_n *_n b_n)$.
lem-5.4 | The direct product of groups is a group (neutral element and inverses componentwise).
def-5.10 | $\psi : G \to H$ is a group homomorphism if $\psi(a * b) = \psi(a) \star \psi(b)$ for all $a, b$; a bijective homomorphism is an isomorphism, and then $G \simeq H$.
lem-5.5 | A homomorphism maps the neutral element to the neutral element, $\psi(e) = e'$, and inverses to inverses, $\psi(\widehat{a}) = \widetilde{\psi(a)}$.
def-5.11 | $H \subseteq G$ is a subgroup if it is closed under all group operations: $a * b \in H$ for $a, b \in H$, $e \in H$, and $\widehat{a} \in H$ for $a \in H$.
def-5.12 | The order $\mathrm{ord}(a)$ of $a$ is the least $m \ge 1$ with $a^m = e$, or $\infty$ if there is none.
lem-5.6 | In a finite group every element has finite order.
def-5.13 | The order of a finite group $G$ is its cardinality $|G|$.
def-5.14 | The group generated by $a$ is $\langle a \rangle = \{a^n \mid n \in \mathbb{Z}\}$; it is a subgroup, and $|\langle a \rangle| = \mathrm{ord}(a)$.
def-5.15 | $G$ is cyclic if $G = \langle g \rangle$ for some $g$, called a generator.
thm-5.7 | Every cyclic group of order $n$ is isomorphic to $\langle \mathbb{Z}_n; \oplus \rangle$ (and hence commutative).
thm-5.8 | (Lagrange) If $H$ is a subgroup of a finite group $G$, then $|H|$ divides $|G|$.
cor-5.9 | In a finite group, the order of every element divides the group order.
cor-5.10 | In a finite group, $a^{|G|} = e$ for every $a$.
cor-5.11 | Every group of prime order is cyclic, and every element except $e$ is a generator.
def-5.16 | $\mathbb{Z}_m^* = \{a \in \mathbb{Z}_m \mid \gcd(a, m) = 1\}$.
def-5.17 | Euler's function is $\varphi(m) = |\mathbb{Z}_m^*|$.
lem-5.12 | If $m = \prod_i p_i^{e_i}$ is the prime factorization, then $\varphi(m) = \prod_i (p_i - 1)\, p_i^{e_i - 1}$.
thm-5.13 | $\langle \mathbb{Z}_m^*; \odot, {}^{-1}, 1 \rangle$ is a group.
cor-5.14 | (Fermat, Euler) For $m \ge 2$ and $\gcd(a, m) = 1$: $a^{\varphi(m)} \equiv_m 1$; in particular $a^{p-1} \equiv_p 1$ for a prime $p \nmid a$.
thm-5.15 | $\mathbb{Z}_m^*$ is cyclic if and only if $m = 2$, $m = 4$, $m = p^e$ or $m = 2p^e$ for an odd prime $p$ and $e \ge 1$.
thm-5.16 | In a finite group $G$, if $\gcd(e, |G|) = 1$ then $x \mapsto x^e$ is a bijection, and the unique $e$-th root of $y$ is $y^d$ with $ed \equiv_{|G|} 1$ — the core of RSA.
def-5.18 | A ring $\langle R; +, -, 0, \cdot, 1 \rangle$: $\langle R; +, -, 0 \rangle$ is a commutative group, $\langle R; \cdot, 1 \rangle$ is a monoid, and $\cdot$ distributes over $+$ from both sides. It is commutative if $\cdot$ is.
lem-5.17 | In every ring: $0a = a0 = 0$; $(-a)b = a(-b) = -(ab)$; $(-a)(-b) = ab$; and if $R$ has more than one element, then $1 \neq 0$.
def-5.19 | The characteristic of a ring is the order of $1$ in $\langle R; + \rangle$ (or $0$ if that order is infinite).
def-5.20 | $u \in R$ is a unit if it has a multiplicative inverse; $R^*$ is the set of units.
lem-5.18 | $\langle R^*; \cdot, {}^{-1}, 1 \rangle$ is a group — the multiplicative group of units.
def-5.21 | In a commutative ring, $a \mid b$ if $b = ac$ for some $c \in R$.
lem-5.19 | In a commutative ring: $a \mid b \wedge b \mid c \Rightarrow a \mid c$; $a \mid b \Rightarrow a \mid bc$; $a \mid b \wedge a \mid c \Rightarrow a \mid (b + c)$.
def-5.22 | $d$ is a greatest common divisor of $a$ and $b$ if it divides both and every common divisor divides $d$.
def-5.23 | $a \neq 0$ is a zerodivisor if $ab = 0$ for some $b \neq 0$.
def-5.24 | An integral domain is a nontrivial commutative ring without zerodivisors.
lem-5.20 | In an integral domain, if $a \neq 0$ and $a \mid b$, the quotient $c$ with $b = ac$ is unique.
def-5.25 | A polynomial over a commutative ring $R$ is a formal expression $a(x) = a_d x^d + \dots + a_1 x + a_0$ with $a_i \in R$; its degree is the largest $i$ with $a_i \neq 0$, and $R[x]$ is the set of all polynomials.
thm-5.21 | For every commutative ring $R$, $R[x]$ is a commutative ring.
lem-5.22 | If $D$ is an integral domain, so is $D[x]$; there $\deg(a(x) b(x)) = \deg(a(x)) + \deg(b(x))$, and the units of $D[x]$ are the constant polynomials that are units of $D$.
def-5.26 | A field is a nontrivial commutative ring in which every nonzero element is a unit.
thm-5.23 | $\mathbb{Z}_p$ is a field if and only if $p$ is prime.
thm-5.24 | Every field is an integral domain.
def-5.27 | A polynomial is monic if its leading coefficient is $1$.
def-5.28 | $a(x) \in F[x]$ of degree $\ge 1$ is irreducible if its only divisors are constant polynomials and constant multiples of $a(x)$.
def-5.29 | The gcd of polynomials $a(x), b(x)$ (not both $0$) is the monic polynomial of largest degree dividing both.
thm-5.25 | Division with remainder in $F[x]$: for $a(x)$ and $b(x) \neq 0$ there are unique $q(x), r(x)$ with $a(x) = b(x) q(x) + r(x)$ and $\deg(r(x)) < \deg(b(x))$; we write $r(x) = R_{b(x)}(a(x))$.
def-5.30 | In an integral domain, $a$ and $b$ are associates, $a \sim b$, if $a = ub$ for a unit $u$.
def-5.31 | In an integral domain, a nonzero non-unit $p$ is irreducible if every factorization $p = ab$ has $a$ or $b$ a unit.
lem-5.26 | $a \sim b \iff a \mid b \wedge b \mid a$.
def-5.32 | A Euclidean domain is an integral domain with a degree function admitting division with remainder.
thm-5.27 | In a Euclidean domain every element factors uniquely into irreducibles (up to order and associates).
lem-5.28 | Evaluation respects the ring operations: if $c(x) = a(x) + b(x)$ then $c(\alpha) = a(\alpha) + b(\alpha)$, and likewise for products.
def-5.33 | $\alpha \in R$ is a root of $a(x)$ if $a(\alpha) = 0$.
lem-5.29 | Over a field $F$, $\alpha$ is a root of $a(x)$ if and only if $(x - \alpha)$ divides $a(x)$.
cor-5.30 | A polynomial of degree $2$ or $3$ over a field is irreducible if and only if it has no root (fails from degree 4 on!).
thm-5.31 | Over a field, a nonzero polynomial of degree $d$ has at most $d$ roots.
lem-5.32 | (Interpolation) A polynomial of degree $\le d$ over a field is uniquely determined by its values at any $d + 1$ distinct points, and for any prescribed $d+1$ values such a polynomial exists (Lagrange interpolation).
lem-5.33 | Congruence modulo $m(x)$ is an equivalence relation on $F[x]$, and each class contains exactly one polynomial of degree $< \deg(m(x))$.
def-5.34 | For $m(x)$ of degree $d$, $F[x]_{m(x)} = \{a(x) \in F[x] \mid \deg(a(x)) < d\}$ with addition and multiplication modulo $m(x)$.
lem-5.34 | If $|F| = q$ and $\deg(m(x)) = d$, then $|F[x]_{m(x)}| = q^d$.
lem-5.35 | $F[x]_{m(x)}$ is a ring with respect to addition and multiplication modulo $m(x)$.
lem-5.36 | $a(x) b(x) \equiv_{m(x)} 1$ has a solution $b(x) \in F[x]_{m(x)}$ if and only if $\gcd(a(x), m(x)) = 1$; it is then unique.
thm-5.37 | $F[x]_{m(x)}$ is a field if and only if $m(x)$ is irreducible.
thm-5.38 | For every prime $p$ and $d \ge 1$ there is an irreducible polynomial of degree $d$ over $\mathbb{Z}_p$, hence a field with $p^d$ elements.
thm-5.39 | A finite field with $q$ elements exists if and only if $q$ is a prime power; it is unique up to isomorphism and denoted $\mathrm{GF}(q)$.
thm-5.40 | The multiplicative group of every finite field is cyclic.
def-5.35 | An $(n, k)$-encoding function over alphabet $\mathcal{A}$ is an injective function $E : \mathcal{A}^k \to \mathcal{A}^n$.
def-5.36 | An $(n, k)$ error-correcting code over $\mathcal{A}$ with $|\mathcal{A}| = q$ is a subset $\mathcal{C} \subseteq \mathcal{A}^n$ with $q^k$ codewords (the image of an encoding function).
def-5.37 | The Hamming distance between two strings of equal length is the number of positions in which they differ.
def-5.38 | The minimum distance $d_{\min}(\mathcal{C})$ of a code is the smallest Hamming distance between two distinct codewords.
def-5.39 | A decoding function for an $(n,k)$-encoding function is any function $D : \mathcal{A}^n \to \mathcal{A}^k$.
def-5.40 | $D$ is $t$-error correcting for $E$ if $D(r) = a$ for every $a$ and every $r$ within Hamming distance $t$ of $E(a)$.
thm-5.41 | A code with minimum distance $d$ is $t$-error correcting if and only if $d \ge 2t + 1$.
thm-5.42 | For distinct $\alpha_0, \dots, \alpha_{n-1} \in \mathrm{GF}(q)$, encoding $(a_0, \dots, a_{k-1})$ as the evaluations of $a(x) = a_{k-1}x^{k-1} + \dots + a_0$ at the $\alpha_i$ yields a code with minimum distance $n - k + 1$.
def-6.1 | A proof system is a quadruple $\Pi = (\mathcal{S}, \mathcal{P}, \tau, \phi)$: statements $\mathcal{S}$, proofs $\mathcal{P}$, a truth function $\tau : \mathcal{S} \to \{0,1\}$ and a verification function $\phi : \mathcal{S} \times \mathcal{P} \to \{0,1\}$.
def-6.2 | $\Pi$ is sound if no false statement has a proof: $\phi(s, p) = 1 \Rightarrow \tau(s) = 1$ for all $s, p$.
def-6.3 | $\Pi$ is complete if every true statement has a proof: for all $s$ with $\tau(s) = 1$ there is $p$ with $\phi(s, p) = 1$.
def-6.4 | The syntax of a logic fixes an alphabet $\Lambda$ and which strings over it are formulas.
def-6.5 | The semantics assigns to each formula $F$ the set $\mathrm{free}(F)$ of symbols occurring free in $F$.
def-6.6 | An interpretation fixes a set of symbols, a domain of possible values for each, and assigns each symbol a value in its domain.
def-6.7 | An interpretation is suitable for $F$ if it assigns a value to every symbol in $\mathrm{free}(F)$.
def-6.8 | The semantics assigns a truth value $\mathcal{A}(F) \in \{0,1\}$ to every formula $F$ and interpretation $\mathcal{A}$ suitable for it.
def-6.9 | A suitable interpretation $\mathcal{A}$ with $\mathcal{A}(F) = 1$ is a model for $F$, written $\mathcal{A} \models F$.
def-6.10 | $F$ (or a set $M$ of formulas) is satisfiable if it has a model, and unsatisfiable ($\bot$) otherwise.
def-6.11 | $F$ is a tautology (valid), $\top$, if it is true for every suitable interpretation.
def-6.12 | $G$ is a logical consequence of $F$ (or of a set $M$), written $F \models G$, if every interpretation suitable for both that is a model for $F$ is also a model for $G$.
def-6.13 | $F \equiv G$ if every interpretation suitable for both gives them the same truth value.
def-6.14 | $\models F$ is shorthand for "$F$ is a tautology".
def-6.15 | If $F$ and $G$ are formulas, so are $\neg F$, $(F \wedge G)$ and $(F \vee G)$.
def-6.16 | $\mathcal{A}(\neg F) = 1 - \mathcal{A}(F)$; $\mathcal{A}((F \wedge G)) = 1$ iff both are true; $\mathcal{A}((F \vee G)) = 1$ iff at least one is true. $F \rightarrow G$ abbreviates $\neg F \vee G$.
lem-6.1 | General equivalence laws: idempotence, commutativity, associativity, absorption, distributivity, De Morgan, double negation, $F \vee \neg F \equiv \top$, $F \wedge \neg F \equiv \bot$, and the rules for $\top$ and $\bot$.
lem-6.2 | $F$ is a tautology if and only if $\neg F$ is unsatisfiable.
lem-6.3 | Equivalent: (i) $\{F_1, \dots, F_k\} \models G$; (ii) $(F_1 \wedge \dots \wedge F_k) \rightarrow G$ is a tautology; (iii) $\{F_1, \dots, F_k, \neg G\}$ is unsatisfiable.
def-6.17 | A derivation rule $\{F_1, \dots, F_k\} \vdash_R G$ says that $G$ may be derived from the premises $F_1, \dots, F_k$.
def-6.18 | Applying rule $R$ to a set $M$: if all premises of an instance of $R$ are in $M$, add the conclusion to $M$.
def-6.19 | A logical calculus $K$ is a finite set of derivation rules.
def-6.20 | A derivation of $G$ from $M$ in $K$ is a finite sequence of rule applications ending in $G$; we write $M \vdash_K G$.
def-6.21 | A derivation rule is correct if its conclusion is always a logical consequence of its premises: $M \vdash_R F \Rightarrow M \models F$.
def-6.22 | A calculus is sound if $M \vdash_K F$ implies $M \models F$, and complete if $M \models F$ implies $M \vdash_K F$ (for all $M$ and $F$).
def-6.23 | Syntax of propositional logic: atomic formulas $A_i$ (and $\bot$, $\top$); if $F, G$ are formulas, so are $\neg F$, $(F \wedge G)$, $(F \vee G)$.
def-6.24 | An interpretation (truth assignment) assigns $0$ or $1$ to the atomic formulas; it extends to all formulas via the semantics of $\neg, \wedge, \vee$.
def-6.25 | A literal is an atomic formula $A$ or its negation $\neg A$.
def-6.26 | $F$ is in conjunctive normal form (CNF) if it is a conjunction of disjunctions of literals: $(L_{11} \vee \dots \vee L_{1m_1}) \wedge \dots \wedge (L_{n1} \vee \dots \vee L_{nm_n})$.
def-6.27 | $F$ is in disjunctive normal form (DNF) if it is a disjunction of conjunctions of literals.
thm-6.4 | Every formula is equivalent to a formula in CNF and to one in DNF (read them off the function table: DNF from the 1-rows, CNF from the 0-rows).
def-6.28 | A clause is a set of literals; the empty clause $\emptyset$ is unsatisfiable.
def-6.29 | The clause set $\mathcal{K}(F)$ of a CNF formula has one clause per disjunction; for a set $M$ of formulas, $\mathcal{K}(M)$ is the union over the CNFs of its formulas.
def-6.30 | $K$ is a resolvent of $K_1$ and $K_2$ if for some literal $L$ with $L \in K_1$ and $\neg L \in K_2$: $K = (K_1 \setminus \{L\}) \cup (K_2 \setminus \{\neg L\})$. Only one literal pair is eliminated per step.
lem-6.5 | The resolution calculus is sound: $\mathcal{K} \vdash_{\mathrm{Res}} K$ implies $\mathcal{K} \models K$.
thm-6.6 | A set $M$ of formulas is unsatisfiable if and only if $\mathcal{K}(M) \vdash_{\mathrm{Res}} \emptyset$. To show $M \models G$, derive $\emptyset$ from $\mathcal{K}(M \cup \{\neg G\})$.
def-6.31 | Syntax of predicate logic: variables $x_i$, function symbols $f_i^{(k)}$, predicate symbols $P_i^{(k)}$; terms are variables or $f(t_1, \dots, t_k)$; formulas are $P(t_1, \dots, t_k)$, $\neg F$, $(F \wedge G)$, $(F \vee G)$, $\forall x\, F$, $\exists x\, F$.
def-6.32 | An occurrence of $x$ is bound if it lies within a subformula $\forall x\, G$ or $\exists x\, G$, and free otherwise; a formula without free variables is closed.
def-6.33 | $F[x/t]$ is the formula obtained by replacing every free occurrence of $x$ in $F$ by the term $t$.
def-6.34 | An interpretation (structure) $\mathcal{A} = (U, \phi, \psi, \xi)$ has a non-empty universe $U$ and assigns functions on $U$ to function symbols ($\phi$), predicates on $U$ to predicate symbols ($\psi$) and elements of $U$ to variables ($\xi$).
def-6.35 | A structure is suitable for $F$ if it defines all function and predicate symbols and all free variables occurring in $F$.
def-6.36 | Semantics: terms evaluate to elements of $U$; $\mathcal{A}(\forall x\, F) = 1$ iff $\mathcal{A}_{[x \to u]}(F) = 1$ for all $u \in U$, and $\mathcal{A}(\exists x\, F) = 1$ iff this holds for some $u \in U$.
lem-6.7 | Quantifier laws: $\neg\forall x F \equiv \exists x \neg F$; $\neg\exists x F \equiv \forall x \neg F$; $(\forall x F) \wedge (\forall x G) \equiv \forall x (F \wedge G)$; $(\exists x F) \vee (\exists x G) \equiv \exists x (F \vee G)$; quantifiers of the same kind commute; and if $x$ does not occur free in $H$: $(\forall x F) \wedge H \equiv \forall x (F \wedge H)$, $(\forall x F) \vee H \equiv \forall x (F \vee H)$, and likewise for $\exists$.
lem-6.8 | Replacing a subformula by an equivalent formula yields an equivalent formula.
lem-6.9 | Bound variables may be renamed: if $y$ does not occur in $G$, then $\forall x\, G \equiv \forall y\, G[x/y]$ and $\exists x\, G \equiv \exists y\, G[x/y]$.
def-6.37 | A formula is rectified if no variable occurs both bound and free, and no variable is quantified more than once.
def-6.38 | A formula is in prenex form if it is $Q_1 x_1 \cdots Q_n x_n\, G$ with quantifiers $Q_i \in \{\forall, \exists\}$ and a quantifier-free $G$.
thm-6.10 | Every formula has an equivalent formula in prenex form (rectify first, then pull quantifiers outward with the laws of Lemma 6.7).
lem-6.11 | Universal instantiation: $\forall x\, F \models F[x/t]$ for every term $t$.
thm-6.12 | $\neg \exists x \forall y\, (P(y, x) \leftrightarrow \neg P(y, y))$ is a tautology — the logical core of every diagonal argument.
cor-6.13 | (Russell) There is no set containing exactly the sets that do not contain themselves: $\{S \mid S \notin S\}$ is not a set.
cor-6.14 | $\{0,1\}^\infty$ is uncountable — Cantor's argument as an instance of Theorem 6.12.
cor-6.15 | There are uncomputable functions $\mathbb{N} \to \{0,1\}$ — again an instance of Theorem 6.12.
cor-6.16 | The function that assigns to each $y$ the complement of what program $y$ outputs on input $y$ is uncomputable.
`;

function parse(raw: string): ReadonlyMap<string, string> {
  const map = new Map<string, string>();
  for (const line of raw.split('\n')) {
    const separator = line.indexOf(' | ');
    if (separator > 0) {
      map.set(line.slice(0, separator).trim(), line.slice(separator + 3).trim());
    }
  }
  return map;
}

/** Concept id → paraphrased statement with `$…$` inline math. */
export const STATEMENTS: ReadonlyMap<string, string> = parse(RAW);
