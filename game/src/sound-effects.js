// Tiny procedural sound effects with WebAudio — soft plucked notes in a
// pentatonic scale, so every correct find rings like a festival chime.
// No audio files, and nothing plays until the first click or key press.

let audio = null;
let muted = false;

function ensureAudio() {
  if (!audio) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    audio = new Factory();
  }
  if (audio.state === 'suspended') audio.resume();
  return audio;
}

function pluck(freq, delay, length, volume, type = 'sine') {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

// Rising notes as the streak grows: C5 D5 E5 G5 A5 C6.
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

export const sound = {
  unlock() { ensureAudio(); },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted() { return muted; },
  found(streak) {
    const note = SCALE[Math.min(streak, SCALE.length - 1)];
    pluck(note, 0, 0.7, 0.16, 'triangle');
    pluck(note * 2, 0.02, 0.45, 0.05);
  },
  wrong() {
    pluck(196, 0, 0.28, 0.12, 'sawtooth');
    pluck(185, 0.05, 0.3, 0.08, 'sawtooth');
  },
  hint() {
    pluck(1318.5, 0, 0.5, 0.08);
    pluck(1567.98, 0.12, 0.6, 0.08);
  },
  levelClear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, i * 0.11, 0.8, 0.14, 'triangle'));
  },
  fanfare() {
    [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5].forEach((f, i) => {
      pluck(f, i * 0.13, 1.1, 0.15, 'triangle');
      pluck(f / 2, i * 0.13, 1.1, 0.05);
    });
  },
  gameOver() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => pluck(f, i * 0.16, 0.7, 0.12, 'triangle'));
  },
  click() { pluck(880, 0, 0.12, 0.05, 'triangle'); },
};
