import type { Difficulty, SkillId } from './types';

/** Constantes réglables : à ajuster après une semaine d'usage réel. */
export const TUNING = {
  gain: { 1: 6, 2: 9, 3: 12 } as Record<Difficulty, number>,
  loss: 10,
  /** Dans le défi chrono, la vitesse ne doit pas pénaliser l'apprentissage. */
  chronoGainFactor: 0.5,
  chronoLoss: 3,
  streakToLevelUp: 3,
  errorsToLevelDown: 2,
  /** Sans difficulté 3, la maîtrise plafonne juste sous le seuil « maîtrisée ». */
  capBelowMaxDifficulty: 79,
  thresholds: { fragile: 40, mastered: 80 },
  recentWindow: 10,
} as const;

export interface SkillState {
  mastery: number;
  difficulty: Difficulty;
  streak: number;
  errorStreak: number;
  attempts: number;
  lastSeen: number | null;
  /** Dernières réponses, la plus récente en fin. */
  recent: boolean[];
  /** Date du premier passage à « maîtrisée », pour n'accorder l'étoile qu'une fois. */
  masteredAt: number | null;
}

export type Status = 'non vue' | 'fragile' | 'en cours' | 'maîtrisée';

export function initialSkillState(): SkillState {
  return { mastery: 0, difficulty: 1, streak: 0, errorStreak: 0, attempts: 0, lastSeen: null, recent: [], masteredAt: null };
}

export function statusOf(s: SkillState): Status {
  if (s.attempts === 0) return 'non vue';
  if (s.mastery >= TUNING.thresholds.mastered && s.difficulty === 3) return 'maîtrisée';
  if (s.mastery >= TUNING.thresholds.fragile) return 'en cours';
  return 'fragile';
}

export type Mode = 'serie' | 'chrono';

export interface ResultOutcome {
  state: SkillState;
  /** Vrai si la compétence vient de passer « maîtrisée » pour la première fois. */
  newlyMastered: boolean;
}

export function applyResult(prev: SkillState, correct: boolean, mode: Mode, now: number): ResultOutcome {
  const s: SkillState = { ...prev, recent: [...prev.recent, correct].slice(-TUNING.recentWindow) };
  s.attempts += 1;
  s.lastSeen = now;

  if (correct) {
    const gain = TUNING.gain[s.difficulty] * (mode === 'chrono' ? TUNING.chronoGainFactor : 1);
    s.mastery = Math.min(100, s.mastery + gain);
    s.streak += 1;
    s.errorStreak = 0;
    if (s.streak >= TUNING.streakToLevelUp && s.difficulty < 3) {
      s.difficulty = (s.difficulty + 1) as Difficulty;
      s.streak = 0;
    }
  } else {
    s.mastery = Math.max(0, s.mastery - (mode === 'chrono' ? TUNING.chronoLoss : TUNING.loss));
    s.errorStreak += 1;
    s.streak = 0;
    if (s.errorStreak >= TUNING.errorsToLevelDown && s.difficulty > 1) {
      s.difficulty = (s.difficulty - 1) as Difficulty;
      s.errorStreak = 0;
    }
  }
  if (s.difficulty < 3) s.mastery = Math.min(s.mastery, TUNING.capBelowMaxDifficulty);

  const newlyMastered = s.masteredAt === null && statusOf(s) === 'maîtrisée';
  if (newlyMastered) s.masteredAt = now;
  return { state: s, newlyMastered };
}

export type SkillStates = Partial<Record<SkillId, SkillState>>;

export function stateOf(states: SkillStates, id: SkillId): SkillState {
  return states[id] ?? initialSkillState();
}
