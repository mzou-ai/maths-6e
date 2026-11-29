import { applyResult, stateOf, statusOf, type Mode, type SkillStates } from './mastery';
import { dayKey, REWARDS, stageFor, streakBonus, type Companion, type Stage } from './companion';
import type { SkillId } from './types';

export interface SessionLog {
  at: number;
  mode: Mode;
  durationMs: number;
  correct: number;
  total: number;
}

export interface SaveData {
  version: 1;
  companion: Companion | null;
  skills: SkillStates;
  settings: { sound: boolean; parentPin: string | null };
  chronoRecord: number;
  lastDailyGoal: string | null;
  history: SessionLog[];
}

export function emptySave(): SaveData {
  return {
    version: 1,
    companion: null,
    skills: {},
    settings: { sound: true, parentPin: null },
    chronoRecord: 0,
    lastDailyGoal: null,
    history: [],
  };
}

export function masteredCount(skills: SkillStates): number {
  return Object.values(skills).filter((s) => s && statusOf(s) === 'maîtrisée').length;
}

export interface AnswerEvents {
  energyGained: number;
  newlyMastered: boolean;
  stageUp: Stage | null;
}

/** Enregistre une réponse : maîtrise de la compétence, énergie, étoiles et stade du compagnon. */
export function recordAnswer(
  save: SaveData,
  skillId: SkillId,
  correct: boolean,
  mode: Mode,
  streak: number,
  now: number,
): { save: SaveData; events: AnswerEvents } {
  const outcome = applyResult(stateOf(save.skills, skillId), correct, mode, now);
  const skills = { ...save.skills, [skillId]: outcome.state };
  const energyGained = correct ? (mode === 'chrono' ? REWARDS.chronoCorrect : REWARDS.correct + streakBonus(streak)) : 0;
  return withCompanionGain({ ...save, skills }, energyGained, outcome.newlyMastered ? 1 : 0, outcome.newlyMastered);
}

/** Fin de série : bonus de l'objectif quotidien à la première série du jour. */
export function finishSession(save: SaveData, log: SessionLog): { save: SaveData; events: AnswerEvents & { dailyGoal: boolean } } {
  const today = dayKey(log.at);
  const dailyGoal = log.mode === 'serie' && save.lastDailyGoal !== today;
  let next: SaveData = { ...save, history: [...save.history, log].slice(-500) };
  if (log.mode === 'chrono') next.chronoRecord = Math.max(next.chronoRecord, log.correct);
  if (dailyGoal) next.lastDailyGoal = today;
  const gained = withCompanionGain(next, dailyGoal ? REWARDS.dailyGoal : 0, 0, false);
  next = gained.save;
  return { save: next, events: { ...gained.events, dailyGoal } };
}

function withCompanionGain(save: SaveData, energy: number, stars: number, newlyMastered: boolean) {
  const c = save.companion;
  if (!c) return { save, events: { energyGained: energy, newlyMastered, stageUp: null } };
  const companion: Companion = { ...c, energy: c.energy + energy, stars: c.stars + stars };
  companion.stage = stageFor(c.stage, companion.energy, masteredCount(save.skills));
  const stageUp = companion.stage > c.stage ? companion.stage : null;
  return { save: { ...save, companion }, events: { energyGained: energy, newlyMastered, stageUp } };
}
