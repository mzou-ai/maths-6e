import { describe, expect, it } from 'vitest';
import { formatInt, intToFrench, normalizeAnswer } from './format';

describe('intToFrench', () => {
  it.each([
    [0, 'zéro'],
    [17, 'dix-sept'],
    [21, 'vingt et un'],
    [71, 'soixante et onze'],
    [77, 'soixante-dix-sept'],
    [80, 'quatre-vingts'],
    [81, 'quatre-vingt-un'],
    [91, 'quatre-vingt-onze'],
    [100, 'cent'],
    [200, 'deux cents'],
    [201, 'deux cent un'],
    [1000, 'mille'],
    [2000, 'deux mille'],
    [80000, 'quatre-vingt mille'],
    [200000, 'deux cent mille'],
    [1_000_000, 'un million'],
    [3_200_005, 'trois millions deux cent mille cinq'],
    [80_000_000, 'quatre-vingts millions'],
    [200_000_000, 'deux cents millions'],
    [2_000_000_000, 'deux milliards'],
  ])('%i → %s', (n, text) => {
    expect(intToFrench(n)).toBe(text);
  });
});

describe('formatInt', () => {
  it('sépare les classes par des espaces insécables', () => {
    expect(formatInt(4253870)).toBe('4 253 870');
    expect(formatInt(999)).toBe('999');
  });
});

describe('normalizeAnswer', () => {
  it('ignore les espaces et uniformise la virgule', () => {
    expect(normalizeAnswer(' 4 253 870 ')).toBe('4253870');
    expect(normalizeAnswer('3.5')).toBe('3,5');
    expect(normalizeAnswer('007')).toBe('7');
    expect(normalizeAnswer('0,5')).toBe('0,5');
  });
});
