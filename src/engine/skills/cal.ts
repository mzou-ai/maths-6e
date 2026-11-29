import type { Rng } from '../rng';
import type { Difficulty, Exercise, Skill, SkillId } from '../types';
import { formatInt as f, intToFrench } from '../format';

const numpad = { kind: 'numpad' } as const;

function ex(
  skillId: SkillId,
  difficulty: Difficulty,
  prompt: string,
  expected: number | string,
  explanation: string,
  data: Exercise['data'],
  choices?: string[],
): Exercise {
  return {
    skillId,
    difficulty,
    prompt,
    expected: typeof expected === 'number' ? String(expected) : expected,
    input: choices ? { kind: 'choice', choices } : numpad,
    explanation,
    data,
  };
}

/** Choix mélangés : la bonne réponse et des distracteurs distincts. */
function choicesWith(rng: Rng, right: string, distractors: string[], count = 4): string[] {
  const unique = [...new Set(distractors.filter((d) => d !== right))];
  return rng.shuffle([right, ...rng.shuffle(unique).slice(0, count - 1)]);
}

// CAL-01 : tables d'addition, compléments à 10 et à 100
const cal01: Skill = {
  id: 'CAL-01',
  domain: 'CAL',
  label: "Tables d'addition et compléments à 10 et à 100",
  prerequisites: [],
  chrono: true,
  generate(rng, d) {
    const kind = rng.pick(d === 1 ? ['sum', 'c10'] : d === 2 ? ['sum', 'c100'] : ['sum', 'c100', 'gap']);
    if (kind === 'c10') {
      const a = rng.int(1, 9);
      return ex('CAL-01', d, `${a} + ? = 10`, 10 - a, `${a} + ${10 - a} = 10.`, { kind, a, total: 10 });
    }
    if (kind === 'c100') {
      const a = d === 2 ? rng.int(1, 19) * 5 : rng.int(1, 99);
      return ex('CAL-01', d, `${a} + ? = 100`, 100 - a,
        `De ${a} à 100, il manque ${100 - a} : ${a} + ${100 - a} = 100.`, { kind, a, total: 100 });
    }
    if (kind === 'gap') {
      const a = rng.int(12, 89);
      const b = rng.int(11, 99 - a + 10);
      return ex('CAL-01', d, `${a} + ? = ${a + b}`, b, `${a + b} − ${a} = ${b}.`, { kind, a, total: a + b });
    }
    // somme : sans retenue en difficulté 2, avec retenue possible en 3
    let a: number;
    let b: number;
    if (d === 1) {
      a = rng.int(2, 9);
      b = rng.int(2, 9);
    } else if (d === 2) {
      a = rng.int(1, 8) * 10 + rng.int(0, 4);
      b = rng.int(1, 8 - Math.floor(a / 10) + 1) * 10 + rng.int(0, 5);
    } else {
      a = rng.int(15, 79);
      b = rng.int(15, 99 - a + 15);
    }
    return ex('CAL-01', d, `${a} + ${b} = ?`, a + b, `${a} + ${b} = ${a + b}.`, { kind: 'sum', a, b });
  },
};

// CAL-02 : tables de multiplication, directes et à trous
const cal02: Skill = {
  id: 'CAL-02',
  domain: 'CAL',
  label: 'Tables de multiplication',
  prerequisites: [],
  chrono: true,
  generate(rng, d) {
    const table = d === 1 ? rng.pick([2, 3, 4, 5, 10]) : rng.int(2, 9);
    const other = rng.int(2, d === 1 ? 10 : 9);
    const p = table * other;
    if (d === 3 && rng.chance(0.6)) {
      if (rng.chance(0.5)) {
        return ex('CAL-02', d, `${table} × ? = ${p}`, other,
          `Dans la table de ${table} : ${table} × ${other} = ${p}.`, { kind: 'gap', a: table, p });
      }
      return ex('CAL-02', d, `${p} ÷ ${table} = ?`, other,
        `${table} × ${other} = ${p}, donc ${p} ÷ ${table} = ${other}.`, { kind: 'div', a: table, p });
    }
    return ex('CAL-02', d, `${table} × ${other} = ?`, p, `${table} × ${other} = ${p}.`, { kind: 'mul', a: table, b: other });
  },
};

// CAL-03 : ajouter ou soustraire 9, 19, 99…
const cal03: Skill = {
  id: 'CAL-03',
  domain: 'CAL',
  label: 'Ajouter ou soustraire 9, 19, 99…',
  prerequisites: ['CAL-01'],
  chrono: true,
  generate(rng, d) {
    const k = d === 1 ? 9 : d === 2 ? rng.pick([19, 29, 39]) : rng.pick([99, 199, 98]);
    const round = k + (k % 10 === 9 ? 1 : 2);
    const n = d === 3 ? rng.int(210, 899) : rng.int(k + 11, 89 + (d === 2 ? 60 : 0));
    const plus = rng.chance(0.5);
    const r = plus ? n + k : n - k;
    const fix = round - k;
    const explanation = plus
      ? `Ajouter ${k}, c'est ajouter ${round} puis enlever ${fix} : ${n} + ${round} = ${n + round}, puis ${n + round} − ${fix} = ${r}.`
      : `Enlever ${k}, c'est enlever ${round} puis rajouter ${fix} : ${n} − ${round} = ${n - round}, puis ${n - round} + ${fix} = ${r}.`;
    return ex('CAL-03', d, `${n} ${plus ? '+' : '−'} ${k} = ?`, r, explanation, { n, k, op: plus ? '+' : '-' });
  },
};

// CAL-04 : double, triple, moitié, tiers, quart
const RELATIONS = {
  double: { factor: 2, divide: false },
  triple: { factor: 3, divide: false },
  quadruple: { factor: 4, divide: false },
  moitié: { factor: 2, divide: true },
  tiers: { factor: 3, divide: true },
  quart: { factor: 4, divide: true },
} as const;
type Relation = keyof typeof RELATIONS;

const cal04: Skill = {
  id: 'CAL-04',
  domain: 'CAL',
  label: 'Double, triple, moitié, tiers, quart',
  prerequisites: ['CAL-02'],
  chrono: true,
  generate(rng, d) {
    const rel: Relation = rng.pick(
      d === 1 ? (['double', 'moitié'] as const) : (['double', 'triple', 'quadruple', 'moitié', 'tiers', 'quart'] as const),
    );
    const { factor, divide } = RELATIONS[rel];
    const base = d === 1 ? rng.int(2, 25) : d === 2 ? rng.int(3, 30) : rng.int(11, 60);
    // pour une division, on part du résultat pour tomber juste
    const n = divide ? base * factor : base;
    const r = divide ? base : base * factor;
    const article = rel === 'moitié' ? 'la' : 'le';
    if (d === 3 && rng.chance(0.5)) {
      // à trous : « le double de ? est 84 »
      return ex('CAL-04', d, `${article === 'la' ? 'La' : 'Le'} ${rel} de ? est ${r}.`, n,
        divide ? `${r} × ${factor} = ${n}.` : `${r} ÷ ${factor} = ${n}.`, { rel, n, r, gap: 1 });
    }
    return ex('CAL-04', d, `${article === 'la' ? 'La' : 'Le'} ${rel} de ${n} ?`, r,
      divide ? `${n} ÷ ${factor} = ${r}.` : `${n} × ${factor} = ${r}.`, { rel, n, r, gap: 0 });
  },
};

// CAL-05 : « fois plus », « fois moins »
const NAMES = ['Léa', 'Tom', 'Inès', 'Hugo', 'Jade', 'Nathan', 'Zoé', 'Adam'];
const THINGS = ['billes', 'cartes', 'images', 'perles', 'timbres', 'coquillages'];

const cal05: Skill = {
  id: 'CAL-05',
  domain: 'CAL',
  label: '« Fois plus », « fois moins »',
  prerequisites: ['CAL-02'],
  chrono: false,
  generate(rng, d) {
    const [p1, p2] = rng.shuffle(NAMES);
    const thing = rng.pick(THINGS);
    const k = rng.int(2, d === 1 ? 5 : 9);
    const small = rng.int(2, d === 1 ? 10 : 12);
    const big = small * k;
    const form = d === 1 ? 'plus' : d === 2 ? rng.pick(['plus', 'moins']) : rng.pick(['plus', 'moins', 'inverse']);
    if (form === 'plus') {
      return ex('CAL-05', d, `${p1} a ${small} ${thing}. ${p2} en a ${k} fois plus. Combien de ${thing} a ${p2} ?`,
        big, `${k} fois plus, c'est multiplier par ${k} : ${small} × ${k} = ${big}.`, { form, small, k, big });
    }
    if (form === 'moins') {
      return ex('CAL-05', d, `${p1} a ${big} ${thing}. ${p2} en a ${k} fois moins. Combien de ${thing} a ${p2} ?`,
        small, `${k} fois moins, c'est diviser par ${k} : ${big} ÷ ${k} = ${small}.`, { form, small, k, big });
    }
    // piège classique : le mot « plus » cache une division
    return ex('CAL-05', d,
      `${p1} a ${big} ${thing}. C'est ${k} fois plus que ${p2}. Combien de ${thing} a ${p2} ?`,
      small, `${p1} en a ${k} fois plus que ${p2}, donc ${p2} en a ${k} fois moins : ${big} ÷ ${k} = ${small}.`,
      { form, small, k, big });
  },
};

// CAL-06 : multiples, diviseurs, divisibilité par 2, 5 et 10
const cal06: Skill = {
  id: 'CAL-06',
  domain: 'CAL',
  label: 'Multiples, diviseurs, divisibilité par 2, 5 et 10',
  prerequisites: ['CAL-02'],
  chrono: false,
  generate(rng, d) {
    if (d === 1) {
      const div = rng.pick([2, 5, 10]);
      const rule = { 2: 'son chiffre des unités est 0, 2, 4, 6 ou 8', 5: 'son chiffre des unités est 0 ou 5', 10: 'son chiffre des unités est 0' }[div];
      const right = rng.int(3, 99) * div;
      const wrong: string[] = [];
      while (wrong.length < 3) {
        const w = rng.int(11, 999);
        if (w % div !== 0) wrong.push(String(w));
      }
      return ex('CAL-06', d, `Quel nombre est divisible par ${div} ?`, String(right),
        `${right} est divisible par ${div} car ${rule}.`, { mode: 'divisible', div, right },
        choicesWith(rng, String(right), wrong));
    }
    if (d === 2) {
      const a = rng.int(3, 9);
      const yes = rng.chance(0.5);
      const n = yes ? a * rng.int(3, 12) : a * rng.int(3, 11) + rng.int(1, a - 1);
      return ex('CAL-06', d, `${n} est-il un multiple de ${a} ?`, yes ? 'Oui' : 'Non',
        yes ? `Oui : ${a} × ${n / a} = ${n}.` : `Non : ${n} n'est pas dans la table de ${a} (${a} × ${Math.floor(n / a)} = ${a * Math.floor(n / a)}).`,
        { mode: 'multiple', a, n }, ['Oui', 'Non']);
    }
    const n = rng.pick([12, 18, 20, 24, 30, 36, 40, 48, 60, 72]);
    const divisors = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0 && x > 1 && x < n);
    const right = rng.pick(Array.from({ length: n - 2 }, (_, i) => i + 2).filter((x) => n % x !== 0 && x < 13));
    const shown = rng.shuffle(divisors).slice(0, 3).map(String);
    return ex('CAL-06', d, `Lequel n'est pas un diviseur de ${n} ?`, String(right),
      `${n} ÷ ${right} ne tombe pas juste, alors que ${shown.join(', ')} divisent ${n}.`,
      { mode: 'notDivisor', n, right }, rng.shuffle([String(right), ...shown]));
  },
};

// CAL-07 : grands nombres entiers
function digitName(pos: number): string {
  return ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille', 'centaines de mille',
    'unités de million', 'dizaines de million', 'centaines de million', 'unités de milliard'][pos];
}

const cal07: Skill = {
  id: 'CAL-07',
  domain: 'CAL',
  label: 'Grands nombres entiers',
  prerequisites: [],
  chrono: false,
  generate(rng, d) {
    if (d === 1) {
      const a = rng.int(10_000, 999_999);
      let b = a;
      // un seul chiffre change, pour forcer la lecture classe par classe
      while (b === a) {
        const pos = rng.int(0, String(a).length - 2);
        const p = 10 ** pos;
        const digit = Math.floor(a / p) % 10;
        b = a - digit * p + rng.int(0, 9) * p;
      }
      const right = a > b ? '>' : '<';
      const sa = String(a);
      const sb = String(b);
      const i = [...sa].findIndex((ch, k) => ch !== sb[k]);
      const rank = digitName(sa.length - 1 - i);
      const e = ex('CAL-07', d, `${f(a)} … ${f(b)}`, right,
        `Même nombre de chiffres : on compare de gauche à droite. Le premier chiffre différent est celui des ${rank} : ${sa[i]} ${right} ${sb[i]}, donc ${f(a)} ${right} ${f(b)}.`,
        { mode: 'compare', a, b }, ['<', '>']);
      return { ...e, instruction: 'Choisis le bon signe' };
    }
    if (d === 2) {
      const n = rng.int(1, 9) * 1_000_000 + rng.int(0, 999) * 1000 * (rng.chance(0.7) ? 1 : 0) + rng.int(0, 999);
      const text = intToFrench(n);
      // distracteurs : zéros oubliés ou classes décalées
      const s = String(n);
      const wrong = [
        s.replace(/0/g, '').padEnd(s.length - 1, '0'),
        String(Math.floor(n / 1000)) + String(n % 1000),
        String(n * 10),
        String(n).slice(0, -1),
        String(n + 100_000),
        String(n + 10),
      ].map((w) => f(Number(w)));
      return ex('CAL-07', d, `Écris en chiffres : ${text}`, f(n), `${text} s'écrit ${f(n)}.`,
        { mode: 'write', n }, choicesWith(rng, f(n), wrong));
    }
    const n = rng.int(1_000_000, 9_999_999_999);
    const digits = String(n);
    const pos = rng.int(0, Math.min(digits.length - 1, 9));
    const digit = Math.floor(n / 10 ** pos) % 10;
    return ex('CAL-07', d, `Dans ${f(n)}, quel est le chiffre des ${digitName(pos)} ?`, digit,
      `En partant de la droite, les ${digitName(pos)} sont au rang ${pos + 1} : c'est ${digit}.`, { mode: 'digit', n, pos });
  },
};

// CAL-08 : multiplier un entier par 10, 100, 1 000
const cal08: Skill = {
  id: 'CAL-08',
  domain: 'CAL',
  label: 'Multiplier un entier par 10, 100, 1 000',
  prerequisites: [],
  chrono: true,
  generate(rng, d) {
    const m = d === 1 ? 10 : rng.pick([10, 100, 1000]);
    const n = d === 1 ? rng.int(2, 99) : rng.int(2, 999);
    const zeros = String(m).length - 1;
    const explanation = `Multiplier par ${f(m)}, c'est rendre chaque chiffre ${f(m)} fois plus grand : on décale de ${zeros} rang${zeros > 1 ? 's' : ''} vers la gauche, ${f(n)} × ${f(m)} = ${f(n * m)}.`;
    if (d === 3 && rng.chance(0.5)) {
      return ex('CAL-08', d, `${f(n)} × ? = ${f(n * m)}`, m, explanation, { kind: 'gap', n, m });
    }
    return ex('CAL-08', d, `${f(n)} × ${f(m)} = ?`, n * m, explanation, { kind: 'mul', n, m });
  },
};

export const CAL_SKILLS: Skill[] = [cal01, cal02, cal03, cal04, cal05, cal06, cal07, cal08];
