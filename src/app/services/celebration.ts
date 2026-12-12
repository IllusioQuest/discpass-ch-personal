import { Service, signal } from '@angular/core';

/** What is being celebrated; picks the emoji pool. */
export type Mood = 'correct' | 'streak' | 'proof' | 'secret';

export interface Particle {
  readonly char: string;
  /** Flight vector and spin, in px / deg. */
  readonly dx: number;
  readonly dy: number;
  readonly rot: number;
  readonly delay: number;
}

export interface Burst {
  readonly id: number;
  readonly mood: Mood;
  readonly particles: readonly Particle[];
  readonly caption?: string;
}

const POOLS: Record<Mood, readonly string[]> = {
  correct: ['🎉', '✨', '🧠', '💯', '🥳', '👏', '⭐', '🚀', '✅'],
  streak: ['🔥', '🔥', '⚡', '🏆', '✨', '🌶️'],
  proof: ['∎', '∎', '🎉', '✨', '🧠', '🥳'],
  secret: ['∀', '∃', '∅', '∎', 'ℤ', '≡', '⪯', '¬', '🎓', '🦆'],
};
const COUNT: Record<Mood, number> = { correct: 7, streak: 10, proof: 10, secret: 24 };
const LIFETIME_MS = 1800;

/**
 * Small moments of joy: an emoji burst when a checked answer is correct, a
 * proof is finished, or a secret is found. Purely decorative — the verdict
 * itself is always announced as text by the page (and comes from the kernel).
 */
@Service()
export class Celebration {
  private next = 0;
  readonly bursts = signal<readonly Burst[]>([]);

  celebrate(mood: Mood, caption?: string): void {
    const pool = POOLS[mood];
    const n = COUNT[mood];
    const spread = mood === 'secret' ? 1 : 0.55;
    const particles = Array.from({ length: n }, (_, i) => {
      // A fan upwards: angles around −90°, a little random jitter.
      const angle = -Math.PI / 2 + (((i + 0.5) / n - 0.5) * 2 + jitter(0.15)) * spread * Math.PI;
      const dist = (mood === 'secret' ? 260 : 150) * (0.7 + Math.random() * 0.5);
      return {
        char: pool[Math.floor(Math.random() * pool.length)],
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist),
        rot: Math.round(jitter(50)),
        delay: Math.round(Math.random() * 120),
      };
    });
    const burst: Burst = { id: this.next++, mood, particles, caption };
    this.bursts.update((bs) => [...bs.slice(-2), burst]);
    setTimeout(() => this.bursts.update((bs) => bs.filter((b) => b.id !== burst.id)), LIFETIME_MS);
  }
}

const jitter = (amp: number) => (Math.random() * 2 - 1) * amp;
