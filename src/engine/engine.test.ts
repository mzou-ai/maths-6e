import { describe, expect, it } from 'vitest';
import { applyResult, initialSkillState, statusOf, TUNING, type SkillState, type SkillStates } from './mastery';
import { pickSeriesSkills, spreadOut, SERIES_LENGTH } from './series';
import { newCompanion, progressToNext, stageFor, streakBonus } from './companion';
import { SKILLS } from './skills';
import { createRng } from './rng';
import type { SkillId } from './types';

const NOW = 1_700_000_000_000;

function play(s: SkillState, answers: boolean[], mode: 'serie' | 'chrono' = 'serie'): SkillState {
  return answers.reduce((acc, ok, i) => applyResult(acc, ok, mode, NOW + i).state, s);
}

describe('maîtrise', () => {
  it('trois réussites de suite font monter la difficulté', () => {
    const s = play(initialSkillState(), [true, true, true]);
    expect(s.difficulty).toBe(2);
    expect(s.streak).toBe(0);
  });

  it('deux erreurs de suite font descendre la difficulté', () => {
    const s = play({ ...initialSkillState(), difficulty: 2, mastery: 50 }, [false, false]);
    expect(s.difficulty).toBe(1);
  });

  it('une erreur casse la série de réussites', () => {
    const s = play(initialSkillState(), [true, true, false, true]);
    expect(s.difficulty).toBe(1);
    expect(s.streak).toBe(1);
  });

  it("« maîtrisée » exige la difficulté 3 : la maîtrise plafonne en dessous", () => {
    const s = play({ ...initialSkillState(), mastery: 75, difficulty: 2 }, [true]);
    expect(s.mastery).toBe(TUNING.capBelowMaxDifficulty);
    expect(statusOf(s)).toBe('en cours');
  });

  it('accorde « maîtrisée » une seule fois', () => {
    let s: SkillState = { ...initialSkillState(), mastery: 75, difficulty: 3, attempts: 10 };
    const first = applyResult(s, true, 'serie', NOW);
    expect(first.newlyMastered).toBe(true);
    s = applyResult(first.state, false, 'serie', NOW + 1).state;
    expect(statusOf(s)).toBe('en cours');
    const again = applyResult(s, true, 'serie', NOW + 2);
    expect(again.newlyMastered).toBe(false);
  });

  it('le chrono pèse moins que la série', () => {
    const serie = play({ ...initialSkillState(), mastery: 50 }, [false]);
    const chrono = play({ ...initialSkillState(), mastery: 50 }, [false], 'chrono');
    expect(50 - chrono.mastery).toBeLessThan(50 - serie.mastery);
  });

  it('reste entre 0 et 100', () => {
    const rng = createRng(1);
    let s = initialSkillState();
    for (let i = 0; i < 500; i++) {
      s = applyResult(s, rng.chance(0.7), rng.chance(0.3) ? 'chrono' : 'serie', NOW + i).state;
      expect(s.mastery).toBeGreaterThanOrEqual(0);
      expect(s.mastery).toBeLessThanOrEqual(100);
      expect(s.recent.length).toBeLessThanOrEqual(TUNING.recentWindow);
    }
  });

  it('statuts', () => {
    expect(statusOf(initialSkillState())).toBe('non vue');
    expect(statusOf({ ...initialSkillState(), attempts: 1, mastery: 10 })).toBe('fragile');
    expect(statusOf({ ...initialSkillState(), attempts: 5, mastery: 50 })).toBe('en cours');
  });
});

describe('composition de la série', () => {
  it('un débutant ne voit que les compétences sans prérequis', () => {
    const ids = pickSeriesSkills(SKILLS, {}, createRng(3));
    expect(ids).toHaveLength(SERIES_LENGTH);
    for (const id of ids) expect(['CAL-01', 'CAL-02', 'CAL-07', 'CAL-08']).toContain(id);
  });

  it('une compétence sort quand ses prérequis sont en cours', () => {
    const states: SkillStates = { 'CAL-02': { ...initialSkillState(), mastery: 45, attempts: 8 } };
    const seen = new Set<SkillId>();
    for (let seed = 0; seed < 50; seed++) pickSeriesSkills(SKILLS, states, createRng(seed)).forEach((id) => seen.add(id));
    expect(seen.has('CAL-04')).toBe(true);
    expect(seen.has('CAL-03')).toBe(false);
  });

  it('inclut les plus faibles et une révision des compétences maîtrisées', () => {
    const mastered = { ...initialSkillState(), mastery: 90, difficulty: 3 as const, attempts: 20, lastSeen: 1 };
    const states: SkillStates = {
      'CAL-08': mastered,
      'CAL-01': { ...initialSkillState(), mastery: 5, attempts: 6 },
    };
    const ids = pickSeriesSkills(SKILLS, states, createRng(9));
    expect(ids).toContain('CAL-08');
    expect(ids).toContain('CAL-01');
  });

  it('évite deux fois la même compétence de suite quand c\'est possible', () => {
    const rng = createRng(5);
    const out = spreadOut(['CAL-01', 'CAL-01', 'CAL-01', 'CAL-02', 'CAL-02', 'CAL-07'], rng);
    for (let i = 1; i < out.length; i++) expect(out[i]).not.toBe(out[i - 1]);
    expect([...out].sort()).toEqual(['CAL-01', 'CAL-01', 'CAL-01', 'CAL-02', 'CAL-02', 'CAL-07']);
  });
});

describe('compagnon', () => {
  it("l'œuf éclot avec la première série", () => {
    expect(stageFor(1, 60, 0)).toBe(2);
    expect(stageFor(1, 59, 0)).toBe(1);
  });

  it("l'énergie seule ne suffit pas : il faut des compétences maîtrisées", () => {
    expect(stageFor(2, 5000, 1)).toBe(2);
    expect(stageFor(2, 5000, 2)).toBe(3);
  });

  it('ne redescend jamais', () => {
    expect(stageFor(3, 0, 0)).toBe(3);
  });

  it('barre de progression bornée', () => {
    const c = { ...newCompanion('renard', ' Pixel '), energy: 230, stage: 2 as const };
    expect(c.name).toBe('Pixel');
    const p = progressToNext(c);
    expect(p.next).toBe(3);
    expect(p.ratio).toBeCloseTo((230 - 60) / (400 - 60));
  });

  it('bonus de série plafonné', () => {
    expect(streakBonus(1)).toBe(0);
    expect(streakBonus(3)).toBe(4);
    expect(streakBonus(50)).toBe(10);
  });
});
