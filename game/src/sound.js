// Sound: tiny synthesized effects with WebAudio, no audio files.
// The context is created on the first user gesture; everything is quiet
// until then, and M or the speaker corner toggles mute.

let context = null;

function ensureContext(state) {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

function tone(state, frequency, duration, type, gainValue, slideTo) {
  if (state.muted) return;
  const ctx = ensureContext(state);
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + duration);
}

export function unlockAudio(state) {
  ensureContext(state);
}

export function playChime(state) {
  tone(state, 660, 0.18, 'sine', 0.08);
  setTimeout(() => tone(state, 880, 0.25, 'sine', 0.08), 90);
}

export function playClunk(state) {
  tone(state, 180, 0.12, 'square', 0.05, 120);
}

export function playPour(state) {
  tone(state, 320, 0.5, 'sine', 0.05, 180);
}

export function playStrike(state) {
  tone(state, 1400, 0.08, 'sawtooth', 0.06, 500);
  setTimeout(() => tone(state, 520, 0.4, 'sine', 0.07, 700), 120);
}

export function playStep(state) {
  tone(state, 140, 0.05, 'sine', 0.02);
}
