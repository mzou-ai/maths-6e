import { useEffect, useMemo, useRef, useState } from 'react';
import { AnswerField, Numpad } from '../components/Numpad';
import { normalizeAnswer } from '../engine/format';
import { stateOf, statusOf } from '../engine/mastery';
import { recordAnswer, type AnswerEvents, type SaveData } from '../engine/progress';
import { createRng, randomSeed } from '../engine/rng';
import { availableSkills, generateDistinct } from '../engine/series';
import { SKILLS } from '../engine/skills';
import type { Exercise } from '../engine/types';
import { sfx } from '../sound';

export const CHRONO_SECONDS = 60;

interface Props {
  save: SaveData;
  onSave(save: SaveData, events?: AnswerEvents): void;
  onEnd(result: { correct: number; total: number; durationMs: number }): void;
  onQuit(): void;
}

/** Automatismes déjà rencontrés (ou, au tout début, ceux sans prérequis), réponse au pavé seulement. */
function chronoSkills(save: SaveData) {
  const pool = availableSkills(SKILLS, save.skills).filter((s) => s.chrono);
  const seen = pool.filter((s) => statusOf(stateOf(save.skills, s.id)) !== 'non vue');
  return seen.length >= 2 ? seen : pool;
}

export function Chrono({ save, onSave, onEnd, onQuit }: Props) {
  const rng = useMemo(() => createRng(randomSeed()), []);
  const skills = useMemo(() => chronoSkills(save), []); // figé pour la durée du défi
  const draw = (prev?: Exercise) => {
    let e = generateDistinct(rng.pick(skills), save.skills, rng, prev);
    while (e.input.kind !== 'numpad') e = generateDistinct(rng.pick(skills), save.skills, rng, prev);
    return e;
  };
  const [exercise, setExercise] = useState<Exercise>(() => draw());
  const [input, setInput] = useState('');
  const [left, setLeft] = useState(CHRONO_SECONDS);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [combo, setCombo] = useState(0);
  const [flash, setFlash] = useState<'right' | 'wrong' | undefined>();
  const saveRef = useRef(save);
  saveRef.current = save;
  const scoreRef = useRef({ correct: 0, total: 0 });

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => {
      const remaining = CHRONO_SECONDS - Math.floor((Date.now() - started) / 1000);
      setLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        clearInterval(timer);
        onEnd({ ...scoreRef.current, durationMs: CHRONO_SECONDS * 1000 });
      }
    }, 200);
    return () => clearInterval(timer);
  }, []);

  const submit = () => {
    if (left <= 0) return;
    const ok = normalizeAnswer(input) === normalizeAnswer(exercise.expected);
    const { save: next, events } = recordAnswer(saveRef.current, exercise.skillId, ok, 'chrono', 0, Date.now());
    onSave(next, events);
    scoreRef.current = { correct: scoreRef.current.correct + (ok ? 1 : 0), total: scoreRef.current.total + 1 };
    setCorrect(scoreRef.current.correct);
    setTotal(scoreRef.current.total);
    setCombo(ok ? combo + 1 : 0);
    setFlash(ok ? 'right' : 'wrong');
    if (ok) sfx.correct();
    else sfx.wrong();
    setTimeout(() => setFlash(undefined), 250);
    setExercise(draw(exercise));
    setInput('');
  };

  return (
    <main className="screen chrono">
      <header className="series-top">
        <button type="button" className="icon-btn" onClick={onQuit} aria-label="Quitter">✕</button>
        <div className={`timer ${left <= 10 ? 'urgent' : ''}`}>{left}s</div>
        <div className="score">{correct} / {total}</div>
      </header>
      <div className="chrono-bar"><div style={{ width: `${(left / CHRONO_SECONDS) * 100}%` }} /></div>
      {combo >= 3 && <p className="combo">Combo ×{combo}</p>}
      {save.chronoRecord > 0 && <p className="record-hint">Record : {save.chronoRecord}</p>}
      <section className="card prompt">
        <p className="prompt-text">{exercise.prompt}</p>
        <AnswerField value={input} state={flash} />
      </section>
      <Numpad value={input} onChange={setInput} onSubmit={submit} disabled={left <= 0} />
    </main>
  );
}
