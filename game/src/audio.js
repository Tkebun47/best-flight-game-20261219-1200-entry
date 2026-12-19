// Suara prosedural WebAudio: dengung mesin mengikuti gas, denting ring,
// bunyi mendarat dan jatuh. Tanpa file audio, tanpa jaringan.

let ctx = null;
let engineOsc = null;
let engineGain = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 70;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
  } catch { ctx = null; }
}

export function engineSound(throttle, flying) {
  if (!ctx || !engineOsc) return;
  const target = muted || !flying ? 0 : 0.018 + throttle * 0.05;
  engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
  engineOsc.frequency.setTargetAtTime(55 + throttle * 95, ctx.currentTime, 0.12);
}

function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function ringSound(combo) {
  tone(660 + combo * 60, 0.22, 'sine', 0.2);
  tone(990 + combo * 60, 0.34, 'sine', 0.16, 0.09);
}
export function missSound() { tone(220, 0.35, 'triangle', 0.14, 0, 150); }
export function winSound() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.18, i * 0.14)); }
export function crashSound() { tone(160, 0.8, 'sawtooth', 0.22, 0, 40); tone(90, 1, 'square', 0.12, 0.05, 34); }
export function toggleMute() { muted = !muted; return muted; }
