import * as THREE from 'three';

// Handcrafted charming 3D Spanish mini-monuments placed at real coordinates!

function mat(color, { roughness = 0.72, metalness = 0.08, emissive = 0x000000, emissiveIntensity = 0, opacity = 1 } = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent: opacity < 1,
    opacity,
  });
}

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(rt, rb, h, segs, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), material);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cone(r, h, segs, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, segs), material);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  return m;
}

function addPlinth(g, r = 24, col = 0xd6cab6) {
  const base = cyl(r, r + 2, 1.2, 24, mat(col, { roughness: 0.9 }), 0, 0, 0);
  base.castShadow = false;
  g.add(base);
}

// --- MADRID FLAGSHIP MONUMENTS ---
function buildPrado() {
  const g = new THREE.Group();
  const stone = mat(0xece2cf);
  const brick = mat(0xc46b4b);
  const roof = mat(0x526273);
  addPlinth(g, 28, 0xd8cdb9);

  // Main long gallery + side pavilions
  g.add(box(44, 13, 18, brick, 0, 1.2, 0));
  g.add(box(12, 15, 22, stone, -17, 1.2, 0));
  g.add(box(12, 15, 22, stone, 17, 1.2, 0));
  g.add(box(46, 2.2, 19.5, roof, 0, 14.2, 0));
  // Central neoclassical portico with 6 columns & pediment
  g.add(box(14, 2, 8, stone, 0, 1.2, 10));
  for (let i = -2.5; i <= 2.5; i += 1) {
    g.add(cyl(0.65, 0.72, 10, 8, stone, i * 2.2, 3.2, 12.5));
  }
  g.add(box(14.5, 2.5, 8.5, stone, 0, 13.2, 10));
  g.add(cone(8.5, 4.2, 4, roof, 0, 15.7, 10));
  return g;
}

function buildPalacioReal() {
  const g = new THREE.Group();
  const white = mat(0xf4f1ea);
  const roof = mat(0x4a5568);
  const gold = mat(0xf59e0b, { metalness: 0.5, roughness: 0.35 });
  addPlinth(g, 32, 0xe2d9c8);

  // Four palace wings framing inner royal courtyard
  g.add(box(42, 16, 8, white, 0, 1.2, -16));
  g.add(box(42, 16, 8, white, 0, 1.2, 16));
  g.add(box(8, 16, 26, white, -17, 1.2, 0));
  g.add(box(8, 16, 26, white, 17, 1.2, 0));
  // Roof balustrades
  g.add(box(43, 1.5, 9, roof, 0, 17.2, -16));
  g.add(box(43, 1.5, 9, roof, 0, 17.2, 16));
  g.add(box(9, 1.5, 28, roof, -17, 17.2, 0));
  g.add(box(9, 1.5, 28, roof, 17, 17.2, 0));
  // Central royal dome cupola
  g.add(cyl(4.5, 5, 5, 12, white, 0, 17.2, -16));
  g.add(cone(4.6, 5, 12, roof, 0, 22.2, -16));
  g.add(cyl(0.25, 0.25, 5, 6, gold, 0, 27, -16));
  return g;
}

function buildPuertaAlcala() {
  const g = new THREE.Group();
  const granite = mat(0xe6dfd1);
  const dark = mat(0x3b4454);
  addPlinth(g, 20, 0xd1c7b5);

  // 4 grand stone piers forming 3 tall central arches + 2 side portals
  const pierXs = [-13, -7, -2.2, 2.2, 7, 13];
  for (const x of pierXs) {
    g.add(box(2.5, 13.5, 5.2, granite, x, 1.2, 0));
  }
  // Upper entablature & triangular pediment crown
  g.add(box(30, 4.2, 5.8, granite, 0, 14.7, 0));
  g.add(box(14, 3.2, 6.2, granite, 0, 18.9, 0));
  g.add(cone(6.5, 3.5, 4, dark, 0, 22.1, 0));
  return g;
}

function buildPuertaSol() {
  const g = new THREE.Group();
  const brick = mat(0xb8523d);
  const cream = mat(0xf4ead8);
  const slate = mat(0x364152);
  const clockGold = mat(0xfbbf24, { emissive: 0xd97706, emissiveIntensity: 0.45 });
  addPlinth(g, 24, 0xd8cfc0);

  // Casa de Correos red-brick facade
  g.add(box(32, 13, 16, brick, 0, 1.2, 0));
  g.add(box(33, 2, 17, cream, 0, 14.2, 0));
  g.add(box(31, 2.2, 15, slate, 0, 16.2, 0));
  // Iconic New Year's Eve Clock Tower + spire
  g.add(box(7, 9, 7, cream, 0, 18.4, 2));
  const clockFace = cyl(2.1, 2.1, 0.6, 16, clockGold, 0, 22, 5.6);
  clockFace.rotation.set(Math.PI / 2, 0, 0);
  g.add(clockFace);
  g.add(cone(2.2, 6, 8, slate, 0, 27.4, 2));
  return g;
}

function buildPlazaMayor() {
  const g = new THREE.Group();
  const red = mat(0xb94a3e);
  const slate = mat(0x334155);
  const cobble = mat(0xcfc5b4);
  addPlinth(g, 30, 0xc7bda9);

  // Enclosed Castilian square with Casa de la Panadería twin spires
  g.add(box(38, 12, 6, red, 0, 1.2, -16));
  g.add(box(38, 12, 6, red, 0, 1.2, 16));
  g.add(box(6, 12, 26, red, -16, 1.2, 0));
  g.add(box(6, 12, 26, red, 16, 1.2, 0));
  g.add(box(39, 1.8, 7, slate, 0, 13.2, -16));
  g.add(box(39, 1.8, 7, slate, 0, 13.2, 16));
  // Twin slate spires on north facade
  g.add(box(4.5, 5, 4.5, red, -8, 14, -16));
  g.add(cone(3.1, 7.5, 4, slate, -8, 19, -16));
  g.add(box(4.5, 5, 4.5, red, 8, 14, -16));
  g.add(cone(3.1, 7.5, 4, slate, 8, 19, -16));
  // Central statue pedestal
  g.add(box(3, 3.5, 3, cobble, 0, 1.2, 0));
  return g;
}

function buildCuatroTorres() {
  const g = new THREE.Group();
  const glass1 = mat(0x60a5fa, { metalness: 0.6, roughness: 0.22 });
  const glass2 = mat(0x38bdf8, { metalness: 0.65, roughness: 0.2 });
  const steel = mat(0xcbd5e1, { metalness: 0.5, roughness: 0.35 });
  const beacon = mat(0xef4444, { emissive: 0xef4444, emissiveIntensity: 0.9 });
  addPlinth(g, 36, 0x94a3b8);

  const specs = [
    { x: -24, h: 74, w: 10, m: glass1 },
    { x: -8, h: 86, w: 11, m: glass2 }, // Torre de Cristal
    { x: 9, h: 79, w: 10, m: steel },
    { x: 24, h: 68, w: 10, m: glass1 },
  ];
  for (const t of specs) {
    g.add(box(t.w, t.h, t.w, t.m, t.x, 1.2, 0));
    g.add(cyl(0.4, 0.4, 6, 6, steel, t.x, t.h + 1.2, 0));
    g.add(cyl(0.6, 0.6, 1.2, 8, beacon, t.x, t.h + 7.2, 0));
  }
  return g;
}

function buildRetiro() {
  const g = new THREE.Group();
  const water = mat(0x38bdf8, { roughness: 0.15, metalness: 0.2 });
  const glass = mat(0xe0f2fe, { opacity: 0.72, roughness: 0.15, metalness: 0.3 });
  const stone = mat(0xf1e8d8);
  const foliage = mat(0x2e8b57);
  const trunk = mat(0x6b4f3a);
  addPlinth(g, 30, 0x6ea862);

  // Estanque boating pond + Alfonso XII semicircular colonnade + Palacio de Cristal dome
  g.add(cyl(14, 14, 0.7, 24, water, -6, 1.0, 4));
  g.add(box(12, 10, 12, glass, 10, 1.2, -5));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(6.5, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass);
  dome.position.set(10, 11.2, -5);
  g.add(dome);
  g.add(box(14, 6, 3, stone, -14, 1.2, -8));

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tx = Math.cos(a) * 23;
    const tz = Math.sin(a) * 23;
    g.add(cyl(0.7, 0.9, 4.5, 6, trunk, tx, 1.2, tz));
    g.add(cone(3.8, 7.5, 7, foliage, tx, 5, tz));
  }
  return g;
}

function buildAtocha() {
  const g = new THREE.Group();
  const brick = mat(0xb4533c);
  const iron = mat(0x334155, { metalness: 0.5, roughness: 0.4 });
  const glass = mat(0xbae6fd, { opacity: 0.65 });
  const palm = mat(0x22c55e);
  addPlinth(g, 28, 0xcbd5e1);

  g.add(box(34, 8, 22, brick, 0, 1.2, 0));
  const arch = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 32, 16, 1, false, 0, Math.PI),
    glass
  );
  arch.rotation.z = Math.PI / 2;
  arch.position.set(0, 9.2, 0);
  g.add(arch);
  for (let x = -14; x <= 14; x += 7) {
    g.add(box(1.1, 16, 22.5, iron, x, 1.2, 0));
  }
  // Tropical indoor garden palms peeking through!
  for (const px of [-6, 0, 6]) {
    g.add(cone(3.5, 6, 7, palm, px, 7, 0));
  }
  return g;
}

function buildSanchinarroMirador() {
  const g = new THREE.Group();
  const orange = mat(0xea580c);
  const red = mat(0xdc2626);
  const cream = mat(0xf5f5f4);
  const slate = mat(0x334155);
  addPlinth(g, 22, 0xcbd5e1);

  // Iconic Edificio Mirador with giant central sky window!
  g.add(box(24, 9, 10, slate, 0, 1.2, 0));
  g.add(box(7, 14, 10, orange, -8.5, 10.2, 0));
  g.add(box(7, 14, 10, cream, 8.5, 10.2, 0));
  g.add(box(24, 8, 10, red, 0, 24.2, 0));
  return g;
}

// --- PALENCIA FLAGSHIP MONUMENTS ---
function buildCristoDelOtero() {
  const g = new THREE.Group();
  const hill = mat(0xb88b58);
  const hillTop = mat(0x8ea364);
  const statue = mat(0xe8dfd0, { roughness: 0.6 });
  addPlinth(g, 28, 0xa87d4b);

  // Terraced ochre Palencia hill
  g.add(cyl(14, 26, 12, 12, hill, 0, 1, 0));
  g.add(cyl(9, 14, 5, 12, hillTop, 0, 13, 0));
  // Pedestal + towering Art Deco Cristo del Otero silhouette
  g.add(box(6, 5, 6, statue, 0, 18, 0));
  g.add(cyl(2.4, 3.2, 22, 8, statue, 0, 23, 0));
  // Sculpted head & iconic raised blessing arms
  g.add(cyl(1.5, 1.5, 3.5, 8, statue, 0, 45, 0));
  const armL = box(1.8, 7.5, 1.8, statue, -3.5, 37, 0);
  armL.rotation.z = 0.55;
  g.add(armL);
  const armR = box(1.8, 7.5, 1.8, statue, 3.5, 37, 0);
  armR.rotation.z = -0.55;
  g.add(armR);
  return g;
}

function buildGothicCathedral(colorHex = 0xe8d5b5, tallSpires = 2) {
  const g = new THREE.Group();
  const stone = mat(colorHex);
  const roof = mat(0x526173);
  const rose = mat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.45 });
  addPlinth(g, 26, 0xd4c6b0);

  // Main Gothic nave & transept cross
  g.add(box(16, 16, 30, stone, 0, 1.2, 0));
  g.add(box(28, 14, 12, stone, 0, 1.2, -2));
  g.add(box(17, 3, 31, roof, 0, 17.2, 0));
  // Rose window
  const rw = cyl(3.4, 3.4, 0.7, 16, rose, 0, 11.5, 15.1);
  rw.rotation.x = Math.PI / 2;
  g.add(rw);
  // Bell tower(s)
  if (tallSpires === 1) {
    g.add(box(7, 26, 7, stone, -6, 1.2, 11));
    g.add(cone(4.8, 9, 4, roof, -6, 27.2, 11));
  } else {
    g.add(box(5.5, 25, 5.5, stone, -6, 1.2, 12));
    g.add(cone(3.8, 12, 4, roof, -6, 26.2, 12));
    g.add(box(5.5, 25, 5.5, stone, 6, 1.2, 12));
    g.add(cone(3.8, 12, 4, roof, 6, 26.2, 12));
  }
  return g;
}

// --- BARCELONA FLAGSHIP MONUMENTS ---
function buildSagradaFamilia() {
  const g = new THREE.Group();
  const sand = mat(0xe3c39d);
  const accent = mat(0xcfa476);
  const gold = mat(0xfbbf24, { emissive: 0xf59e0b, emissiveIntensity: 0.4 });
  const mosaic = mat(0xef4444, { emissive: 0xea580c, emissiveIntensity: 0.3 });
  addPlinth(g, 30, 0xd8c8b0);

  // Basilica base nave
  g.add(box(24, 18, 30, sand, 0, 1.2, 0));
  g.add(box(28, 15, 14, accent, 0, 1.2, 0));
  // Soaring central Tower of Jesus + 4 Nativity & 4 Passion tapered openwork spires
  const spires = [
    { x: 0, z: 0, h: 52, r: 4.5, tip: gold },
    { x: -8, z: 12, h: 38, r: 2.3, tip: mosaic },
    { x: -3, z: 13, h: 42, r: 2.4, tip: gold },
    { x: 3, z: 13, h: 42, r: 2.4, tip: gold },
    { x: 8, z: 12, h: 38, r: 2.3, tip: mosaic },
    { x: -7, z: -12, h: 37, r: 2.2, tip: mosaic },
    { x: 0, z: -13, h: 41, r: 2.4, tip: gold },
    { x: 7, z: -12, h: 37, r: 2.2, tip: mosaic },
  ];
  for (const s of spires) {
    g.add(cyl(s.r * 0.35, s.r, s.h, 8, sand, s.x, 10, s.z));
    g.add(cone(s.r * 0.52, 5.5, 8, s.tip, s.x, 10 + s.h, s.z));
  }
  return g;
}

function buildParkGuell() {
  const g = new THREE.Group();
  const mosaic = mat(0x38bdf8);
  const gold = mat(0xf59e0b);
  const cream = mat(0xfef3c7);
  const roof = mat(0xd97706);
  const palm = mat(0x22c55e);
  addPlinth(g, 28, 0x86ab68);

  // Colorful mosaic undulating terrace & twin fairytale pavilions
  g.add(cyl(18, 20, 6, 16, cream, 0, 1.2, 0));
  g.add(cyl(18.5, 18.5, 1.6, 16, mosaic, 0, 7.2, 0));
  g.add(cyl(14, 14, 1.2, 16, gold, 0, 8.6, 0));
  // Gingerbread tower
  g.add(cyl(3.8, 4.4, 11, 10, cream, -11, 1.2, 11));
  g.add(cone(4.6, 8, 10, roof, -11, 12.2, 11));
  g.add(cyl(3.8, 4.4, 10, 10, cream, 11, 1.2, 11));
  g.add(cone(4.5, 7, 10, mosaic, 11, 11.2, 11));
  for (const [px, pz] of [[-14, -10], [14, -10], [0, -15]]) {
    g.add(cyl(0.6, 0.8, 7, 6, mat(0x78553a), px, 7, pz));
    g.add(cone(4.2, 4, 7, palm, px, 13.5, pz));
  }
  return g;
}

function buildCasaBatllo() {
  const g = new THREE.Group();
  const wall = mat(0xfef3c7);
  const dragon = mat(0x0ea5e9, { roughness: 0.35, metalness: 0.25 });
  const coral = mat(0xf97316);
  addPlinth(g, 20, 0xd6cfc2);

  g.add(box(20, 22, 14, wall, 0, 1.2, 0));
  // Curved shimmering dragon-back roof
  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 21, 12, 1, false, 0, Math.PI),
    dragon
  );
  roof.rotation.z = Math.PI / 2;
  roof.position.set(0, 23.2, 0);
  g.add(roof);
  g.add(cone(2.5, 8, 8, coral, -7.5, 25, 4));
  return g;
}

function buildCampNou() {
  const g = new THREE.Group();
  const bowl = mat(0xe2e8f0);
  const blau = mat(0x1d4ed8);
  const grana = mat(0xb91c1c);
  const grass = mat(0x22c55e);
  addPlinth(g, 34, 0x94a3b8);

  // Outer stadium bowl + FC Barcelona Blaugrana trim + bright green pitch
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(28, 25, 14, 24, 1, true), bowl);
  outer.position.set(0, 8.2, 0);
  g.add(outer);
  g.add(cyl(28.3, 28.3, 2.2, 24, blau, 0, 13.5, 0));
  g.add(cyl(28.4, 28.4, 1.5, 24, grana, 0, 11.5, 0));
  g.add(box(26, 0.8, 36, grass, 0, 1.4, 0));
  return g;
}

// --- UNIVERSAL SPANISH MONUMENT ARCHETYPES (all 52 cities!) ---
function buildCastleFortress() {
  const g = new THREE.Group();
  const stone = mat(0xd8b88a);
  const banner = mat(0xdc2626);
  addPlinth(g, 24, 0xc2ab88);

  g.add(box(24, 12, 24, stone, 0, 1.2, 0));
  for (const [cx, cz] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) {
    g.add(cyl(3.8, 4.2, 18, 8, stone, cx, 1.2, cz));
  }
  g.add(box(10, 22, 10, stone, 0, 1.2, 0));
  g.add(box(4, 2.6, 0.4, banner, 2, 24.5, 0));
  return g;
}

function buildParkOasis() {
  const g = new THREE.Group();
  const water = mat(0x38bdf8, { roughness: 0.2 });
  const stone = mat(0xe2d9c8);
  const leaf = mat(0x229954);
  const trunk = mat(0x6b4f3a);
  addPlinth(g, 25, 0x6ea862);

  g.add(cyl(7.5, 8.2, 1.8, 16, stone, 0, 1.2, 0));
  g.add(cyl(6.5, 6.5, 1.2, 16, water, 0, 2.1, 0));
  g.add(cyl(1.4, 2.2, 5.5, 8, stone, 0, 2.5, 0));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const x = Math.cos(a) * 17;
    const z = Math.sin(a) * 17;
    g.add(cyl(0.65, 0.85, 4.2, 6, trunk, x, 1.2, z));
    g.add(cone(3.6, 7.2, 7, leaf, x, 4.8, z));
  }
  return g;
}

function buildSpanishSquare() {
  const g = new THREE.Group();
  const ochre = mat(0xe5a95c);
  const roof = mat(0xc45b38);
  const water = mat(0x38bdf8);
  addPlinth(g, 24, 0xd8cdb8);

  g.add(box(28, 10, 8, ochre, 0, 1.2, -10));
  g.add(box(29, 2.2, 9, roof, 0, 11.2, -10));
  g.add(box(5, 7, 5, ochre, 0, 13.4, -10));
  g.add(cone(3.5, 5, 4, roof, 0, 20.4, -10));
  g.add(cyl(5.5, 6, 1.6, 12, mat(0xe5dfd0), 0, 1.2, 6));
  g.add(cyl(4.6, 4.6, 1.2, 12, water, 0, 2.0, 6));
  return g;
}

function buildTowerAttraction() {
  const g = new THREE.Group();
  const cream = mat(0xf1e6d2);
  const dome = mat(0xd97706, { metalness: 0.45, roughness: 0.35 });
  const roof = mat(0x3b495c);
  addPlinth(g, 20, 0xd0c6b4);

  g.add(box(18, 14, 18, cream, 0, 1.2, 0));
  g.add(cyl(6.5, 7.5, 10, 12, cream, 0, 15.2, 0));
  g.add(cone(7.2, 7.5, 12, roof, 0, 25.2, 0));
  g.add(cyl(1.4, 1.4, 3.2, 10, dome, 0, 32.5, 0));
  return g;
}

export function createLandmarkMonument(lm) {
  switch (lm.id) {
    case 'mad-prado': return buildPrado();
    case 'mad-palacio-real': return buildPalacioReal();
    case 'mad-puerta-alcala': return buildPuertaAlcala();
    case 'mad-puerta-sol': return buildPuertaSol();
    case 'mad-plaza-mayor': return buildPlazaMayor();
    case 'mad-cuatro-torres': return buildCuatroTorres();
    case 'mad-retiro': return buildRetiro();
    case 'mad-atocha': return buildAtocha();
    case 'mad-sanchinarro': return buildSanchinarroMirador();
    case 'pal-cristo': return buildCristoDelOtero();
    case 'pal-catedral': return buildGothicCathedral(0xebd8b7, 1);
    case 'pal-plaza-mayor': return buildSpanishSquare();
    case 'pal-salon': return buildParkOasis();
    case 'pal-museo': return buildPrado();
    case 'bcn-sagrada': return buildSagradaFamilia();
    case 'bcn-park-guell': return buildParkGuell();
    case 'bcn-casa-batllo': return buildCasaBatllo();
    case 'bcn-camp-nou': return buildCampNou();
    case 'bcn-catedral': return buildGothicCathedral(0xe6d6be, 2);
    default: break;
  }

  // Universal category-based Spanish monument for all 52 capitals
  if (lm.category === 'cathedral') return buildGothicCathedral(0xead9be, 2);
  if (lm.category === 'museum') return buildPrado();
  if (lm.category === 'park') return buildParkOasis();
  if (lm.category === 'square') return buildSpanishSquare();
  if (lm.category === 'monument') return buildCastleFortress();
  return buildTowerAttraction();
}
