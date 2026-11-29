import { useId, type ReactNode } from 'react';
import type { Stage } from '../engine/companion';
import { SPECIES_BY_ID, type Palette, type SpeciesId } from './species';

interface Props {
  species: SpeciesId;
  stage: Stage;
  size?: number;
  className?: string;
}

/** Âge visuel : 0 bébé (grosse tête, grands yeux), 1 adulte. */
const AGE: Record<Exclude<Stage, 1>, number> = { 2: 0, 3: 0.5, 4: 1, 5: 1 };

export function CompanionArt({ species, stage, size = 200, className }: Props) {
  const uid = useId().replace(/:/g, '');
  const p = SPECIES_BY_ID[species].palette;
  const g = (name: string) => `${name}-${uid}`;
  const url = (name: string) => `url(#${g(name)})`;

  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} className={className} role="img"
      aria-label={`${SPECIES_BY_ID[species].name}, stade ${stage}`}>
      <defs>
        <radialGradient id={g('fur')} cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor={lighten(p.fur, 0.18)} />
          <stop offset="70%" stopColor={p.fur} />
          <stop offset="100%" stopColor={p.furDark} />
        </radialGradient>
        <radialGradient id={g('belly')} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={p.belly} />
        </radialGradient>
        <radialGradient id={g('egg')} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor={lighten(p.egg, 0.35)} />
          <stop offset="75%" stopColor={p.egg} />
          <stop offset="100%" stopColor={darken(p.egg, 0.25)} />
        </radialGradient>
        <radialGradient id={g('halo')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={g('iris')} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor={lighten(p.eye, 0.35)} />
          <stop offset="100%" stopColor={p.eye} />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="206" rx="58" ry="8" fill="#000" opacity="0.12" />
      {stage === 1 ? (
        <Egg p={p} fill={url('egg')} />
      ) : (
        <>
          {stage === 5 && <circle cx="100" cy="120" r="98" fill={url('halo')} />}
          {species === 'chouette' ? (
            <Owl p={p} age={AGE[stage]} fur={url('fur')} belly={url('belly')} />
          ) : (
            <Mammal species={species} p={p} age={AGE[stage]} fur={url('fur')} belly={url('belly')} iris={url('iris')} />
          )}
          {stage === 5 && <Sparkles />}
        </>
      )}
    </svg>
  );
}

function Egg({ p, fill }: { p: Palette; fill: string }) {
  return (
    <g className="egg">
      <path d="M100 82 C 136 82 150 138 150 160 C 150 188 128 204 100 204 C 72 204 50 188 50 160 C 50 138 64 82 100 82 Z" fill={fill} />
      {[[82, 120, 7], [118, 112, 5], [112, 150, 9], [80, 170, 6], [126, 178, 5], [96, 140, 4]].map(([x, y, r]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.8} fill={p.eggSpots} opacity="0.55" />
      ))}
      <ellipse cx="84" cy="108" rx="9" ry="16" fill="#fff" opacity="0.35" transform="rotate(-20 84 108)" />
    </g>
  );
}

interface PartProps {
  species: SpeciesId;
  p: Palette;
  age: number;
  fur: string;
  belly: string;
  iris: string;
}

function Mammal({ species, p, age, fur, belly, iris }: PartProps) {
  const bs = 0.78 + 0.22 * age;
  const hs = 1.16 - 0.16 * age;
  const es = 1.35 - 0.35 * age;
  const bodyY = 202 - 48 * bs;
  const headY = bodyY - 48 * bs - 18 * hs + 14;
  const dark = species === 'panda-roux' ? p.furDark : p.fur;

  return (
    <g>
      <g transform={`translate(100 ${bodyY}) scale(${bs})`}>
        <Tail species={species} p={p} fur={fur} />
        <ellipse cx="0" cy="0" rx="42" ry="48" fill={species === 'panda-roux' ? p.furDark : fur} />
        {species !== 'panda-roux' && <ellipse cx="0" cy="8" rx="25" ry="36" fill={belly} opacity={species === 'loutre' ? 0.9 : 1} />}
        {species === 'chat' && <TabbyStripes color={p.furDark} />}
        <ellipse cx="-17" cy="44" rx="13" ry="8" fill={species === 'renard' ? p.furDark : dark} />
        <ellipse cx="17" cy="44" rx="13" ry="8" fill={species === 'renard' ? p.furDark : dark} />
      </g>
      <g transform={`translate(100 ${headY}) scale(${hs})`}>
        <Ears species={species} p={p} fur={fur} />
        <ellipse cx="0" cy="0" rx={species === 'loutre' ? 40 : 44} ry={species === 'loutre' ? 34 : 38} fill={fur} />
        <Face species={species} p={p} belly={belly} />
        <Eye x={-17} es={es} iris={iris} slit={species === 'chat'} />
        <Eye x={17} es={es} iris={iris} slit={species === 'chat'} />
        <Muzzle species={species} p={p} />
      </g>
    </g>
  );
}

function Tail({ species, p, fur }: { species: SpeciesId; p: Palette; fur: string }) {
  switch (species) {
    case 'renard':
      return (
        <g>
          <path d="M30 30 C 70 30 82 -10 70 -40 C 92 -20 96 30 60 50 C 46 56 34 46 30 30 Z" fill={fur} />
          <path d="M70 -40 C 80 -30 82 -18 80 -8 C 72 -12 66 -24 70 -40 Z" fill={p.belly} />
        </g>
      );
    case 'panda-roux':
      return (
        <g>
          <path d="M28 28 C 66 34 86 4 82 -34 C 100 -8 98 40 58 52 C 44 56 32 44 28 28 Z" fill={p.fur} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${46 + i * 12} ${40 - i * 22} q 10 -2 16 -12`} stroke={lighten(p.fur, 0.35)} strokeWidth="6" fill="none" strokeLinecap="round" />
          ))}
        </g>
      );
    case 'chat':
      return <path d="M34 34 C 70 40 78 0 64 -30 C 60 -38 70 -42 74 -34 C 92 4 76 54 40 48 Z" fill={fur} />;
    case 'loutre':
      return <path d="M30 34 C 60 46 92 44 104 30 C 98 52 62 60 34 48 Z" fill={p.furDark} />;
    case 'loup':
      return (
        <g>
          <path d="M32 30 C 64 34 80 6 74 -22 C 92 0 92 38 56 52 C 44 56 34 46 32 30 Z" fill={fur} />
          <path d="M74 -22 C 80 -14 84 -4 82 6 C 76 0 72 -10 74 -22 Z" fill={p.furDark} />
        </g>
      );
    default:
      return null;
  }
}

function Ears({ species, p, fur }: { species: SpeciesId; p: Palette; fur: string }) {
  const pair = (d: string, inner: string, innerFill: string, tip?: string) => (
    <>
      {[1, -1].map((sx) => (
        <g key={sx} transform={`scale(${sx} 1)`}>
          <path d={d} fill={fur} />
          <path d={inner} fill={innerFill} />
          {tip && <path d={tip} fill={p.furDark} />}
        </g>
      ))}
    </>
  );
  switch (species) {
    case 'renard':
      return pair('M-40 -14 L-36 -66 L-6 -32 Z', 'M-34 -20 L-32 -54 L-14 -32 Z', p.inner, 'M-38 -50 L-36 -66 L-27 -56 Z');
    case 'loup':
      return pair('M-38 -16 L-32 -62 L-8 -32 Z', 'M-32 -22 L-29 -50 L-15 -32 Z', p.inner, 'M-34 -52 L-32 -62 L-26 -55 Z');
    case 'chat':
      return pair('M-40 -12 L-34 -56 L-10 -32 Z', 'M-34 -18 L-31 -46 L-16 -31 Z', p.inner);
    case 'panda-roux':
      return pair('M-44 -16 C -48 -44 -38 -58 -26 -54 C -16 -48 -12 -38 -12 -32 Z', 'M-40 -20 C -42 -40 -36 -50 -28 -48 C -22 -44 -20 -38 -20 -34 Z', p.furDark);
    case 'loutre':
      return pair('M-40 -16 C -48 -18 -48 -30 -38 -30 C -34 -28 -32 -22 -34 -16 Z', 'M-40 -19 C -44 -20 -44 -26 -39 -26 Z', p.inner);
    default:
      return null;
  }
}

function Face({ species, p, belly }: { species: SpeciesId; p: Palette; belly: string }) {
  switch (species) {
    case 'renard':
      return <path d="M-44 4 C -30 8 -14 10 0 30 C 14 10 30 8 44 4 C 42 26 24 38 0 38 C -24 38 -42 26 -44 4 Z" fill={belly} />;
    case 'loup':
      return <path d="M-40 10 C -26 6 -12 8 0 2 C 12 8 26 6 40 10 C 36 30 20 38 0 38 C -20 38 -36 30 -40 10 Z" fill={belly} />;
    case 'panda-roux':
      return (
        <g>
          <path d="M-36 14 C -24 6 -10 10 0 6 C 10 10 24 6 36 14 C 32 32 18 38 0 38 C -18 38 -32 32 -36 14 Z" fill={p.belly} />
          <ellipse cx="-19" cy="-17" rx="8" ry="5" fill={p.belly} />
          <ellipse cx="19" cy="-17" rx="8" ry="5" fill={p.belly} />
          <path d="M-20 6 C -22 16 -18 24 -12 30" stroke={p.furDark} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d="M20 6 C 22 16 18 24 12 30" stroke={p.furDark} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case 'chat':
      return (
        <g stroke={p.furDark} strokeWidth="3" strokeLinecap="round" opacity="0.75">
          <path d="M0 -36 L0 -22" />
          <path d="M-9 -34 L-7 -22" />
          <path d="M9 -34 L7 -22" />
          <path d="M-44 0 L-32 2" />
          <path d="M44 0 L32 2" />
          <ellipse cx="0" cy="18" rx="18" ry="12" fill={belly} stroke="none" opacity="1" />
        </g>
      );
    case 'loutre':
      return <ellipse cx="0" cy="16" rx="24" ry="16" fill={p.belly} />;
    default:
      return null;
  }
}

function Eye({ x, es, iris, slit }: { x: number; es: number; iris: string; slit: boolean }) {
  const r = 7.5 * es;
  return (
    <g transform={`translate(${x} -2)`}>
      <ellipse cx="0" cy="0" rx={r} ry={r * 1.05} fill="#1a1210" />
      <ellipse cx="0" cy="0" rx={r * 0.82} ry={r * 0.86} fill={iris} />
      {slit ? (
        <ellipse cx="0" cy="0" rx={r * 0.22} ry={r * 0.75} fill="#120c0a" />
      ) : (
        <circle cx="0" cy="0" r={r * 0.46} fill="#120c0a" />
      )}
      <circle cx={-r * 0.32} cy={-r * 0.38} r={r * 0.28} fill="#fff" />
      <circle cx={r * 0.3} cy={r * 0.3} r={r * 0.12} fill="#fff" opacity="0.8" />
    </g>
  );
}

function Muzzle({ species, p }: { species: SpeciesId; p: Palette }) {
  const whiskers = species === 'chat' || species === 'loutre';
  return (
    <g>
      <path d="M-6 10 C -6 7 6 7 6 10 C 6 14 2 16 0 17 C -2 16 -6 14 -6 10 Z" fill={p.nose} />
      <path d="M0 17 L0 21 M0 21 C -3 25 -7 25 -9 22 M0 21 C 3 25 7 25 9 22" stroke={p.furDark} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {whiskers && (
        <g stroke="#fff" strokeWidth="1" opacity="0.85">
          <path d="M-12 18 L-38 14 M-12 21 L-38 22 M12 18 L38 14 M12 21 L38 22" />
        </g>
      )}
    </g>
  );
}

function TabbyStripes({ color }: { color: string }) {
  return (
    <g stroke={color} strokeWidth="4" strokeLinecap="round" opacity="0.55" fill="none">
      <path d="M-40 -10 q 8 4 12 0" />
      <path d="M-42 6 q 8 4 12 0" />
      <path d="M40 -10 q -8 4 -12 0" />
      <path d="M42 6 q -8 4 -12 0" />
    </g>
  );
}

function Owl({ p, age, fur, belly }: { p: Palette; age: number; fur: string; belly: string }) {
  const s = 0.82 + 0.18 * age;
  const es = 1.3 - 0.3 * age;
  const cy = 202 - 92 * s;
  return (
    <g transform={`translate(100 ${cy}) scale(${s})`}>
      <path d="M0 -84 C 52 -84 62 -30 60 20 C 58 66 34 92 0 92 C -34 92 -58 66 -60 20 C -62 -30 -52 -84 0 -84 Z" fill={fur} />
      <path d="M0 -6 C 34 -6 44 30 40 56 C 36 80 20 90 0 90 C -20 90 -36 80 -40 56 C -44 30 -34 -6 0 -6 Z" fill={belly} />
      {[[-18, 30], [14, 40], [-6, 58], [20, 66], [-22, 72], [4, 80]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill={p.furDark} opacity="0.7" />
      ))}
      {[1, -1].map((sx) => (
        <g key={sx} transform={`scale(${sx} 1)`}>
          <path d="M-56 0 C -78 20 -76 64 -48 84 C -42 60 -40 24 -56 0 Z" fill={p.furDark} />
          {[[-62, 30], [-60, 50], [-54, 68]].map(([x, y]) => (
            <circle key={y} cx={x} cy={y} r="2.4" fill="#fff" opacity="0.7" />
          ))}
        </g>
      ))}
      <path d="M0 -24 C -10 -50 -48 -54 -50 -24 C -52 6 -24 24 0 34 C 24 24 52 6 50 -24 C 48 -54 10 -50 0 -24 Z" fill={belly} stroke={p.inner} strokeWidth="5" />
      {[-21, 21].map((x) => (
        <g key={x} transform={`translate(${x} -16)`}>
          <ellipse rx={9 * es} ry={10 * es} fill={p.eye} />
          <circle cx={-3 * es} cy={-4 * es} r={3 * es} fill="#fff" />
          <circle cx={3 * es} cy={3 * es} r={1.2 * es} fill="#fff" opacity="0.8" />
        </g>
      ))}
      <path d="M0 -8 C -5 -6 -5 4 0 12 C 5 4 5 -6 0 -8 Z" fill={p.nose} />
      {[-14, 14].map((x) => (
        <g key={x} fill="#5b4a3c">
          <ellipse cx={x - 5} cy="92" rx="3" ry="5" />
          <ellipse cx={x} cy="93" rx="3" ry="5" />
          <ellipse cx={x + 5} cy="92" rx="3" ry="5" />
        </g>
      ))}
    </g>
  );
}

function Sparkles() {
  const star = (x: number, y: number, r: number): ReactNode => (
    <path key={`${x}${y}`} d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill="#ffd34d" className="sparkle" />
  );
  return <g>{[star(30, 60, 9), star(172, 48, 7), star(162, 150, 8), star(40, 160, 6)]}</g>;
}

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount)),
  );
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
const lighten = (hex: string, a: number) => shade(hex, a);
const darken = (hex: string, a: number) => shade(hex, -a);
