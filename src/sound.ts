/** Effets courts générés en Web Audio : aucun fichier à charger, rien qui ne marche hors ligne. */
let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

function audio(): AudioContext | null {
  if (!enabled) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = 'sine', gain = 0.12) {
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = a.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export const sfx = {
  correct: () => {
    tone(660, 0, 0.12);
    tone(990, 0.08, 0.18);
  },
  wrong: () => tone(220, 0, 0.25, 'triangle', 0.08),
  tap: () => tone(520, 0, 0.04, 'sine', 0.04),
  levelUp: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25)),
  record: () => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle')),
};
