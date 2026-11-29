export type Stage = 1 | 2 | 3 | 4 | 5;

export const STAGE_NAMES: Record<Stage, string> = {
  1: 'Œuf',
  2: 'Bébé',
  3: 'Jeune',
  4: 'Adulte',
  5: 'Forme ultime',
};

/**
 * Pour atteindre un stade, il faut à la fois de l'énergie et des compétences maîtrisées :
 * répéter ce qu'on sait déjà ne suffit pas à faire évoluer le compagnon.
 * Les stades 4 et 5 ne sont atteignables qu'avec les domaines des tranches suivantes.
 */
export const STAGE_REQUIREMENTS: Record<Exclude<Stage, 1>, { energy: number; mastered: number }> = {
  2: { energy: 60, mastered: 0 },
  3: { energy: 400, mastered: 2 },
  4: { energy: 1000, mastered: 10 },
  5: { energy: 2000, mastered: 20 },
};

export const REWARDS = {
  correct: 10,
  /** Bonus par réponse juste d'affilée dans la série, plafonné. */
  streakBonus: 2,
  streakBonusMax: 10,
  /** Première série terminée du jour : l'objectif doux. */
  dailyGoal: 30,
  chronoCorrect: 4,
} as const;

export interface Companion {
  speciesId: string;
  name: string;
  energy: number;
  stage: Stage;
  stars: number;
  accessories: string[];
}

export function newCompanion(speciesId: string, name: string): Companion {
  return { speciesId, name: name.trim(), energy: 0, stage: 1, stars: 0, accessories: [] };
}

/** Stade atteint avec cette énergie et ce nombre de compétences maîtrisées ; on ne redescend jamais. */
export function stageFor(current: Stage, energy: number, mastered: number): Stage {
  let stage: Stage = current;
  for (const s of [2, 3, 4, 5] as const) {
    const req = STAGE_REQUIREMENTS[s];
    if (s > stage && energy >= req.energy && mastered >= req.mastered) stage = s;
  }
  return stage;
}

/** Progression vers le stade suivant, entre 0 et 1, sur l'énergie seule (la barre affichée). */
export function progressToNext(c: Companion): { ratio: number; next: Stage | null } {
  if (c.stage === 5) return { ratio: 1, next: null };
  const next = (c.stage + 1) as Exclude<Stage, 1>;
  const from = c.stage === 1 ? 0 : STAGE_REQUIREMENTS[c.stage as Exclude<Stage, 1>].energy;
  const to = STAGE_REQUIREMENTS[next].energy;
  return { ratio: Math.max(0, Math.min(1, (c.energy - from) / (to - from))), next };
}

export function streakBonus(streak: number): number {
  return Math.min(REWARDS.streakBonusMax, Math.max(0, streak - 1) * REWARDS.streakBonus);
}

/** Jour local au format AAAA-MM-JJ, pour l'objectif quotidien. */
export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
