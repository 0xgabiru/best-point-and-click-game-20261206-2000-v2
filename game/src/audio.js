// audio.js — tiny WebAudio synth. No audio files: every sound is an
// oscillator, and the ambient hum is two detuned sines at low gain.
// Everything is guarded so the game plays silently when audio is off.

let ctx = null;
let ambient = null;

function ac(state) {
  if (state.muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(state, freq, dur, type, gain, slideTo) {
  const c = ac(state);
  if (!c) return;
  try {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur + 0.02);
  } catch { /* silent */ }
}

export function playClick(state) { tone(state, 660, 0.07, 'square', 0.05); }
export function playTake(state) { tone(state, 440, 0.12, 'sine', 0.07, 660); }
export function playLamp(state) { tone(state, 180, 0.6, 'sawtooth', 0.05, 720); }
export function playDoor(state) { tone(state, 90, 0.9, 'sawtooth', 0.06, 60); }
export function playKey(state) { tone(state, 880, 0.15, 'sine', 0.06); tone(state, 1320, 0.2, 'sine', 0.04); }

export function startAmbient(state) {
  const c = ac(state);
  if (!c || ambient) return;
  try {
    const g = c.createGain();
    g.gain.value = 0.02;
    g.connect(c.destination);
    const o1 = c.createOscillator();
    const o2 = c.createOscillator();
    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.value = 110;
    o2.frequency.value = 110.7;
    o1.connect(g);
    o2.connect(g);
    o1.start();
    o2.start();
    ambient = { o1, o2, g };
  } catch { /* silent */ }
}

export function stopAmbient() {
  if (!ambient) return;
  try {
    ambient.o1.stop();
    ambient.o2.stop();
  } catch { /* silent */ }
  ambient = null;
}
