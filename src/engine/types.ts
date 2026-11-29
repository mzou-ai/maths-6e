import type { Rng } from './rng';

export type Difficulty = 1 | 2 | 3;

export type Domain = 'CAL' | 'DEC' | 'FRA' | 'GEO';

export type SkillId =
  | 'CAL-01' | 'CAL-02' | 'CAL-03' | 'CAL-04'
  | 'CAL-05' | 'CAL-06' | 'CAL-07' | 'CAL-08';

export type Input =
  | { kind: 'numpad' }
  | { kind: 'choice'; choices: string[] };

export interface Exercise {
  skillId: SkillId;
  difficulty: Difficulty;
  /** Consigne courte affichée au-dessus de l'énoncé, si l'énoncé seul ne suffit pas. */
  instruction?: string;
  /** Énoncé affiché. */
  prompt: string;
  /** Réponse attendue, sous forme normalisée (voir normalizeAnswer) ou libellé exact d'un choix. */
  expected: string;
  input: Input;
  /** Correction expliquée, en une ou deux phrases. */
  explanation: string;
  /** Données brutes de l'exercice, pour que les tests recalculent la réponse sans relire l'énoncé. */
  data: Record<string, number | string>;
}

export interface Skill {
  id: SkillId;
  domain: Domain;
  label: string;
  /** Compétences à avoir « en cours » (maîtrise ≥ 40) avant que celle-ci sorte. */
  prerequisites: SkillId[];
  /** Utilisable dans le défi chrono (réponse rapide au pavé). */
  chrono: boolean;
  generate(rng: Rng, difficulty: Difficulty): Exercise;
}
