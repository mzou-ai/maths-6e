import { useState } from 'react';
import { CompanionArt } from '../companions/CompanionArt';
import { SPECIES, SPECIES_BY_ID, type SpeciesId } from '../companions/species';

export function Onboarding({ onDone }: { onDone(species: SpeciesId, name: string): void }) {
  const [chosen, setChosen] = useState<SpeciesId | null>(null);
  const [name, setName] = useState('');

  if (!chosen) {
    return (
      <main className="screen onboarding">
        <h1>Choisis ton compagnon</h1>
        <p className="lead">Il grandira à chaque exercice réussi.</p>
        <div className="species-grid">
          {SPECIES.map((s) => (
            <button key={s.id} type="button" className="species-card" onClick={() => setChosen(s.id)}>
              <CompanionArt species={s.id} stage={3} size={110} />
              <strong>{s.name}</strong>
              <span>{s.blurb}</span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  const species = SPECIES_BY_ID[chosen];
  const valid = name.trim().length >= 2;
  return (
    <main className="screen onboarding">
      <button type="button" className="link-back" onClick={() => setChosen(null)}>‹ Changer</button>
      <CompanionArt species={chosen} stage={1} size={190} className="wobble" />
      <h1>Ton œuf de {species.name.toLowerCase()}</h1>
      <p className="lead">Il éclora pendant ta première série. Comment veux-tu l'appeler ?</p>
      <input
        className="name-input"
        value={name}
        maxLength={16}
        autoCapitalize="words"
        autoComplete="off"
        placeholder="Son nom"
        onChange={(e) => setName(e.target.value)}
      />
      <button type="button" className="btn btn-primary" disabled={!valid} onClick={() => onDone(chosen, name)}>
        C'est parti
      </button>
    </main>
  );
}
