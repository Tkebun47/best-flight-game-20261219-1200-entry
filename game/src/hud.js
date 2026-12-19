// HUD instrumen menyala SENJA DI ATAS LAUT: pita altitude + speed besar,
// kompas heading, skor/ring/timer/bahan bakar, horizon buatan, panah target,
// plus layar judul, menang, dan kalah. Semua teks besar kontras tinggi.

import { RINGS, RUNWAY } from './world.js';

const GOLD = '#ffd76a';
const CREAM = '#fff3d6';
const PANEL = 'rgba(8,16,38,0.72)';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = 'rgba(255,190,100,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}

function bigText(ctx, text, x, y, size, color = CREAM, align = 'center') {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(20,8,0,0.85)';
  ctx.lineWidth = Math.max(3, size / 9);
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function tape(ctx, x, y, w, h, value, step, label, unit, color) {
  panel(ctx, x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.clip();
  const pxPerUnit = h / (step * 4.4);
  const base = Math.floor(value / step) * step;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let v = base - step * 3; v <= base + step * 3; v += step) {
    const ty = y + h / 2 - (v - value) * pxPerUnit;
    if (ty < y + 8 || ty > y + h - 8) continue;
    ctx.strokeStyle = 'rgba(255,243,214,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, ty);
    ctx.lineTo(x + 26, ty);
    ctx.moveTo(x + w - 26, ty);
    ctx.lineTo(x + w - 8, ty);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,243,214,0.85)';
    ctx.fillText(String(Math.round(v)), x + w / 2, ty);
  }
  ctx.restore();
  // Jendela nilai sekarang: angka raksasa.
  ctx.fillStyle = '#0a1736';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - 4, y + h / 2 - 30, w + 8, 60, 10);
  ctx.fill();
  ctx.stroke();
  bigText(ctx, String(Math.round(value)), x + w / 2, y + h / 2 - 6, 40, color);
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  ctx.fillText(unit, x + w / 2, y + h / 2 + 19);
  bigText(ctx, label, x + w / 2, y - 18, 21, GOLD);
}

function compass(ctx, w, headingDeg) {
  const cw = Math.min(460, w * 0.42), x = w / 2 - cw / 2, y = 16;
  panel(ctx, x, y, cw, 62);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, cw, 62, 14);
  ctx.clip();
  const names = { 0: 'U', 45: 'TL', 90: 'T', 135: 'TG', 180: 'S', 225: 'BD', 270: 'B', 315: 'BL' };
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let d = -90; d <= 90; d += 15) {
    const deg = ((Math.round(headingDeg / 15) * 15 + d) % 360 + 360) % 360;
    const tx = w / 2 + (d - (headingDeg % 15)) * (cw / 150);
    ctx.strokeStyle = 'rgba(255,243,214,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, y + 40);
    ctx.lineTo(tx, y + (deg % 45 === 0 ? 26 : 33));
    ctx.stroke();
    if (deg % 45 === 0) {
      ctx.fillStyle = deg === 0 ? GOLD : CREAM;
      ctx.fillText(names[deg], tx, y + 17);
    }
  }
  ctx.restore();
  // Penunjuk heading + angka besar.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 11, y + 62);
  ctx.lineTo(w / 2 + 11, y + 62);
  ctx.lineTo(w / 2, y + 46);
  ctx.closePath();
  ctx.fill();
  bigText(ctx, `${String(Math.round(headingDeg) % 360).padStart(3, '0')}°`, w / 2, y + 96, 34, GOLD);
  bigText(ctx, 'HEADING', w / 2, y + 124, 16, CREAM);
}

function artificialHorizon(ctx, x, y, r, roll, pitch) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(x, y);
  ctx.rotate(-roll);
  const off = pitch * r * 1.5;
  ctx.fillStyle = '#2c5a96';
  ctx.fillRect(-r * 1.6, -r * 1.6 + off, r * 3.2, r * 1.6);
  ctx.fillStyle = '#8a4a26';
  ctx.fillRect(-r * 1.6, off, r * 3.2, r * 1.6);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-r * 1.6, off);
  ctx.lineTo(r * 1.6, off);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,190,100,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  // Simbol pesawat tetap.
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.62, y);
  ctx.lineTo(x - r * 0.18, y);
  ctx.lineTo(x, y + r * 0.16);
  ctx.lineTo(x + r * 0.18, y);
  ctx.lineTo(x + r * 0.62, y);
  ctx.stroke();
}

export function drawHud(ctx, state, w, h) {
  const headingDeg = ((state.heading * 180 / Math.PI) % 360 + 360) % 360;
  compass(ctx, w, headingDeg);
  tape(ctx, 26, h * 0.3, 118, h * 0.42, state.speedKt, 20, 'SPEED', 'KNOT', '#7ce8ff');
  tape(ctx, w - 144, h * 0.3, 118, h * 0.42, state.y, 100, 'ALTITUDE', 'METER', GOLD);

  // Bar atas kiri: skor + ring. Kanan: timer + bahan bakar.
  panel(ctx, 22, 16, 252, 96);
  bigText(ctx, `SKOR ${state.score}`, 148, 46, 36, GOLD);
  const hits = state.ringResults.filter((r) => r === 'hit').length;
  bigText(ctx, `◎ RING ${hits}/${RINGS.length}`, 148, 86, 27, CREAM);
  panel(ctx, w - 274, 16, 252, 96);
  const mm = Math.floor(Math.max(0, state.timeLeft) / 60);
  const ss = String(Math.floor(Math.max(0, state.timeLeft) % 60)).padStart(2, '0');
  bigText(ctx, `⏱ ${mm}:${ss}`, w - 148, 46, 36, state.timeLeft < 25 ? '#ff7060' : CREAM);
  // Bahan bakar.
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  ctx.beginPath(); ctx.roundRect(w - 248, 72, 200, 20, 9); ctx.fill();
  ctx.fillStyle = state.fuel < 25 ? '#ff5040' : '#ffb347';
  ctx.beginPath(); ctx.roundRect(w - 248, 72, 200 * Math.max(0, state.fuel) / 100, 20, 9); ctx.fill();
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#201004';
  ctx.fillText(`BAHAN BAKAR ${Math.round(state.fuel)}%`, w - 148, 83);

  // Horizon buatan + gas di bawah tengah-kiri/kanan pesawat.
  artificialHorizon(ctx, 104, h - 104, 62, state.roll, state.pitch);
  panel(ctx, w - 196, h - 168, 150, 128);
  bigText(ctx, 'GAS', w - 121, h - 142, 20, GOLD);
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  ctx.beginPath(); ctx.roundRect(w - 176, h - 118, 110, 24, 10); ctx.fill();
  ctx.fillStyle = '#3cff96';
  ctx.beginPath(); ctx.roundRect(w - 176, h - 118, 110 * state.throttle, 24, 10); ctx.fill();
  bigText(ctx, `${Math.round(state.throttle * 100)}%`, w - 121, h - 68, 32, CREAM);

  // Banner objektif + panah ke target.
  const target = state.nextRing < RINGS.length ? RINGS[state.nextRing] : { x: RUNWAY.x, y: RUNWAY.alt, z: RUNWAY.z + 300 };
  const dx = target.x - state.x, dz = target.z - state.z;
  const dist = Math.max(0, Math.round(Math.hypot(dx, dz)));
  const label = state.nextRing < RINGS.length
    ? `TEMBUS RING ${state.nextRing + 1} — ${dist} m`
    : `MENDARAT DI LANDASAN — ${dist} m`;
  panel(ctx, w / 2 - 262, h - 76, 524, 56);
  bigText(ctx, label, w / 2, h - 47, 29, GOLD);
  const bearing = Math.atan2(dx, dz) - state.heading;
  const ax = w / 2 + Math.sin(bearing) * 150;
  const ay = h * 0.34 - Math.cos(bearing) * 26;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(bearing);
  ctx.fillStyle = GOLD;
  ctx.shadowColor = '#ffb347';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(0, -26); ctx.lineTo(17, 14); ctx.lineTo(0, 4); ctx.lineTo(-17, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (state.flash && state.flashT > 0) {
    bigText(ctx, state.flash, w / 2, h * 0.29, 54, state.flashColor || GOLD);
  }
  if (state.y < 130 && state.nextRing >= RINGS.length) {
    bigText(ctx, state.speedKt > 105 ? 'TERLALU CEPAT — KURANGI GAS (S)' : 'SIAP MENDARAT — TURUN PELAN', w / 2, h * 0.17, 32, state.speedKt > 105 ? '#ff7060' : '#3cff96');
  }
}

export function drawTitle(ctx, w, h, t) {
  const grad = ctx.createLinearGradient(0, h * 0.08, 0, h * 0.42);
  grad.addColorStop(0, 'rgba(8,14,38,0)');
  grad.addColorStop(0.5, 'rgba(8,14,38,0.55)');
  grad.addColorStop(1, 'rgba(8,14,38,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, h * 0.05, w, h * 0.4);
  bigText(ctx, 'SENJA DI ATAS LAUT', w / 2, h * 0.16, Math.min(92, w * 0.072), GOLD);
  bigText(ctx, 'Tembus 8 ring emas di atas kepulauan, lalu mendarat sebelum gelap!', w / 2, h * 0.255, 30, CREAM);
  const pulse = 1 + Math.sin(t * 3.4) * 0.03;
  ctx.save();
  ctx.translate(w / 2, h * 0.86);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e86a1e';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-210, -42, 420, 84, 42);
  ctx.fill();
  ctx.stroke();
  bigText(ctx, '▶  MULAI TERBANG', 0, 2, 40, '#fff8ea');
  ctx.restore();
  bigText(ctx, 'Mouse: kemudi   •   W/S: gas   •   Panah/A D: pitch & roll   •   R: ulang', w / 2, h * 0.945, 24, CREAM);
}

export function drawEnd(ctx, state, w, h, won) {
  ctx.fillStyle = won ? 'rgba(10,26,20,0.4)' : 'rgba(30,8,10,0.48)';
  ctx.fillRect(0, 0, w, h);
  bigText(ctx, won ? '★ MENDARAT SEMPURNA! ★' : 'PESAWAT JATUH', w / 2, h * 0.2, Math.min(84, w * 0.064), won ? '#3cff96' : '#ff7060');
  bigText(ctx, state.endReason, w / 2, h * 0.305, 32, CREAM);
  const hits = state.ringResults.filter((r) => r === 'hit').length;
  panel(ctx, w / 2 - 300, h * 0.37, 600, 196);
  bigText(ctx, `SKOR AKHIR  ${state.score}`, w / 2, h * 0.37 + 52, 52, GOLD);
  bigText(ctx, `Ring tembus ${hits}/${RINGS.length}   •   Waktu ${Math.round(state.elapsed)} detik`, w / 2, h * 0.37 + 112, 30, CREAM);
  bigText(ctx, `Bahan bakar sisa ${Math.max(0, Math.round(state.fuel))}%`, w / 2, h * 0.37 + 156, 28, CREAM);
  ctx.fillStyle = '#e86a1e';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 190, h * 0.74, 380, 80, 40);
  ctx.fill();
  ctx.stroke();
  bigText(ctx, won ? '↻  TERBANG LAGI' : '↻  COBA LAGI', w / 2, h * 0.74 + 42, 38, '#fff8ea');
  bigText(ctx, 'atau tekan R / Enter', w / 2, h * 0.74 + 112, 23, CREAM);
}
