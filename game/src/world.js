// Dunia SENJA DI ATAS LAUT: rute ring emas di atas kepulauan senja,
// pulau-pulau + gunung prosedural deterministik, dan landasan pulau terakhir.
// Koordinat dunia: x = timur (m), y = ketinggian (m), z = jarak rute ke utara (m).

export const RING_COUNT = 8;
export const RING_RADIUS = 62;
export const RUNWAY = { x: 0, z: 7600, length: 900, width: 90, alt: 14 };
export const COURSE_END_Z = RUNWAY.z + RUNWAY.length;

// Ring berurutan: melengkung kiri-kanan dan naik-turun supaya pilot harus
// mengatur roll, pitch, dan gas — bukan lurus saja.
export const RINGS = [
  { x: 0,    y: 320, z: 800 },
  { x: -260, y: 380, z: 1600 },
  { x: 240,  y: 300, z: 2400 },
  { x: 420,  y: 450, z: 3200 },
  { x: -80,  y: 520, z: 4000 },
  { x: -460, y: 360, z: 4800 },
  { x: 120,  y: 280, z: 5600 },
  { x: 0,    y: 210, z: 6500 },
];

// Pulau: cakram pasir + hijau + gunung kerucut. Deterministik dari seed tetap.
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function buildIslands() {
  const rnd = seededRandom(20261219);
  const islands = [];
  for (let i = 0; i < 46; i++) {
    const z = -600 + i * 210 + rnd() * 160;
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (520 + rnd() * 1500) + (rnd() - 0.5) * 300;
    islands.push({
      x, z,
      r: 260 + rnd() * 520,
      peak: 90 + rnd() * 300,
      hue: rnd(),
      palms: 3 + Math.floor(rnd() * 6),
    });
  }
  // Pulau landasan: besar, rata, di ujung rute.
  islands.push({ x: 0, z: RUNWAY.z + 450, r: 780, peak: 60, hue: 0.4, palms: 14, runwayIsland: true });
  // Dua gunung penjaga gerbang ring terakhir.
  islands.push({ x: -620, z: 6300, r: 420, peak: 430, hue: 0.7, palms: 4 });
  islands.push({ x: 640, z: 6300, r: 420, peak: 470, hue: 0.2, palms: 4 });
  return islands;
}

export const ISLANDS = buildIslands();

// Ketinggian tanah di titik (x,z): 0 = laut, naik ke puncak pulau.
export function terrainHeight(x, z) {
  // Strip landasan rata di ketinggian runway.
  if (Math.abs(x - RUNWAY.x) <= RUNWAY.width / 2 + 40 && z >= RUNWAY.z - 160 && z <= RUNWAY.z + RUNWAY.length + 60) {
    return RUNWAY.alt - 4;
  }
  let h = 0;
  for (const isl of ISLANDS) {
    const dx = x - isl.x, dz = z - isl.z;
    const d = Math.hypot(dx, dz);
    if (d < isl.r) {
      const t = 1 - d / isl.r;
      const local = isl.runwayIsland ? Math.min(isl.peak, 10 + t * 26) : isl.peak * t * t;
      if (local > h) h = local;
    }
  }
  return h;
}

export function onRunway(x, z) {
  return Math.abs(x - RUNWAY.x) <= RUNWAY.width / 2 + 26 &&
    z >= RUNWAY.z - 40 && z <= RUNWAY.z + RUNWAY.length;
}
