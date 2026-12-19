// State screenshot deterministik (?shot=title|ring|runway|win): pose pesawat,
// ring, dan HUD yang sama seperti permainan asli, dibekukan untuk kamera.

import { RINGS } from './world.js';

export function applyShot(state, shot) {
  if (shot === 'title') {
    state.mode = 'title';
    state.x = -120; state.y = 340; state.z = 60;
    state.heading = 0.06; state.roll = -0.16; state.pitch = 0.05;
    state.throttle = 0.72; state.speedKt = 118;
    state.score = 0; state.nextRing = 0;
    state.ringResults = RINGS.map(() => null);
    state.timeLeft = 150; state.fuel = 100; state.elapsed = 0;
  } else if (shot === 'ring') {
    state.mode = 'play';
    const ring = RINGS[2];
    state.x = ring.x - 90; state.y = ring.y + 26; state.z = ring.z - 620;
    state.heading = 0.14; state.roll = 0.3; state.pitch = 0.03;
    state.throttle = 0.78; state.speedKt = 126;
    state.score = 2400; state.nextRing = 2;
    state.ringResults = RINGS.map((_, i) => (i < 2 ? 'hit' : null));
    state.timeLeft = 112; state.fuel = 74; state.elapsed = 38;
    state.flash = 'RING 2 TEMBUS! +1200';
    state.flashColor = '#3cff96';
    state.flashT = 2;
  } else if (shot === 'runway') {
    state.mode = 'play';
    state.x = -150; state.y = 215; state.z = 6920;
    state.heading = 0.1; state.roll = -0.1; state.pitch = -0.06;
    state.throttle = 0.42; state.speedKt = 88;
    state.score = 9400; state.nextRing = RINGS.length;
    state.ringResults = RINGS.map(() => 'hit');
    state.timeLeft = 47; state.fuel = 38; state.elapsed = 103;
    state.flash = 'SEMUA RING TEMBUS!';
    state.flashColor = '#ffd76a';
    state.flashT = 2;
  } else if (shot === 'win') {
    state.mode = 'win';
    state.x = -140; state.y = 190; state.z = 7250;
    state.heading = 0; state.roll = 0.04; state.pitch = 0;
    state.throttle = 0.18; state.speedKt = 42;
    state.score = 12450; state.nextRing = RINGS.length;
    state.ringResults = RINGS.map(() => 'hit');
    state.timeLeft = 39; state.fuel = 31; state.elapsed = 111;
    state.endReason = 'Roda menyentuh landasan pulau tepat saat matahari tenggelam.';
  } else if (shot === 'loss') {
    state.mode = 'loss';
    state.x = 240; state.y = 90; state.z = 3300;
    state.heading = 0.3; state.roll = 0.5; state.pitch = -0.3;
    state.throttle = 0.2; state.speedKt = 64;
    state.score = 3600; state.nextRing = 3;
    state.ringResults = RINGS.map((_, i) => (i < 3 ? 'hit' : null));
    state.timeLeft = 88; state.fuel = 0; state.elapsed = 62;
    state.endReason = 'Bahan bakar habis di atas laut — pesawat meluncur jatuh.';
  }
  return state;
}
