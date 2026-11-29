import { CompanionArt } from './CompanionArt';
import { SPECIES } from './species';
import { STAGE_NAMES, type Stage } from '../engine/companion';

const STAGES: Stage[] = [1, 2, 3, 4, 5];

/** Planche des compagnons candidats, à tous les stades, pour choisir avec elle. Ouvrir avec #planche. */
export function Planche() {
  return (
    <main className="planche">
      <h1>Les compagnons candidats</h1>
      {SPECIES.map((s) => (
        <section key={s.id}>
          <h2>{s.name}</h2>
          <p>{s.blurb}</p>
          <div className="planche-row">
            {STAGES.map((stage) => (
              <figure key={stage}>
                <CompanionArt species={s.id} stage={stage} size={120} />
                <figcaption>{STAGE_NAMES[stage]}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
