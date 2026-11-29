import { useMemo, useRef, useState } from 'react';
import { AnswerField, Numpad } from '../components/Numpad';
import { CompanionArt } from '../companions/CompanionArt';
import type { SpeciesId } from '../companions/species';
import { normalizeAnswer } from '../engine/format';
import { recordAnswer, type AnswerEvents, type SaveData } from '../engine/progress';
import { createRng, randomSeed } from '../engine/rng';
import { generateDistinct, MAX_RETRIES, pickSeriesSkills, retryPosition } from '../engine/series';
import { SKILL_BY_ID, SKILLS } from '../engine/skills';
import type { Exercise, SkillId } from '../engine/types';
import { sfx } from '../sound';

interface Props {
  save: SaveData;
  onSave(save: SaveData, events?: AnswerEvents): void;
  onEnd(result: { correct: number; total: number; durationMs: number }): void;
  onQuit(): void;
}

type Feedback = { ok: boolean; given: string } | null;

const CHEERS = ['Bravo !', 'Exact !', 'Super !', 'Bien joué !', 'Parfait !'];

export function Series({ save, onSave, onEnd, onQuit }: Props) {
  const rng = useMemo(() => createRng(randomSeed()), []);
  const startedAt = useRef(Date.now());
  const [queue, setQueue] = useState<SkillId[]>(() => pickSeriesSkills(SKILLS, save.skills, rng));
  const [index, setIndex] = useState(0);
  const [exercise, setExercise] = useState<Exercise>(() => generateDistinct(SKILL_BY_ID[queue[0]], save.skills, rng));
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [retries, setRetries] = useState(0);
  const [gain, setGain] = useState(0);

  const c = save.companion!;

  const answer = (given: string) => {
    if (feedback) return;
    const ok = exercise.input.kind === 'numpad'
      ? normalizeAnswer(given) === normalizeAnswer(exercise.expected)
      : given === exercise.expected;
    const nextStreak = ok ? streak + 1 : 0;
    const { save: next, events } = recordAnswer(save, exercise.skillId, ok, 'serie', nextStreak, Date.now());
    onSave(next, events);
    setStreak(nextStreak);
    setGain(events.energyGained);
    if (ok) {
      setCorrect((n) => n + 1);
      sfx.correct();
    } else {
      sfx.wrong();
      if (retries < MAX_RETRIES) {
        const at = retryPosition(index + 1, queue.length);
        setQueue((q) => [...q.slice(0, at), exercise.skillId, ...q.slice(at)]);
        setRetries((n) => n + 1);
      }
    }
    setFeedback({ ok, given });
  };

  const goNext = () => {
    const ni = index + 1;
    if (ni >= queue.length) {
      onEnd({ correct, total: queue.length, durationMs: Date.now() - startedAt.current });
      return;
    }
    setIndex(ni);
    setExercise(generateDistinct(SKILL_BY_ID[queue[ni]], save.skills, rng, exercise));
    setInput('');
    setFeedback(null);
  };

  const cheer = CHEERS[(index + correct) % CHEERS.length];

  return (
    <main className="screen series">
      <header className="series-top">
        <button type="button" className="icon-btn" onClick={onQuit} aria-label="Quitter">✕</button>
        <div className="dots" aria-label={`Exercice ${index + 1} sur ${queue.length}`}>
          {queue.map((_, i) => (
            <span key={i} className={i < index ? 'dot past' : i === index ? 'dot now' : 'dot'} />
          ))}
        </div>
        <CompanionArt species={c.speciesId as SpeciesId} stage={c.stage} size={44}
          className={feedback?.ok ? 'hop' : undefined} />
      </header>

      <section className="card prompt">
        <p className="skill-label">{SKILL_BY_ID[exercise.skillId].label}</p>
        {exercise.instruction && <p className="instruction">{exercise.instruction}</p>}
        <p className={`prompt-text ${exercise.prompt.length > 60 ? 'long' : ''}`}>{exercise.prompt}</p>
        {exercise.input.kind === 'numpad' && (
          <AnswerField value={feedback ? feedback.given : input} state={feedback ? (feedback.ok ? 'right' : 'wrong') : undefined} />
        )}
      </section>

      {feedback ? (
        <section className={`feedback ${feedback.ok ? 'ok' : 'ko'}`}>
          {feedback.ok ? (
            <p className="feedback-title">{cheer} <span className="gain">+{gain} énergie</span></p>
          ) : (
            <>
              <p className="feedback-title">Pas tout à fait. La réponse était <strong>{exercise.expected}</strong>.</p>
              <p className="explanation">{exercise.explanation}</p>
              <p className="retry-note">On retravaille ça un peu plus loin.</p>
            </>
          )}
          <button type="button" className="btn btn-primary" onClick={goNext}>
            {index + 1 >= queue.length ? 'Terminer' : 'Continuer'}
          </button>
        </section>
      ) : exercise.input.kind === 'numpad' ? (
        <Numpad value={input} onChange={setInput} onSubmit={() => answer(input)} />
      ) : (
        <div className={`choices n${exercise.input.choices.length}`}>
          {exercise.input.choices.map((ch) => (
            <button key={ch} type="button" className="choice" onClick={() => answer(ch)}>{ch}</button>
          ))}
        </div>
      )}
    </main>
  );
}
