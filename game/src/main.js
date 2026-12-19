// SENJA DI ATAS LAUT — game terbang chase-view orisinal.
// Tembus 8 ring emas berurutan di atas kepulauan senja, jaga bahan bakar
// dan waktu, lalu mendarat pelan di landasan pulau terakhir.
// Kontrol: mouse mengemudi (roll/pitch), W/S atau roda mouse = gas,
// panah / A D = pitch & roll, R = ulang, M = senyap, Enter/klik = mulai.

import { RINGS, RING_RADIUS, RUNWAY, terrainHeight, onRunway } from './world.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { applyShot } from './shots.js';
import { ensureAudio, engineSound, ringSound, missSound, winSound, crashSound, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let W = 1280, H = 720;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function freshState() {
  return {
    mode: 'title',
    x: 0, y: 340, z: 0,
    heading: 0, roll: 0, pitch: 0,
    throttle: 0.62, speedKt: 104,
    score: 0, nextRing: 0,
    ringResults: RINGS.map(() => null),
    timeLeft: 125, fuel: 100, elapsed: 0,
    flash: '', flashColor: '#ffd76a', flashT: 0,
    endReason: '', particles: [], combo: 0,
  };
}
let state = freshState();
if (shot) { applyShot(state, shot); state.frozen = true; }

const keys = new Set();
const mouse = { x: 0.5, y: 0.5, active: false };

function announce(text) { statusEl.textContent = text; }

function startFlight() {
  ensureAudio();
  const keepFrozen = state.frozen;
  state = freshState();
  state.mode = 'play';
  state.frozen = keepFrozen && false;
  announce('Terbang! Tembus ring 1 di depan.');
}
function endFlight(won, reason) {
  state.mode = won ? 'win' : 'loss';
  state.endReason = reason;
  if (won) {
    state.score += Math.round(state.timeLeft) * 20 + Math.round(state.fuel) * 15;
    winSound();
  } else crashSound();
  engineSound(0, false);
  announce(`${won ? 'Menang' : 'Kalah'}: ${reason} Skor ${state.score}.`);
}

function burst(color, n = 42) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 60 + Math.random() * 260;
    state.particles.push({
      x: W / 2, y: H * 0.55,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      r: 2.5 + Math.random() * 4.5, life: 1, color,
    });
  }
}

function update(dt) {
  if (state.mode !== 'play') { engineSound(0, false); return; }
  state.elapsed += dt;
  state.timeLeft -= dt;
  if (state.flashT > 0) state.flashT -= dt;

  // --- Input kemudi: mouse + keyboard ---
  let rollInput = 0, pitchInput = 0;
  if (mouse.active) {
    rollInput += Math.max(-1, Math.min(1, (mouse.x - 0.5) * 2.6));
    pitchInput += Math.max(-1, Math.min(1, (0.5 - mouse.y) * 2.4));
  }
  if (keys.has('arrowleft') || keys.has('a')) rollInput -= 1;
  if (keys.has('arrowright') || keys.has('d')) rollInput += 1;
  if (keys.has('arrowup')) pitchInput += 1;
  if (keys.has('arrowdown')) pitchInput -= 1;
  if (keys.has('w')) state.throttle = Math.min(1, state.throttle + dt * 0.55);
  if (keys.has('s')) state.throttle = Math.max(0, state.throttle - dt * 0.55);
  if (state.fuel <= 0) state.throttle = Math.max(0, state.throttle - dt * 0.4);

  const targetRoll = Math.max(-1, Math.min(1, rollInput)) * 0.85;
  const targetPitch = Math.max(-1, Math.min(1, pitchInput)) * 0.55;
  state.roll += (targetRoll - state.roll) * Math.min(1, dt * 4.2);
  state.pitch += (targetPitch - state.pitch) * Math.min(1, dt * 3.6);

  // --- Fisika sederhana tapi terasa: gas, stall, bank = belok ---
  const targetSpeed = 42 + state.throttle * 118 - state.pitch * 34;
  state.speedKt += (targetSpeed - state.speedKt) * Math.min(1, dt * 0.85);
  state.heading += Math.sin(state.roll) * dt * 0.62 * (state.speedKt / 110);
  const v = state.speedKt * 1.55; // m/detik di dunia rute
  const prevZ = state.z;
  state.x += Math.sin(state.heading) * v * dt;
  state.z += Math.cos(state.heading) * v * dt;
  const lift = state.speedKt < 58 ? -26 : 0; // stall: hidung jatuh
  state.y += (state.pitch * v * 0.52 + lift) * dt;
  state.y = Math.min(state.y, 980);
  state.fuel -= dt * (0.65 + state.throttle * 1.25);
  engineSound(state.throttle, true);

  // Partikel.
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.life -= dt * 0.9;
  }
  state.particles = state.particles.filter((p) => p.life > 0);

  // --- Ring berurutan ---
  if (state.nextRing < RINGS.length) {
    const ring = RINGS[state.nextRing];
    if (prevZ < ring.z && state.z >= ring.z) {
      const d = Math.hypot(state.x - ring.x, state.y - ring.y);
      if (d <= RING_RADIUS) {
        state.ringResults[state.nextRing] = 'hit';
        state.combo += 1;
        const gained = 1000 + state.combo * 200;
        state.score += gained;
        state.fuel = Math.min(100, state.fuel + 3);
        state.timeLeft += 4;
        state.flash = `RING ${state.nextRing + 1} TEMBUS! +${gained}`;
        state.flashColor = '#3cff96';
        state.flashT = 1.8;
        burst('#ffd76a');
        ringSound(state.combo);
        announce(`Ring ${state.nextRing + 1} tembus. Skor ${state.score}.`);
      } else {
        state.ringResults[state.nextRing] = 'miss';
        state.combo = 0;
        state.flash = `RING ${state.nextRing + 1} LEWAT…`;
        state.flashColor = '#ff7060';
        state.flashT = 1.8;
        missSound();
        announce(`Ring ${state.nextRing + 1} terlewat. Lanjut ke ring berikutnya.`);
      }
      state.nextRing += 1;
      if (state.nextRing >= RINGS.length) {
        state.flash = 'SEMUA RING — MENDARAT DI LANDASAN!';
        state.flashT = 2.4;
      }
    }
  }

  // --- Mendarat / jatuh / waktu habis ---
  const ground = terrainHeight(state.x, state.z);
  const overRunway = onRunway(state.x, state.z);
  if (state.nextRing >= RINGS.length && overRunway && state.y <= RUNWAY.alt + 24) {
    if (state.speedKt <= 108 && Math.abs(state.roll) < 0.55) {
      state.y = RUNWAY.alt + 8;
      endFlight(true, 'Roda menyentuh landasan pulau tepat saat matahari tenggelam.');
      burst('#3cff96', 70);
      return;
    }
    endFlight(false, 'Mendarat terlalu cepat — pesawat terpental keluar landasan.');
    return;
  }
  if (state.y <= ground + 6) {
    endFlight(false, ground > 8
      ? 'Pesawat menabrak lereng pulau di cahaya senja.'
      : 'Pesawat menyentuh laut dan tenggelam perlahan.');
    return;
  }
  if (state.timeLeft <= 0) {
    endFlight(false, 'Matahari tenggelam — gelap total, rute tak terlihat lagi.');
    return;
  }
  if (state.z > RUNWAY.z + RUNWAY.length + 700) {
    endFlight(false, 'Melewati pulau landasan — tak ada tempat mendarat lagi.');
  }
}

let last = performance.now();
let clock = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  clock += state.frozen ? 0 : dt;
  if (!state.frozen) update(dt);
  drawScene(ctx, state, W, H, state.frozen ? 7.3 : clock);
  if (state.mode === 'play') drawHud(ctx, state, W, H);
  else if (state.mode === 'title') { drawTitle(ctx, W, H, state.frozen ? 7.3 : clock); }
  else { drawEnd(ctx, state, W, H, state.mode === 'win'); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  keys.add(key);
  if (key === 'm') announce(toggleMute() ? 'Suara senyap.' : 'Suara menyala.');
  if (key === 'r' || key === 'enter' || key === ' ') {
    if (state.mode !== 'play' || key === 'r') startFlight();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointermove', (e) => {
  mouse.x = e.clientX / W;
  mouse.y = e.clientY / H;
  mouse.active = true;
});
canvas.addEventListener('pointerdown', (e) => {
  mouse.x = e.clientX / W;
  mouse.y = e.clientY / H;
  mouse.active = true;
  ensureAudio();
  if (state.mode !== 'play') startFlight();
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  state.throttle = Math.max(0, Math.min(1, state.throttle - Math.sign(e.deltaY) * 0.07));
}, { passive: false });

// Kait uji: state terbaca untuk play-test otomatis (input tetap asli).
window.SENJA = { get state() { return state; }, startFlight };
announce('Senja di Atas Laut. Klik MULAI TERBANG atau tekan Enter.');
