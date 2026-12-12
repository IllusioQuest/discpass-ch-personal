import { Component, computed, signal } from '@angular/core';
import { minimumDistance, poly as P, type Poly } from '@kernel/algebra';
import { isPrime } from '@kernel/number-theory';
import { MathTex } from '../../../ui/math/math';

@Component({
  selector: 'app-fields-lab',
  imports: [MathTex],
  templateUrl: './fields-lab.html',
})
export class FieldsLab {
  protected readonly pText = signal('3');
  protected readonly aText = signal('x^4 + x + 2');
  protected readonly bText = signal('x^2 + 1');
  protected readonly mText = signal('x^2 + x + 2');
  protected readonly codeText = signal('00000, 11100, 00111, 11011');
  protected readonly tex = P.toTex;

  protected readonly p = computed(() => {
    const v = Number(this.pText());
    return Number.isInteger(v) && v >= 2 && v <= 31 && isPrime(v) ? v : undefined;
  });
  private parse(text: string): Poly | undefined {
    const p = this.p();
    return p === undefined ? undefined : P.parsePoly(text, p);
  }
  protected readonly a = computed(() => this.parse(this.aText()));
  protected readonly b = computed(() => this.parse(this.bText()));
  protected readonly m = computed(() => this.parse(this.mText()));

  protected readonly arithmetic = computed(() => {
    const p = this.p();
    const a = this.a();
    const b = this.b();
    if (p === undefined || !a || !b) return undefined;
    const div = P.isZero(b) ? undefined : P.divmod(a, b, p);
    const eg = P.isZero(a) && P.isZero(b) ? undefined : P.extendedGcdPoly(a, b, p);
    const fa = P.factorPoly(a, p);
    return {
      sum: P.add(a, b, p),
      product: P.mul(a, b, p),
      div,
      gcd: eg,
      roots: P.roots(a, p),
      factorTex: P.isZero(a)
        ? '0'
        : `${fa.unit === 1 ? '' : fa.unit + ' \\cdot '}${fa.factors.map((f) => `(${P.toTex(f)})`).join('') || '1'}`,
      irreducible: P.isIrreducible(a, p),
      degree: P.degree(a),
    };
  });

  protected readonly quotient = computed(() => {
    const p = this.p();
    const m = this.m();
    const a = this.a();
    if (p === undefined || !m || P.degree(m) < 1) return undefined;
    const d = P.degree(m);
    const size = p ** d;
    const field = P.isIrreducible(m, p);
    const witness = field ? undefined : P.nontrivialFactor(m, p);
    const reduced = a ? P.divmod(a, m, p).r : undefined;
    const inverse = reduced && !P.isZero(reduced) ? P.inverseMod(reduced, m, p) : undefined;
    let order: number | undefined;
    if (reduced && inverse && size <= 2000) {
      let x = reduced;
      for (let k = 1; k < size; k++) {
        if (P.equals(x, [1])) {
          order = k;
          break;
        }
        x = P.mulMod(x, reduced, m, p);
      }
    }
    const elements = size <= 64 ? P.quotientElements(m, p) : [];
    const units = elements.filter((e) => !P.isZero(e) && P.inverseMod(e, m, p) !== undefined);
    const zeroDivisors = elements.filter(
      (e) => !P.isZero(e) && P.inverseMod(e, m, p) === undefined,
    );
    return {
      d,
      size,
      field,
      witness,
      reduced,
      inverse,
      order,
      elements,
      units,
      zeroDivisors,
      unitCount: field ? size - 1 : undefined,
    };
  });

  protected readonly code = computed(() => {
    const words = this.codeText()
      .split(/[\s,;]+/)
      .filter(Boolean);
    if (words.length < 2 || words.some((w) => w.length !== words[0].length)) return undefined;
    const md = minimumDistance(words);
    return md
      ? { ...md, t: Math.floor((md.d - 1) / 2), count: words.length, n: words[0].length }
      : undefined;
  });

  protected list(xs: readonly Poly[]): string {
    return xs.map((x) => P.toTex(x)).join(',\\ ');
  }
}
