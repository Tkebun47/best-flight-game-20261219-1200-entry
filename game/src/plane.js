// Pesawat "Kutilang Senja": digambar vektor besar di tengah frame (chase view).
// Badan oranye senja, sayap biru gelap berujung emas, kanopi menyala,
// lampu navigasi merah/hijau, baling-baling blur, jejak uap sayap.

export function drawAircraft(ctx, cx, cy, scale, roll, pitch, t, throttle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(roll);
  const s = scale;
  const bob = Math.sin(t * 2.1) * 3 * s;
  ctx.translate(0, bob);
  const squash = 1 - Math.abs(pitch) * 0.25;
  ctx.scale(1, squash);

  // Jejak uap dari ujung sayap saat bank / gas penuh.
  if (Math.abs(roll) > 0.18 || throttle > 0.82) {
    for (const side of [-1, 1]) {
      const grad = ctx.createLinearGradient(side * 300 * s, 26 * s, side * 430 * s, 150 * s);
      grad.addColorStop(0, 'rgba(255,240,220,0.55)');
      grad.addColorStop(1, 'rgba(255,240,220,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 7 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * 298 * s, 24 * s);
      ctx.quadraticCurveTo(side * 370 * s, 80 * s, side * 425 * s, 155 * s);
      ctx.stroke();
    }
  }

  // Sayap utama (di belakang badan): bentang lebar, ujung emas.
  for (const side of [-1, 1]) {
    const wing = ctx.createLinearGradient(0, 0, side * 310 * s, 0);
    wing.addColorStop(0, '#1d3a6e');
    wing.addColorStop(0.75, '#27508f');
    wing.addColorStop(1, '#f5a623');
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(side * 18 * s, -6 * s);
    ctx.lineTo(side * 305 * s, 34 * s);
    ctx.lineTo(side * 312 * s, 52 * s);
    ctx.lineTo(side * 120 * s, 44 * s);
    ctx.lineTo(side * 20 * s, 34 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,18,40,0.65)';
    ctx.lineWidth = 2.5 * s;
    ctx.stroke();
    // Garis panel + aileron.
    ctx.strokeStyle = 'rgba(255,214,140,0.5)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(side * 150 * s, 22 * s);
    ctx.lineTo(side * 150 * s, 45 * s);
    ctx.moveTo(side * 228 * s, 30 * s);
    ctx.lineTo(side * 228 * s, 49 * s);
    ctx.stroke();
    // Lampu navigasi ujung sayap: kiri merah, kanan hijau, berdenyut.
    const pulse = 0.65 + 0.35 * Math.sin(t * 6 + (side < 0 ? 0 : Math.PI));
    ctx.fillStyle = side < 0 ? `rgba(255,70,60,${pulse})` : `rgba(60,255,150,${pulse})`;
    ctx.shadowColor = side < 0 ? '#ff463c' : '#3cff96';
    ctx.shadowBlur = 22 * s;
    ctx.beginPath();
    ctx.arc(side * 306 * s, 42 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Ekor horizontal.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#22457c';
    ctx.beginPath();
    ctx.moveTo(side * 10 * s, 66 * s);
    ctx.lineTo(side * 118 * s, 92 * s);
    ctx.lineTo(side * 120 * s, 104 * s);
    ctx.lineTo(side * 14 * s, 88 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,18,40,0.6)';
    ctx.lineWidth = 2 * s;
    ctx.stroke();
  }

  // Badan: fuselage meruncing ke ekor (paling dekat kamera), hidung jauh.
  const body = ctx.createLinearGradient(-46 * s, 0, 46 * s, 0);
  body.addColorStop(0, '#8a3c14');
  body.addColorStop(0.32, '#e86a1e');
  body.addColorStop(0.52, '#ffb347');
  body.addColorStop(0.72, '#e86a1e');
  body.addColorStop(1, '#7c3410');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -118 * s);
  ctx.bezierCurveTo(30 * s, -96 * s, 44 * s, -40 * s, 42 * s, 10 * s);
  ctx.bezierCurveTo(40 * s, 58 * s, 26 * s, 92 * s, 0, 104 * s);
  ctx.bezierCurveTo(-26 * s, 92 * s, -40 * s, 58 * s, -42 * s, 10 * s);
  ctx.bezierCurveTo(-44 * s, -40 * s, -30 * s, -96 * s, 0, -118 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,22,4,0.55)';
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  // Strip emas di punggung badan.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(-7 * s, -112 * s);
  ctx.lineTo(7 * s, -112 * s);
  ctx.lineTo(11 * s, 78 * s);
  ctx.lineTo(-11 * s, 78 * s);
  ctx.closePath();
  ctx.fill();

  // Sirip ekor vertikal tegak ke kamera.
  const fin = ctx.createLinearGradient(0, 20 * s, 0, -70 * s);
  fin.addColorStop(0, '#1d3a6e');
  fin.addColorStop(1, '#f5a623');
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-9 * s, 96 * s);
  ctx.lineTo(-13 * s, 6 * s);
  ctx.quadraticCurveTo(-12 * s, -34 * s, 0, -44 * s);
  ctx.quadraticCurveTo(12 * s, -34 * s, 13 * s, 6 * s);
  ctx.lineTo(9 * s, 96 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,18,40,0.6)';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  // Lambang matahari senja di sirip.
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(0, 18 * s, 13 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-15 * s, 22 * s, 30 * s, 4 * s);
  ctx.fillRect(-11 * s, 30 * s, 22 * s, 3.5 * s);

  // Kanopi menyala di depan sirip.
  const canopy = ctx.createRadialGradient(-8 * s, -86 * s, 4 * s, 0, -72 * s, 42 * s);
  canopy.addColorStop(0, '#dff6ff');
  canopy.addColorStop(0.45, '#5ec8e8');
  canopy.addColorStop(1, '#144a72');
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.ellipse(0, -74 * s, 24 * s, 34 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,30,54,0.8)';
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-9 * s, -88 * s, 6 * s, 13 * s, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Baling-baling blur di hidung + spinner.
  ctx.save();
  ctx.translate(0, -122 * s);
  ctx.fillStyle = 'rgba(220,235,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 68 * s, 27 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,190,0.35)';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.ellipse(0, 0, 68 * s, 27 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  const bladeA = t * (14 + throttle * 26);
  ctx.strokeStyle = 'rgba(30,34,48,0.75)';
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = bladeA + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 64 * s, Math.sin(a) * 24 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(0, 0, 9 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Knalpot + api kecil saat gas besar.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#2b2f3a';
    ctx.beginPath();
    ctx.ellipse(side * 30 * s, 52 * s, 7 * s, 11 * s, side * 0.3, 0, Math.PI * 2);
    ctx.fill();
    if (throttle > 0.7) {
      const flame = (throttle - 0.7) * 90 * s * (0.8 + 0.3 * Math.sin(t * 31 + side));
      const fg = ctx.createLinearGradient(side * 30 * s, 58 * s, side * 34 * s, 58 * s + flame);
      fg.addColorStop(0, 'rgba(255,190,80,0.9)');
      fg.addColorStop(1, 'rgba(255,90,30,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(side * 24 * s, 56 * s);
      ctx.lineTo(side * 36 * s, 56 * s);
      ctx.lineTo(side * 31 * s, 58 * s + flame);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}
