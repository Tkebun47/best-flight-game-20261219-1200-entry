// Render chase-view SENJA DI ATAS LAUT: langit senja berlapis, matahari rendah,
// laut berkilau, pulau + gunung terproyeksi perspektif, ring emas bercahaya,
// landasan pulau berlampu. Kamera di belakang pesawat, yaw mengikuti heading.

import { ISLANDS, RINGS, RING_RADIUS, RUNWAY } from './world.js';
import { drawAircraft } from './plane.js';

export function makeCamera(state, w, h) {
  const f = h * 1.15;
  const horizon = h * 0.52 + state.pitch * h * 0.35;
  const cos = Math.cos(-state.heading), sin = Math.sin(-state.heading);
  return {
    horizon, f,
    project(x, y, z) {
      const dx = x - state.x, dz = z - state.z;
      const rx = dx * cos - dz * sin;
      const rz = dx * sin + dz * cos;
      if (rz < 12) return null;
      return {
        x: w / 2 + (rx / rz) * f,
        y: horizon - ((y - state.y) / rz) * f,
        rz,
        scale: f / rz,
      };
    },
  };
}

function drawSky(ctx, w, h, horizon, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#101c44');
  sky.addColorStop(0.38, '#2c2a63');
  sky.addColorStop(0.66, '#7a3468');
  sky.addColorStop(0.86, '#d95d43');
  sky.addColorStop(1, '#ffb347');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, Math.max(horizon, 0) + 2);
  // Bintang awal malam di atas.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 70; i++) {
    const sx = ((i * 173.3) % w), sy = ((i * 97.7) % (h * 0.3));
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.7 + i));
    ctx.globalAlpha = tw * (1 - sy / (h * 0.34));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Matahari senja besar rendah di horizon, sedikit kanan rute.
  const sunX = w * 0.63, sunY = horizon - h * 0.045, sunR = h * 0.115;
  const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 4.2);
  glow.addColorStop(0, 'rgba(255,190,90,0.85)');
  glow.addColorStop(0.4, 'rgba(255,120,60,0.32)');
  glow.addColorStop(1, 'rgba(255,90,50,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - sunR * 4.2, sunY - sunR * 4.2, sunR * 8.4, sunR * 8.4);
  const sun = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
  sun.addColorStop(0, '#fff3c4');
  sun.addColorStop(0.6, '#ffc65c');
  sun.addColorStop(1, '#ff7a3c');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  // Awan senja berlapis: pita ungu-oranye melayang pelan.
  for (let i = 0; i < 16; i++) {
    const cy = h * 0.06 + ((i * 53) % (h * 0.4));
    const speed = 4 + (i % 4) * 2.2;
    const cx = (((i * 311 + t * speed) % (w + 520)) - 260);
    const cw = 150 + ((i * 67) % 230);
    const warm = cy > h * 0.3;
    ctx.fillStyle = warm ? 'rgba(255,140,90,0.34)' : 'rgba(90,80,150,0.4)';
    for (let puff = 0; puff < 4; puff++) {
      ctx.beginPath();
      ctx.ellipse(cx + puff * cw * 0.24, cy + Math.sin(i + puff) * 5, cw * 0.3, 13 + (i % 3) * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = warm ? 'rgba(255,205,140,0.5)' : 'rgba(170,160,220,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx + cw * 0.35, cy - 8, cw * 0.42, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, w, h, horizon, cam, state, t) {
  const sea = ctx.createLinearGradient(0, horizon, 0, h);
  sea.addColorStop(0, '#c65a3e');
  sea.addColorStop(0.14, '#5d3a63');
  sea.addColorStop(0.45, '#1c2f5e');
  sea.addColorStop(1, '#0a1736');
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, w, h - horizon);
  // Jalan cahaya matahari di air.
  const sunX = w * 0.63;
  const path = ctx.createLinearGradient(0, horizon, 0, h);
  path.addColorStop(0, 'rgba(255,190,100,0.75)');
  path.addColorStop(1, 'rgba(255,140,70,0.05)');
  ctx.fillStyle = path;
  ctx.beginPath();
  ctx.moveTo(sunX - 26, horizon);
  ctx.lineTo(sunX + 26, horizon);
  ctx.lineTo(sunX + w * 0.16, h);
  ctx.lineTo(sunX - w * 0.16, h);
  ctx.closePath();
  ctx.fill();
  // Kilau gelombang: garis pendek terproyeksi, bergerak dengan pesawat.
  ctx.lineCap = 'round';
  for (let i = 0; i < 130; i++) {
    const wz = state.z + 60 + ((i * 137 + Math.floor(state.z / 90) * 90) % 2600);
    const wx = state.x + (((i * 389) % 2400) - 1200);
    const p = cam.project(wx, 0, wz);
    if (!p || p.y < horizon || p.y > h + 10) continue;
    const len = Math.min(90, 900 * p.scale * 0.06);
    const nearSun = Math.max(0, 1 - Math.abs(p.x - sunX) / (w * 0.3));
    ctx.strokeStyle = nearSun > 0.35
      ? `rgba(255,205,130,${0.35 + nearSun * 0.5})`
      : 'rgba(140,190,235,0.4)';
    ctx.lineWidth = Math.max(1.4, p.scale * 1.6);
    ctx.beginPath();
    ctx.moveTo(p.x - len / 2, p.y);
    ctx.lineTo(p.x + len / 2, p.y);
    ctx.stroke();
  }
  void t;
}

function drawIsland(ctx, cam, isl, horizon) {
  const base = cam.project(isl.x, 0, isl.z);
  if (!base || base.rz > 5200) return;
  const rx = isl.r * base.scale, ry = rx * 0.16;
  if (base.x + rx < -80 || base.x - rx > ctx.canvas.width + 80) return;
  // Pasir pantai.
  ctx.fillStyle = '#e8b878';
  ctx.beginPath();
  ctx.ellipse(base.x, base.y, rx, Math.max(ry, 2), 0, 0, Math.PI * 2);
  ctx.fill();
  // Dataran hijau.
  ctx.fillStyle = isl.hue > 0.5 ? '#2e6b46' : '#35704c';
  ctx.beginPath();
  ctx.ellipse(base.x, base.y - ry * 0.18, rx * 0.86, Math.max(ry * 0.82, 2), 0, 0, Math.PI * 2);
  ctx.fill();
  // Gunung kerucut berlapis: sisi gelap + sisi kena senja.
  const peak = cam.project(isl.x, isl.peak, isl.z);
  if (peak && isl.peak > 55) {
    const mw = rx * 0.62;
    ctx.fillStyle = '#24365e';
    ctx.beginPath();
    ctx.moveTo(base.x - mw, base.y - ry * 0.2);
    ctx.lineTo(peak.x, peak.y);
    ctx.lineTo(base.x, base.y - ry * 0.2);
    ctx.closePath();
    ctx.fill();
    const lit = ctx.createLinearGradient(base.x, peak.y, base.x + mw, base.y);
    lit.addColorStop(0, '#8a5a7a');
    lit.addColorStop(1, '#3d5a52');
    ctx.fillStyle = lit;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y - ry * 0.2);
    ctx.lineTo(peak.x, peak.y);
    ctx.lineTo(base.x + mw, base.y - ry * 0.2);
    ctx.closePath();
    ctx.fill();
    // Puncak kena cahaya emas.
    ctx.fillStyle = '#ffb877';
    ctx.beginPath();
    ctx.moveTo(peak.x - mw * 0.13, peak.y + (base.y - peak.y) * 0.16);
    ctx.lineTo(peak.x, peak.y);
    ctx.lineTo(peak.x + mw * 0.13, peak.y + (base.y - peak.y) * 0.16);
    ctx.lineTo(peak.x, peak.y + (base.y - peak.y) * 0.1);
    ctx.closePath();
    ctx.fill();
  }
  // Pohon kelapa siluet di pantai dekat.
  if (base.rz < 2200) {
    ctx.strokeStyle = '#17301f';
    ctx.lineWidth = Math.max(1.6, base.scale * 2.2);
    for (let i = 0; i < isl.palms; i++) {
      const a = (i / isl.palms) * Math.PI * 2 + isl.hue * 3;
      const px = base.x + Math.cos(a) * rx * 0.78;
      const py = base.y + Math.sin(a) * ry * 0.7;
      const ph = Math.min(46, 26 * base.scale + 8);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + ph * 0.14, py - ph * 0.6, px + ph * 0.3, py - ph);
      ctx.stroke();
      for (let frond = 0; frond < 5; frond++) {
        const fa = -0.4 - frond * 0.55;
        ctx.beginPath();
        ctx.moveTo(px + ph * 0.3, py - ph);
        ctx.quadraticCurveTo(
          px + ph * 0.3 + Math.cos(fa) * ph * 0.4, py - ph + Math.sin(fa) * ph * 0.3 - ph * 0.12,
          px + ph * 0.3 + Math.cos(fa) * ph * 0.62, py - ph + Math.sin(fa) * ph * 0.3 + ph * 0.14);
        ctx.stroke();
      }
    }
  }
  void horizon;
}

function drawRing(ctx, cam, ring, index, state, t) {
  const p = cam.project(ring.x, ring.y, ring.z);
  if (!p || p.rz > 4200) return;
  const r = RING_RADIUS * p.scale;
  if (r < 3) return;
  const done = state.ringResults[index] === 'hit';
  const missed = state.ringResults[index] === 'miss';
  const active = index === state.nextRing;
  const color = done ? '#3cff96' : missed ? '#ff5040' : active ? '#ffd76a' : 'rgba(255,190,110,0.55)';
  ctx.save();
  if (active) {
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 34;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, r * 0.09);
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.94, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  // Lampu keliling ring aktif berputar.
  if (active && r > 26) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 1.6;
      ctx.fillStyle = i % 2 ? '#fff3d6' : '#ff9a3c';
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.94, Math.max(2.5, r * 0.045), 0, Math.PI * 2);
      ctx.fill();
    }
    // Nomor ring besar di atasnya.
    ctx.font = `900 ${Math.max(20, Math.min(54, r * 0.42))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6';
    ctx.strokeStyle = 'rgba(40,16,0,0.8)';
    ctx.lineWidth = 5;
    const label = `RING ${index + 1}`;
    ctx.strokeText(label, p.x, p.y - r - 16);
    ctx.fillText(label, p.x, p.y - r - 16);
  }
  ctx.restore();
}

function drawRunway(ctx, cam, state, t) {
  const z0 = RUNWAY.z, z1 = RUNWAY.z + RUNWAY.length;
  const hw = RUNWAY.width / 2;
  const corners = [
    cam.project(RUNWAY.x - hw, RUNWAY.alt, z0),
    cam.project(RUNWAY.x + hw, RUNWAY.alt, z0),
    cam.project(RUNWAY.x + hw, RUNWAY.alt, z1),
    cam.project(RUNWAY.x - hw, RUNWAY.alt, z1),
  ];
  if (corners.some((c) => !c)) return;
  const [a, b, c, d] = corners;
  ctx.fillStyle = '#2a2f3d';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = Math.max(2, a.scale * 2.4);
  ctx.stroke();
  // Garis tengah putus-putus.
  ctx.strokeStyle = '#ffffff';
  for (let i = 0; i < 9; i++) {
    const za = z0 + 60 + i * 95, zb = za + 48;
    const p1 = cam.project(RUNWAY.x, RUNWAY.alt, za);
    const p2 = cam.project(RUNWAY.x, RUNWAY.alt, zb);
    if (!p1 || !p2) continue;
    ctx.lineWidth = Math.max(1.6, p1.scale * 3.2);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  }
  // Ambang landasan: zebra putih.
  for (let i = -3; i <= 3; i++) {
    const p1 = cam.project(RUNWAY.x + i * 11, RUNWAY.alt, z0 + 26);
    const p2 = cam.project(RUNWAY.x + i * 11, RUNWAY.alt, z0 + 86);
    if (!p1 || !p2) continue;
    ctx.lineWidth = Math.max(1.6, p1.scale * 4.4);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  }
  // Lampu tepi landasan berdenyut berurutan (pandu mendarat).
  for (let i = 0; i <= 12; i++) {
    const z = z0 + i * (RUNWAY.length / 12);
    for (const side of [-1, 1]) {
      const p = cam.project(RUNWAY.x + side * (hw + 9), RUNWAY.alt, z);
      if (!p) continue;
      const chase = 0.45 + 0.55 * Math.max(0, Math.sin(t * 5 - i * 0.85));
      ctx.fillStyle = `rgba(255,214,106,${chase})`;
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(2.2, p.scale * 2.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  // Menara + hanggar kecil berlampu di sisi landasan.
  const tower = cam.project(RUNWAY.x + 190, RUNWAY.alt, z0 + 300);
  if (tower) {
    const th = 120 * tower.scale, tw = 34 * tower.scale;
    ctx.fillStyle = '#3a4260';
    ctx.fillRect(tower.x - tw / 2, tower.y - th, tw, th);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(tower.x - tw * 0.75, tower.y - th - 20 * tower.scale, tw * 1.5, 20 * tower.scale);
    ctx.fillStyle = '#dff6ff';
    ctx.fillRect(tower.x - tw * 0.6, tower.y - th - 16 * tower.scale, tw * 1.2, 11 * tower.scale);
  }
  if (state.nextRing >= RINGS.length && state.mode === 'play') {
    const p = cam.project(RUNWAY.x, RUNWAY.alt + 150, z0 + 200);
    if (p) {
      ctx.font = `900 ${Math.max(22, Math.min(56, 44 * p.scale))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = 'rgba(40,16,0,0.85)';
      ctx.lineWidth = 6;
      ctx.strokeText('LANDASAN — MENDARAT!', p.x, p.y);
      ctx.fillText('LANDASAN — MENDARAT!', p.x, p.y);
    }
  }
}

export function drawScene(ctx, state, w, h, t) {
  const cam = makeCamera(state, w, h);
  drawSky(ctx, w, h, cam.horizon, t);
  drawSea(ctx, w, h, cam.horizon, cam, state, t);
  // Pulau jauh dulu, dekat belakangan.
  const sorted = [...ISLANDS].sort((p, q) => (q.z - state.z) - (p.z - state.z));
  for (const isl of sorted) drawIsland(ctx, cam, isl, cam.horizon);
  drawRunway(ctx, cam, state, t);
  for (let i = RINGS.length - 1; i >= 0; i--) drawRing(ctx, cam, RINGS[i], i, state, t);
  // Partikel angin / percikan ring.
  for (const pt of state.particles) {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Pesawat besar di frame, sedikit di bawah tengah.
  const scale = Math.min(w, h) / 620;
  drawAircraft(ctx, w / 2, h * 0.62, scale, state.roll, state.pitch, t, state.throttle);
  return cam;
}
