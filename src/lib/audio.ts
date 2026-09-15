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
