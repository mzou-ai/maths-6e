import { sfx } from '../sound';

interface Props {
  value: string;
  onChange(value: string): void;
  onSubmit(): void;
  disabled?: boolean;
  maxLength?: number;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'] as const;

/** Pavé numérique intégré : jamais le clavier iOS, qui masque la moitié de l'écran. */
export function Numpad({ value, onChange, onSubmit, disabled, maxLength = 12 }: Props) {
  const press = (k: (typeof KEYS)[number]) => {
    if (disabled) return;
    if (k === 'OK') {
      if (value.length > 0) onSubmit();
      return;
    }
    sfx.tap();
    if (k === '⌫') onChange(value.slice(0, -1));
    else if (value.length < maxLength) onChange(value === '0' ? k : value + k);
  };
  return (
    <div className="numpad">
      {KEYS.map((k) => (
        <button
          key={k}
          type="button"
          className={k === 'OK' ? 'key key-ok' : k === '⌫' ? 'key key-back' : 'key'}
          onClick={() => press(k)}
          disabled={disabled || (k === 'OK' && value.length === 0)}
          aria-label={k === '⌫' ? 'Effacer' : k === 'OK' ? 'Valider' : k}
        >
          {k}
        </button>
      ))}
    </div>
  );
}

/** Affiche la saisie avec les espaces de lecture des grands nombres. */
export function AnswerField({ value, state }: { value: string; state?: 'right' | 'wrong' }) {
  const shown = value.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return <div className={`answer-field ${state ?? ''}`}>{shown || ' '}</div>;
}
