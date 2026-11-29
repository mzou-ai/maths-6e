import { CompanionArt } from '../companions/CompanionArt';
import type { SpeciesId } from '../companions/species';
import { dayKey, progressToNext, STAGE_NAMES, STAGE_REQUIREMENTS } from '../engine/companion';
import { masteredCount, type SaveData } from '../engine/progress';

interface Props {
  save: SaveData;
  onSeries(): void;
  onChrono(): void;
  onToggleSound(): void;
}

export function Home({ save, onSeries, onChrono, onToggleSound }: Props) {
  const c = save.companion!;
  const { ratio, next } = progressToNext(c);
  const mastered = masteredCount(save.skills);
  const needMastered = next ? Math.max(0, STAGE_REQUIREMENTS[next as 2 | 3 | 4 | 5].mastered - mastered) : 0;
  const doneToday = save.lastDailyGoal === dayKey(Date.now());

  return (
    <main className="screen home">
      <header className="home-top">
        <span className="stars" aria-label={`${c.stars} étoiles`}>★ {c.stars}</span>
        <button type="button" className="icon-btn" onClick={onToggleSound} aria-label="Son">
          {save.settings.sound ? '🔊' : '🔈'}
        </button>
      </header>

      <div className="companion-stage">
        <CompanionArt species={c.speciesId as SpeciesId} stage={c.stage} size={230} className={c.stage === 1 ? 'wobble' : 'breathe'} />
      </div>
      <h1 className="companion-name">{c.name}</h1>
      <p className="companion-stage-name">{STAGE_NAMES[c.stage]}</p>

      {next && (
        <div className="energy">
          <div className="energy-bar"><div style={{ width: `${Math.round(ratio * 100)}%` }} /></div>
          <p className="energy-hint">
            {ratio < 1
              ? `Encore un peu d'énergie avant le stade « ${STAGE_NAMES[next]} »`
              : needMastered > 0
                ? `Prêt à évoluer ! Il lui faut encore ${needMastered} compétence${needMastered > 1 ? 's' : ''} maîtrisée${needMastered > 1 ? 's' : ''}.`
                : 'Prêt à évoluer !'}
          </p>
        </div>
      )}

      <p className={`daily ${doneToday ? 'done' : ''}`}>
        {doneToday ? 'Série du jour faite, bravo !' : `Ta série du jour donne un bonus d'énergie à ${c.name}.`}
      </p>

      <div className="home-actions">
        <button type="button" className="btn btn-primary btn-big" onClick={onSeries}>Série</button>
        <button type="button" className="btn btn-secondary" onClick={onChrono}>
          Défi chrono{save.chronoRecord > 0 ? ` · record ${save.chronoRecord}` : ''}
        </button>
      </div>
    </main>
  );
}
