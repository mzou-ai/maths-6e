export type SpeciesId = 'renard' | 'panda-roux' | 'chat' | 'loutre' | 'loup' | 'chouette';

export interface Palette {
  fur: string;
  furDark: string;
  belly: string;
  inner: string;
  eye: string;
  nose: string;
  egg: string;
  eggSpots: string;
}

export interface Species {
  id: SpeciesId;
  name: string;
  blurb: string;
  palette: Palette;
}

export const SPECIES: Species[] = [
  {
    id: 'renard',
    name: 'Renard roux',
    blurb: 'Rusé et curieux, il adore les énigmes.',
    palette: { fur: '#d9692b', furDark: '#8a3a12', belly: '#fbf1e4', inner: '#f2c9a5', eye: '#b8862b', nose: '#2b1d16', egg: '#f1b98a', eggSpots: '#c9602a' },
  },
  {
    id: 'panda-roux',
    name: 'Panda roux',
    blurb: 'Calme et têtu, il ne lâche jamais un problème.',
    palette: { fur: '#b8461f', furDark: '#3a1d14', belly: '#fbf5ee', inner: '#fbf5ee', eye: '#3b2416', nose: '#1f1410', egg: '#e6a184', eggSpots: '#7a2d16' },
  },
  {
    id: 'chat',
    name: 'Chat tigré',
    blurb: 'Agile et rapide, champion du calcul mental.',
    palette: { fur: '#9a948c', furDark: '#4d4742', belly: '#ece7df', inner: '#e7a9a2', eye: '#7fae4a', nose: '#d98a8a', egg: '#cdc8c0', eggSpots: '#5d5751' },
  },
  {
    id: 'loutre',
    name: 'Loutre',
    blurb: 'Joueuse et maligne, elle aime les défis.',
    palette: { fur: '#7a5133', furDark: '#4a2f1c', belly: '#d8c3a8', inner: '#5a3a24', eye: '#1e130c', nose: '#1e130c', egg: '#b8916f', eggSpots: '#5a3a24' },
  },
  {
    id: 'loup',
    name: 'Loup gris',
    blurb: 'Fidèle et courageux, il avance en meute.',
    palette: { fur: '#8f939a', furDark: '#4b4f57', belly: '#eef0f2', inner: '#d6c3b5', eye: '#d89b2b', nose: '#1d1f23', egg: '#c5c9cf', eggSpots: '#5b6068' },
  },
  {
    id: 'chouette',
    name: 'Chouette effraie',
    blurb: 'Sage et attentive, elle voit tout, même la nuit.',
    palette: { fur: '#d6a35c', furDark: '#8b6a45', belly: '#fffaf2', inner: '#f3dcc0', eye: '#1b1310', nose: '#e7c9a7', egg: '#efd9b6', eggSpots: '#a9814f' },
  },
];

export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s])) as Record<SpeciesId, Species>;
