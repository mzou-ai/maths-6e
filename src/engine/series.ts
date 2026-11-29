import type { Rng } from './rng';
import type { Exercise, Skill, SkillId } from './types';
import { stateOf, statusOf, TUNING, type SkillStates } from './mastery';

export const SERIES_LENGTH = 10;
/** Une erreur fait revenir la compétence quelques exercices plus loin. */
export const RETRY_GAP = 3;
export const MAX_RETRIES = 3;

function prerequisitesMet(skill: Skill, states: SkillStates): boolean {
  return skill.prerequisites.every((p) => stateOf(states, p).mastery >= TUNING.thresholds.fragile);
}

export function availableSkills(skills: Skill[], states: SkillStates): Skill[] {
  return skills.filter((s) => prerequisitesMet(s, states));
}

/**
 * Choisit les compétences d'une série : environ 6 à travailler, 2 parmi les plus faibles,
 * 2 révisions de compétences maîtrisées vues il y a longtemps. Chaque groupe vide se
 * reporte sur les autres.
 */
export function pickSeriesSkills(skills: Skill[], states: SkillStates, rng: Rng, count = SERIES_LENGTH): SkillId[] {
  const available = availableSkills(skills, states);
  if (available.length === 0) throw new Error('Aucune compétence disponible');
  const learning = available.filter((s) => statusOf(stateOf(states, s.id)) !== 'maîtrisée');
  const mastered = available.filter((s) => statusOf(stateOf(states, s.id)) === 'maîtrisée');

  const weakest = [...learning]
    .filter((s) => stateOf(states, s.id).attempts > 0)
    .sort((a, b) => stateOf(states, a.id).mastery - stateOf(states, b.id).mastery)
    .slice(0, 2);
  const review = [...mastered]
    .sort((a, b) => (stateOf(states, a.id).lastSeen ?? 0) - (stateOf(states, b.id).lastSeen ?? 0))
    .slice(0, 2);

  const picks: SkillId[] = [];
  for (const s of weakest) picks.push(s.id);
  for (const s of review) picks.push(s.id);
  const pool = learning.length > 0 ? learning : available;
  while (picks.length < count) picks.push(rng.pick(pool).id);
  return spreadOut(rng.shuffle(picks), rng);
}

/**
 * Réordonne pour éviter deux fois la même compétence d'affilée quand c'est possible :
 * à chaque pas, on prend parmi les compétences différentes de la précédente celle qui
 * reste le plus souvent à placer (ce qui évite les impasses), au hasard en cas d'égalité.
 */
export function spreadOut(ids: SkillId[], rng: Rng): SkillId[] {
  const counts = new Map<SkillId, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  const out: SkillId[] = [];
  while (out.length < ids.length) {
    const last = out[out.length - 1];
    const left = [...counts.entries()].filter(([, n]) => n > 0);
    const others = left.filter(([id]) => id !== last);
    const pool = others.length > 0 ? others : left;
    const max = Math.max(...pool.map(([, n]) => n));
    const id = rng.pick(pool.filter(([, n]) => n === max))[0];
    out.push(id);
    counts.set(id, counts.get(id)! - 1);
  }
  return out;
}

/** Évite de reposer exactement le même énoncé que l'exercice précédent. */
export function generateDistinct(skill: Skill, states: SkillStates, rng: Rng, previous?: Exercise): Exercise {
  const d = stateOf(states, skill.id).difficulty;
  let e = skill.generate(rng, d);
  for (let tries = 0; tries < 5 && previous && e.prompt === previous.prompt; tries++) e = skill.generate(rng, d);
  return e;
}

/** Position où réinsérer une compétence ratée à l'indice `at` dans une file de longueur `length`. */
export function retryPosition(at: number, length: number): number {
  return Math.min(at + RETRY_GAP, length);
}
