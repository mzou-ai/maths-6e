import { describe, expect, it } from 'vitest';
import { emptySave, finishSession, recordAnswer, type SaveData } from './progress';
import { newCompanion, REWARDS } from './companion';

const NOW = new Date(2026, 10, 29, 17, 0).getTime();
const withCompanion = (): SaveData => ({ ...emptySave(), companion: newCompanion('renard', 'Pixel') });

describe('progression', () => {
  it('une bonne réponse donne de l\'énergie et met à jour la compétence', () => {
    const { save, events } = recordAnswer(withCompanion(), 'CAL-02', true, 'serie', 1, NOW);
    expect(events.energyGained).toBe(REWARDS.correct);
    expect(save.companion!.energy).toBe(REWARDS.correct);
    expect(save.skills['CAL-02']!.attempts).toBe(1);
  });

  it('une erreur ne retire jamais d\'énergie', () => {
    const start = { ...withCompanion(), companion: { ...newCompanion('renard', 'Pixel'), energy: 50 } };
    const { save } = recordAnswer(start, 'CAL-02', false, 'serie', 0, NOW);
    expect(save.companion!.energy).toBe(50);
  });

  it("l'objectif quotidien ne compte qu'une fois par jour", () => {
    const log = { at: NOW, mode: 'serie' as const, durationMs: 60_000, correct: 8, total: 10 };
    const first = finishSession(withCompanion(), log);
    expect(first.events.dailyGoal).toBe(true);
    expect(first.save.companion!.energy).toBe(REWARDS.dailyGoal);
    const second = finishSession(first.save, { ...log, at: NOW + 3_600_000 });
    expect(second.events.dailyGoal).toBe(false);
    const tomorrow = finishSession(second.save, { ...log, at: NOW + 24 * 3_600_000 });
    expect(tomorrow.events.dailyGoal).toBe(true);
  });

  it('le chrono garde le record', () => {
    const log = { at: NOW, mode: 'chrono' as const, durationMs: 60_000, correct: 14, total: 16 };
    const a = finishSession(withCompanion(), log).save;
    expect(a.chronoRecord).toBe(14);
    const b = finishSession(a, { ...log, correct: 9 }).save;
    expect(b.chronoRecord).toBe(14);
  });

  it("l'œuf éclot pendant la première série", () => {
    let save = withCompanion();
    let stageUp = null;
    for (let i = 0; i < 6; i++) {
      const r = recordAnswer(save, 'CAL-01', true, 'serie', i + 1, NOW + i);
      save = r.save;
      stageUp = stageUp ?? r.events.stageUp;
    }
    expect(stageUp).toBe(2);
  });
});
