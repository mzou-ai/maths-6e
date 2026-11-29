const NBSP = ' ';

/** Écrit un entier avec des espaces insécables entre les classes : 4 253 870. */
export function formatInt(n: number): string {
  const sign = n < 0 ? '-' : '';
  const digits = Math.abs(Math.trunc(n)).toString();
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** Normalise une saisie pour la comparer : sans espaces, virgule décimale. */
export function normalizeAnswer(raw: string): string {
  return raw.replace(/[\s  ]/g, '').replace('.', ',').replace(/^0+(?=\d)/, '');
}

const UNITS = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize',
];
const TENS = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];

function below100(n: number, final = true): string {
  if (n < 17) return UNITS[n];
  if (n < 20) return `dix-${UNITS[n - 10]}`;
  if (n < 70) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    if (u === 0) return TENS[t];
    if (u === 1) return `${TENS[t]} et un`;
    return `${TENS[t]}-${UNITS[u]}`;
  }
  if (n < 80) {
    const r = n - 60;
    return r === 11 ? 'soixante et onze' : `soixante-${below100(r)}`;
  }
  const r = n - 80;
  if (r === 0) return final ? 'quatre-vingts' : 'quatre-vingt';
  return `quatre-vingt-${below100(r)}`;
}

/** 0 à 999 ; `final` indique si le groupe termine le nombre (accord de « cents »). */
function below1000(n: number, final: boolean): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (h === 1) parts.push('cent');
  else if (h > 1) parts.push(r === 0 && final ? `${UNITS[h]} cents` : `${UNITS[h]} cent`);
  if (r > 0) parts.push(below100(r, final));
  return parts.join(' ');
}

/**
 * Écrit un entier en lettres, orthographe traditionnelle (traits d'union sous cent).
 * « mille » est invariable, « million » et « milliard » prennent un s au pluriel.
 */
export function intToFrench(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n >= 1e12) throw new Error(`Hors bornes : ${n}`);
  if (n === 0) return 'zéro';
  const milliards = Math.floor(n / 1e9);
  const millions = Math.floor((n % 1e9) / 1e6);
  const milliers = Math.floor((n % 1e6) / 1e3);
  const reste = n % 1e3;
  const parts: string[] = [];
  if (milliards) parts.push(`${below1000(milliards, true)} milliard${milliards > 1 ? 's' : ''}`);
  if (millions) parts.push(`${below1000(millions, true)} million${millions > 1 ? 's' : ''}`);
  if (milliers) parts.push(milliers === 1 ? 'mille' : `${below1000(milliers, false)} mille`);
  if (reste) parts.push(below1000(reste, true));
  return parts.join(' ');
}
