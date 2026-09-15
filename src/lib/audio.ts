/**
 * Tiny Web Audio chimes. Unlocked on the first tap so iOS is not silent.
 * Completely offline — no files, no network.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  getCtx();
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain = 0.08) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.02);
}

export function playCorrect() {
  tone(523.25, 0, 0.12, "sine", 0.07);
  tone(659.25, 0.08, 0.16, "sine", 0.07);
}

export function playWrong() {
  tone(196, 0, 0.18, "triangle", 0.05);
}

export function playComplete() {
  tone(523.25, 0, 0.14, "sine", 0.07);
  tone(659.25, 0.1, 0.14, "sine", 0.07);
  tone(783.99, 0.2, 0.22, "sine", 0.08);
}

export function playFlip() {
  tone(440, 0, 0.06, "triangle", 0.04);
}

/** A soft UI tap — button presses, picking up a piece. */
export function playTap() {
  tone(880, 0, 0.045, "sine", 0.035);
}

/** A short rising whoosh — used for swipe-away cards and page turns. */
export function playSwipe(rightward = true) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = "sine";
  const start = rightward ? 300 : 500;
  const end = rightward ? 700 : 260;
  osc.frequency.setValueAtTime(start, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(end, c.currentTime + 0.16);
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.18);
  osc.connect(g);
  g.connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + 0.2);
}

/** A light "pop" — collecting a coin/diya, placing a piece. */
export function playPop() {
  tone(660, 0, 0.05, "triangle", 0.05);
  tone(990, 0.03, 0.06, "sine", 0.04);
}

/** Footstep-like tick for maze movement — distinct from the coin pop. */
export function playStep() {
  tone(220, 0, 0.04, "square", 0.02);
}

/** One musical note (used by the rhythm game). Indian-classical-adjacent
 * scale, but plain equal-tempered frequencies since we have no sample
 * library — good enough for a "repeat the pattern" game. */
export const SWAR_NOTES = {
  sa: 261.63,
  re: 293.66,
  ga: 329.63,
  ma: 349.23,
  pa: 392.0,
  dha: 440.0,
  ni: 493.88,
  saHigh: 523.25,
} as const;
export type SwarNote = keyof typeof SWAR_NOTES;

export function playNote(note: SwarNote, dur = 0.32) {
  tone(SWAR_NOTES[note], 0, dur, "sine", 0.09);
}
