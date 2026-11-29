import { useEffect, useRef, useState } from 'react';
import { CompanionArt } from './companions/CompanionArt';
import type { SpeciesId } from './companions/species';
import { newCompanion, STAGE_NAMES, type Stage } from './engine/companion';
import { finishSession, type AnswerEvents, type SaveData } from './engine/progress';
import { Chrono } from './screens/Chrono';
import { Home } from './screens/Home';
import { Onboarding } from './screens/Onboarding';
import { Series } from './screens/Series';
import { setSoundEnabled, sfx } from './sound';
import { loadSave, requestPersistence, writeSave } from './storage';

type Screen =
  | { name: 'home' }
  | { name: 'series' }
  | { name: 'chrono' }
  | { name: 'end'; mode: 'serie' | 'chrono'; correct: number; total: number; dailyGoal: boolean; record: boolean; stars: number };

export function App() {
  const [save, setSave] = useState<SaveData | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [evolved, setEvolved] = useState<Stage | null>(null);
  const starsAtStart = useRef(0);

  useEffect(() => {
    void loadSave().then((s) => {
      setSoundEnabled(s.settings.sound);
      setSave(s);
    });
    void requestPersistence();
  }, []);

  if (!save) return <main className="screen loading" />;

  const update = (next: SaveData, events?: AnswerEvents) => {
    setSave(next);
    void writeSave(next);
    if (events?.newlyMastered) sfx.record();
    if (events?.stageUp) {
      sfx.levelUp();
      setEvolved(events.stageUp);
    }
  };

  if (!save.companion) {
    return <Onboarding onDone={(species, name) => update({ ...save, companion: newCompanion(species, name) })} />;
  }

  const start = (name: 'series' | 'chrono') => {
    starsAtStart.current = save.companion!.stars;
    setScreen(name === 'series' ? { name: 'series' } : { name: 'chrono' });
  };

  const end = (mode: 'serie' | 'chrono') => (r: { correct: number; total: number; durationMs: number }) => {
    const previousRecord = save.chronoRecord;
    const { save: next, events } = finishSession(save, { at: Date.now(), mode, ...r });
    update(next, events);
    const record = mode === 'chrono' && r.correct > previousRecord && r.correct > 0;
    if (record) sfx.record();
    setScreen({
      name: 'end', mode, correct: r.correct, total: r.total, dailyGoal: events.dailyGoal, record,
      stars: next.companion!.stars - starsAtStart.current,
    });
  };

  const c = save.companion;
  return (
    <>
      {screen.name === 'home' && (
        <Home
          save={save}
          onSeries={() => start('series')}
          onChrono={() => start('chrono')}
          onToggleSound={() => {
            const sound = !save.settings.sound;
            setSoundEnabled(sound);
            update({ ...save, settings: { ...save.settings, sound } });
          }}
        />
      )}
      {screen.name === 'series' && (
        <Series save={save} onSave={update} onEnd={end('serie')} onQuit={() => setScreen({ name: 'home' })} />
      )}
      {screen.name === 'chrono' && (
        <Chrono save={save} onSave={update} onEnd={end('chrono')} onQuit={() => setScreen({ name: 'home' })} />
      )}
      {screen.name === 'end' && (
        <main className="screen end">
          <CompanionArt species={c.speciesId as SpeciesId} stage={c.stage} size={180} className="hop" />
          <h1>{screen.mode === 'chrono' ? 'Temps écoulé !' : 'Série terminée !'}</h1>
          <p className="big-score">{screen.correct} / {screen.total}</p>
          {screen.mode === 'chrono' && (
            <p className="end-line">{screen.record ? 'Nouveau record !' : `Record : ${save.chronoRecord}`}</p>
          )}
          {screen.dailyGoal && <p className="end-line">Série du jour faite : bonus d'énergie pour {c.name} !</p>}
          {screen.stars > 0 && (
            <p className="end-line">★ {screen.stars} nouvelle{screen.stars > 1 ? 's' : ''} compétence{screen.stars > 1 ? 's' : ''} maîtrisée{screen.stars > 1 ? 's' : ''} !</p>
          )}
          <button type="button" className="btn btn-primary" onClick={() => setScreen({ name: 'home' })}>Retour</button>
        </main>
      )}
      {evolved && (
        <div className="overlay" role="dialog" aria-label="Évolution">
          <div className="overlay-card">
            <CompanionArt species={c.speciesId as SpeciesId} stage={evolved} size={220} className="evolve" />
            <h2>{evolved === 2 ? `${c.name} a éclos !` : `${c.name} a grandi !`}</h2>
            <p>Stade « {STAGE_NAMES[evolved]} »</p>
            <button type="button" className="btn btn-primary" onClick={() => setEvolved(null)}>Trop bien</button>
          </div>
        </div>
      )}
    </>
  );
}
