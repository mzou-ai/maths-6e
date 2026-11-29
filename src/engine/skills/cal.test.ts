import { describe, expect, it } from 'vitest';
import { createRng } from '../rng';
import { normalizeAnswer } from '../format';
import type { Difficulty, Exercise } from '../types';
import { CAL_SKILLS } from './cal';

const DIFFICULTIES: Difficulty[] = [1, 2, 3];
const DRAWS = 1000;

function draws(id: string, d: Difficulty): Exercise[] {
  const skill = CAL_SKILLS.find((s) => s.id === id)!;
  return Array.from({ length: DRAWS }, (_, seed) => skill.generate(createRng(seed * 7919 + d), d));
}

const num = (e: Exercise, k: string) => e.data[k] as number;

/** Recalcule la réponse depuis les données brutes, indépendamment du générateur. */
const ORACLES: Record<string, (e: Exercise) => string> = {
  'CAL-01': (e) => {
    if (e.data.kind === 'sum') return String(num(e, 'a') + num(e, 'b'));
    return String(num(e, 'total') - num(e, 'a'));
  },
  'CAL-02': (e) => {
    if (e.data.kind === 'mul') return String(num(e, 'a') * num(e, 'b'));
    return String(num(e, 'p') / num(e, 'a'));
  },
  'CAL-03': (e) => String(e.data.op === '+' ? num(e, 'n') + num(e, 'k') : num(e, 'n') - num(e, 'k')),
  'CAL-04': (e) => {
    const factor = { double: 2, triple: 3, quadruple: 4, moitié: 2, tiers: 3, quart: 4 }[e.data.rel as string]!;
    const divide = ['moitié', 'tiers', 'quart'].includes(e.data.rel as string);
    if (e.data.gap === 1) return String(divide ? num(e, 'r') * factor : num(e, 'r') / factor);
    return String(divide ? num(e, 'n') / factor : num(e, 'n') * factor);
  },
  'CAL-05': (e) => String(e.data.form === 'plus' ? num(e, 'small') * num(e, 'k') : num(e, 'big') / num(e, 'k')),
  'CAL-06': (e) => {
    if (e.data.mode === 'multiple') return num(e, 'n') % num(e, 'a') === 0 ? 'Oui' : 'Non';
    return String(num(e, 'right'));
  },
  'CAL-07': (e) => {
    if (e.data.mode === 'compare') return num(e, 'a') > num(e, 'b') ? '>' : '<';
    if (e.data.mode === 'digit') return String(Math.floor(num(e, 'n') / 10 ** num(e, 'pos')) % 10);
    return e.expected; // écriture : vérifiée par le test dédié ci-dessous
  },
  'CAL-08': (e) => String(e.data.kind === 'mul' ? num(e, 'n') * num(e, 'm') : num(e, 'm')),
};

describe.each(CAL_SKILLS.map((s) => s.id))('%s', (id) => {
  it.each(DIFFICULTIES)('difficulté %i : réponse juste sur 1 000 tirages', (d) => {
    for (const e of draws(id, d)) {
      expect(e.skillId).toBe(id);
      expect(e.difficulty).toBe(d);
      expect(e.prompt.length).toBeGreaterThan(0);
      expect(e.explanation.length).toBeGreaterThan(0);
      expect(e.prompt).not.toMatch(/NaN|undefined|Infinity/);
      expect(e.explanation).not.toMatch(/NaN|undefined|Infinity/);
      const oracle = ORACLES[id](e);
      if (e.input.kind === 'numpad') {
        expect(normalizeAnswer(e.expected)).toBe(normalizeAnswer(oracle));
        expect(Number(e.expected)).toBeGreaterThanOrEqual(0);
        expect(Number.isInteger(Number(e.expected))).toBe(true);
      } else {
        expect(e.expected).toBe(oracle);
        const { choices } = e.input;
        expect(choices.filter((c) => c === e.expected)).toHaveLength(1);
        expect(new Set(choices).size).toBe(choices.length);
        expect(choices.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('la même graine donne le même exercice', () => {
    const skill = CAL_SKILLS.find((s) => s.id === id)!;
    expect(skill.generate(createRng(42), 2)).toEqual(skill.generate(createRng(42), 2));
  });
});

describe('bornes par difficulté', () => {
  it('CAL-01 difficulté 1 reste sous 20', () => {
    for (const e of draws('CAL-01', 1)) expect(Number(e.expected)).toBeLessThanOrEqual(18);
  });
  it('CAL-01 difficulté 2 : sommes sans retenue', () => {
    for (const e of draws('CAL-01', 2).filter((x) => x.data.kind === 'sum')) {
      expect((num(e, 'a') % 10) + (num(e, 'b') % 10)).toBeLessThan(10);
      expect(Number(e.expected)).toBeLessThan(100);
    }
  });
  it('CAL-02 difficulté 1 ne sort que les tables 2, 3, 4, 5 et 10', () => {
    for (const e of draws('CAL-02', 1)) expect([2, 3, 4, 5, 10]).toContain(num(e, 'a'));
  });
  it('CAL-03 ne donne jamais de résultat négatif', () => {
    for (const d of DIFFICULTIES) for (const e of draws('CAL-03', d)) expect(Number(e.expected)).toBeGreaterThan(0);
  });
  it("CAL-07 difficulté 2 propose quatre écritures, dont celle du nombre", () => {
    for (const e of draws('CAL-07', 2)) {
      expect(e.input.kind).toBe('choice');
      if (e.input.kind === 'choice') expect(e.input.choices).toHaveLength(4);
      expect(normalizeAnswer(e.expected)).toBe(String(e.data.n));
    }
  });
  it('CAL-06 difficulté 1 : un seul choix divisible', () => {
    for (const e of draws('CAL-06', 1)) {
      if (e.input.kind !== 'choice') throw new Error('choix attendu');
      const div = num(e, 'div');
      expect(e.input.choices.filter((c) => Number(c) % div === 0)).toEqual([e.expected]);
    }
  });
  it("CAL-06 difficulté 3 : un seul choix n'est pas diviseur", () => {
    for (const e of draws('CAL-06', 3)) {
      if (e.input.kind !== 'choice') throw new Error('choix attendu');
      const n = num(e, 'n');
      expect(e.input.choices.filter((c) => n % Number(c) !== 0)).toEqual([e.expected]);
    }
  });
});
