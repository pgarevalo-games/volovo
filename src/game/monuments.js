import * as THREE from 'three';
import {
  createGlassTowerTextures,
  createMonumentBrickTexture,
  createMonumentStoneTexture,
  createSlateRoofTexture,
  createTerracottaRoofTexture,
  createWaterTexture,
} from './textures.js';

// Handcrafted illustrated 3D Spanish miniature monuments placed at real coordinates!
// Uses shared procedural stone, Castilian brick, slate, terracotta, glass & water textures.

let _texCache = null;
function getTex() {
  if (!_texCache) {
    _texCache = {
      stone: createMonumentStoneTexture(),
      brick: createMonumentBrickTexture(),
      terracotta: createTerracottaRoofTexture(),
      slate: createSlateRoofTexture(),
      glass: createGlassTowerTextures(),
      water: createWaterTexture(),
    };
  }
  return _texCache;
}

function mat(
  color,
  {
    map = null,
    roughness = 0.72,
    metalness = 0.08,
    emissive = 0x000000,
    emissiveIntensity = 0,
    opacity = 1,
    side = THREE.FrontSide,
  } = {}
) {
  return new THREE.MeshStandardMaterial({
    color,
    map,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent: opacity < 1,
    opacity,
    side,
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

function domeMesh(r, material, x = 0, y = 0, z = 0, scaleY = 1) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(r, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    material
  );
  m.scale.set(1, scaleY, 1);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function addPlinth(g, r = 24, col = 0xe4dac6) {
  const base = cyl(r, r + 1.8, 0.9, 28, mat(col, { roughness: 0.92 }), 0, 0, 0);
  base.castShadow = false;
  g.add(base);
}

function addTreeCluster(g, x, z, s = 1.0, leafCol = 0x3b8f42) {
  const trunk = cyl(0.45 * s, 0.65 * s, 3.6 * s, 6, mat(0x694c36, { roughness: 0.92 }), x, 0.9, z);
  const foliage = mat(leafCol, { roughness: 0.82 });
  const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(2.5 * s, 1), foliage);
  c1.position.set(x, 4.9 * s, z);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8 * s, 1), foliage);
  c2.position.set(x + 1.3 * s, 4.2 * s, z + 0.8 * s);
  c2.castShadow = true;
  const c3 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7 * s, 1), foliage);
  c3.position.set(x - 1.2 * s, 4.3 * s, z - 0.9 * s);
  g.add(trunk, c1, c2, c3);
}

// --- MADRID FLAGSHIP MONUMENTS (matching illustrated Madrid aerial style) ---

function buildPrado() {
  const g = new THREE.Group();
  const tx = getTex();
  const stone = mat(0xf6efe2, { map: tx.stone, roughness: 0.78 });
  const trim = mat(0xfaf5eb, { roughness: 0.75 });
  const brick = mat(0xe69474, { map: tx.brick, roughness: 0.8 });
  const slate = mat(0x7c93ad, { map: tx.slate, roughness: 0.56, metalness: 0.16 });
  addPlinth(g, 31, 0xe2d8c5);

  // Grand elongated neoclassical brick gallery + limestone corner pavilions
  g.add(box(48, 13.5, 17, brick, 0, 0.9, 0));
  g.add(box(13.5, 16, 22, stone, -18.5, 0.9, 0));
  g.add(box(13.5, 16, 22, stone, 18.5, 0.9, 0));
  g.add(box(49.5, 1.4, 18.5, trim, 0, 14.4, 0));

  // Cool blue-slate pitched roof + corner pavilion roofs
  g.add(box(47, 2.2, 16.5, slate, 0, 15.8, 0));
  g.add(cone(8.6, 3.6, 4, slate, -18.5, 16.9, 0)).rotation.y = Math.PI / 4;
  g.add(cone(8.6, 3.6, 4, slate, 18.5, 16.9, 0)).rotation.y = Math.PI / 4;

  // Central Velázquez neoclassical colonnaded portico & pediment
  g.add(box(15.5, 2.2, 9.5, trim, 0, 0.9, 10));
  for (let i = -2.5; i <= 2.5; i += 1) {
    g.add(cyl(0.62, 0.72, 10.6, 8, trim, i * 2.35, 3.1, 13.2));
  }
  g.add(box(16, 2.6, 9.5, trim, 0, 13.7, 10));
  const ped = cone(8.2, 4.0, 4, slate, 0, 16.3, 10);
  ped.rotation.y = Math.PI / 4;
  g.add(ped);

  // Lush Paseo del Prado trees flanking the museum
  for (const [x, z] of [[-26, 13], [26, 13], [-27, -12], [27, -12]]) {
    addTreeCluster(g, x, z, 1.05, 0x357d3b);
  }
  return g;
}

function buildPalacioReal() {
  const g = new THREE.Group();
  const tx = getTex();
  const whiteStone = mat(0xfcf9f2, { map: tx.stone, roughness: 0.74 });
  const trim = mat(0xffffff, { roughness: 0.72 });
  const slate = mat(0x788fa8, { map: tx.slate, roughness: 0.52, metalness: 0.18 });
  const gold = mat(0xf59e0b, { metalness: 0.55, roughness: 0.3 });
  addPlinth(g, 35, 0xebe3d3);

  // Four grand white neoclassical wings framing the inner royal courtyard
  g.add(box(46, 17, 9, whiteStone, 0, 0.9, -17.5));
  g.add(box(46, 17, 9, whiteStone, 0, 0.9, 17.5));
  g.add(box(9, 17, 27, whiteStone, -18.5, 0.9, 0));
  g.add(box(9, 17, 27, whiteStone, 18.5, 0.9, 0));

  // Corner projecting pavilions
  for (const [cx, cz] of [[-19, -18], [19, -18], [-19, 18], [19, 18]]) {
    g.add(box(10.5, 18.4, 10.5, trim, cx, 0.9, cz));
  }

  // Crisp balustrade cornice & cool slate roofs
  g.add(box(47, 1.2, 9.8, trim, 0, 17.9, -17.5));
  g.add(box(47, 1.2, 9.8, trim, 0, 17.9, 17.5));
  g.add(box(9.8, 1.2, 28, trim, -18.5, 17.9, 0));
  g.add(box(9.8, 1.2, 28, trim, 18.5, 17.9, 0));

  g.add(box(45, 2.0, 8.2, slate, 0, 19.1, -17.5));
  g.add(box(45, 2.0, 8.2, slate, 0, 19.1, 17.5));
  g.add(box(8.2, 2.0, 27, slate, -18.5, 19.1, 0));
  g.add(box(8.2, 2.0, 27, slate, 18.5, 19.1, 0));

  // Royal Chapel dome cupola on north wing
  g.add(cyl(4.8, 5.2, 4.8, 14, trim, 0, 19.1, -17.5));
  g.add(domeMesh(4.9, slate, 0, 23.9, -17.5, 1.05));
  g.add(cyl(0.25, 0.25, 4.8, 6, gold, 0, 28.5, -17.5));

  // Sabatini manicured green garden hedges along north edge
  for (const hx of [-12, 0, 12]) {
    addTreeCluster(g, hx, -27, 0.95, 0x3b8c40);
  }
  return g;
}

function buildAlmudena() {
  const g = new THREE.Group();
  const tx = getTex();
  const stone = mat(0xefece6, { map: tx.stone, roughness: 0.74 });
  const trim = mat(0xfbf9f5, { roughness: 0.7 });
  const slate = mat(0x6f86a0, { map: tx.slate, roughness: 0.48, metalness: 0.22 });
  const gold = mat(0xf59e0b, { metalness: 0.55, roughness: 0.3 });
  addPlinth(g, 28, 0xe4ddd0);

  // Grand Latin-cross neoclassical cathedral nave & wide transepts
  g.add(box(18, 16, 36, stone, 0, 0.9, 0));
  g.add(box(32, 15, 13, stone, 0, 0.9, 1));
  g.add(box(19, 1.4, 37, trim, 0, 16.9, 0));
  g.add(box(17.5, 2.4, 35, slate, 0, 18.3, 0));
  g.add(box(31, 2.2, 12, slate, 0, 16.2, 1));

  // Iconic towering octagonal blue-slate crossing drum, dome & lantern!
  g.add(cyl(6.6, 7.0, 9.0, 8, trim, 0, 18.5, 1));
  g.add(domeMesh(6.5, slate, 0, 27.5, 1, 1.15));
  g.add(cyl(1.4, 1.7, 3.8, 8, trim, 0, 34.5, 1));
  g.add(cone(1.5, 3.6, 8, slate, 0, 38.3, 1));
  g.add(cyl(0.18, 0.18, 2.2, 6, gold, 0, 41.8, 1));

  // Twin front bell towers with slate spires facing Plaza de la Armería
  for (const sx of [-7.5, 7.5]) {
    g.add(box(5.6, 26, 5.6, trim, sx, 0.9, -15.5));
    const spire = cone(3.6, 9.5, 4, slate, sx, 26.9, -15.5);
    spire.rotation.y = Math.PI / 4;
    g.add(spire);
  }
  // Classical portico columns
  for (let i = -2; i <= 2; i++) {
    g.add(cyl(0.48, 0.55, 10, 8, trim, i * 2.1, 0.9, -18.5));
  }
  return g;
}

function buildPuertaAlcala() {
  const g = new THREE.Group();
  const tx = getTex();
  const granite = mat(0xf4eee2, { map: tx.stone, roughness: 0.78 });
  const trim = mat(0xfdfaf3, { roughness: 0.72 });
  const slate = mat(0x4b5c70, { map: tx.slate, roughness: 0.56 });
  const lawn = mat(0x5da149, { roughness: 0.9 });

  // Plaza de la Independencia lush green roundabout island!
  const roadRing = cyl(24, 24.8, 0.5, 32, mat(0xd8d2c7, { roughness: 0.9 }), 0, 0, 0);
  roadRing.castShadow = false;
  g.add(roadRing);
  const greenIsland = cyl(19.5, 20, 0.85, 32, lawn, 0, 0.15, 0);
  greenIsland.castShadow = false;
  g.add(greenIsland);

  // 6 grand granite piers creating 3 tall central arches + 2 side portals
  const pierXs = [-13.5, -7.2, -2.3, 2.3, 7.2, 13.5];
  for (const x of pierXs) {
    g.add(box(2.7, 14.2, 5.6, granite, x, 1.0, 0));
  }
  // Upper entablature, attic frieze & neoclassical triangular pediment crown
  g.add(box(31.5, 4.4, 6.2, trim, 0, 15.2, 0));
  g.add(box(15, 3.6, 6.6, trim, 0, 19.6, 0));
  const crown = cone(6.8, 3.6, 4, slate, 0, 23.2, 0);
  crown.rotation.y = Math.PI / 4;
  g.add(crown);

  for (const [txp, tzp] of [[-15, 9], [15, 9], [-15, -9], [15, -9]]) {
    addTreeCluster(g, txp, tzp, 0.75, 0x3b8c40);
  }
  return g;
}

function buildPuertaSol() {
  const g = new THREE.Group();
  const tx = getTex();
  const brick = mat(0xe48a6b, { map: tx.brick, roughness: 0.78 });
  const cream = mat(0xfaf3e5, { roughness: 0.75 });
  const slate = mat(0x6c829b, { map: tx.slate, roughness: 0.52, metalness: 0.18 });
  const clockGold = mat(0xfbbf24, { emissive: 0xd97706, emissiveIntensity: 0.55 });

  // Pale sunlit cobblestone plaza esplanade
  addPlinth(g, 27, 0xeae2d2);

  // Casa de Correos red-brick & cream limestone facade
  g.add(box(34, 13.8, 16.5, brick, 0, 0.9, -2));
  g.add(box(35, 2.0, 17.5, cream, 0, 14.7, -2));
  g.add(box(33, 2.8, 15.5, slate, 0, 16.7, -2));

  // Iconic New Year's Eve Clock Tower + spire
  g.add(box(7.4, 9.5, 7.4, cream, 0, 19.5, 0.5));
  const clockFace = cyl(2.2, 2.2, 0.6, 16, clockGold, 0, 23.5, 4.4);
  clockFace.rotation.set(Math.PI / 2, 0, 0);
  g.add(clockFace);
  g.add(cone(2.6, 6.8, 8, slate, 0, 29.0, 0.5));

  // Central plaza fountain & Bear statue pedestal
  g.add(cyl(3.8, 4.2, 1.0, 16, cream, 0, 0.9, 14));
  g.add(cyl(3.1, 3.1, 0.7, 16, mat(0x45b8d6, { map: tx.water }), 0, 1.5, 14));
  return g;
}

function buildPlazaMayor() {
  const g = new THREE.Group();
  const tx = getTex();
  const redBrick = mat(0xe48268, { map: tx.brick, roughness: 0.8 });
  const cream = mat(0xf7eee0, { roughness: 0.78 });
  const slate = mat(0x6c829a, { map: tx.slate, roughness: 0.54, metalness: 0.16 });
  const bronze = mat(0x524b42, { metalness: 0.45, roughness: 0.5 });

  // Sunlit ochre cobblestone central square
  const cobble = box(46, 0.8, 46, mat(0xe3d6be, { roughness: 0.92 }), 0, 0, 0);
  cobble.castShadow = false;
  g.add(cobble);

  // Enclosed Castilian 4-sided red-brick arcaded square
  g.add(box(42, 13, 6.5, redBrick, 0, 0.8, -17.5));
  g.add(box(42, 13, 6.5, redBrick, 0, 0.8, 17.5));
  g.add(box(6.5, 13, 28.5, redBrick, -17.5, 0.8, 0));
  g.add(box(6.5, 13, 28.5, redBrick, 17.5, 0.8, 0));

  // Crisp slate pitched roofs wrapping all 4 sides
  g.add(box(43, 2.4, 7.2, slate, 0, 13.8, -17.5));
  g.add(box(43, 2.4, 7.2, slate, 0, 13.8, 17.5));
  g.add(box(7.2, 2.4, 29.5, slate, -17.5, 13.8, 0));
  g.add(box(7.2, 2.4, 29.5, slate, 17.5, 13.8, 0));

  // Casa de la Panadería iconic twin slate spires on the north wing
  for (const sx of [-9, 9]) {
    g.add(box(5.0, 5.5, 5.2, redBrick, sx, 15.0, -17.5));
    const spire = cone(3.4, 8.2, 4, slate, sx, 20.5, -17.5);
    spire.rotation.y = Math.PI / 4;
    g.add(spire);
  }
  // Equestrian statue of Philip III at the heart of the plaza
  g.add(box(3.2, 2.8, 3.2, cream, 0, 0.8, 0));
  g.add(box(1.5, 2.4, 2.6, bronze, 0, 3.6, 0));
  return g;
}

function buildGranVia() {
  const g = new THREE.Group();
  const tx = getTex();
  const stone = mat(0xfaf3e5, { map: tx.stone, roughness: 0.72 });
  const trim = mat(0xffffff, { roughness: 0.68 });
  const slate = mat(0x415368, { map: tx.slate, roughness: 0.44, metalness: 0.25 });
  const gold = mat(0xfbbf24, { metalness: 0.65, roughness: 0.26, emissive: 0xd97706, emissiveIntensity: 0.25 });
  const neon = mat(0xf59e0b, { emissive: 0xf59e0b, emissiveIntensity: 0.75 });
  addPlinth(g, 24, 0xe4dccb);

  // Iconic Edificio Metrópolis / Gran Vía Beaux-Arts rounded prow & colonnaded rotunda!
  g.add(box(24, 19, 18, stone, 0, 0.9, -2));
  g.add(cyl(7.8, 8.2, 20.5, 18, stone, 0, 0.9, 6.5));
  g.add(cyl(8.4, 8.4, 1.4, 18, trim, 0, 21.4, 6.5));
  g.add(cyl(6.2, 6.6, 4.5, 16, trim, 0, 22.8, 6.5));

  // Signature dark slate cupola dome + gilded Winged Victory pinnacle
  g.add(domeMesh(6.4, slate, 0, 27.3, 6.5, 1.25));
  g.add(cyl(0.45, 0.75, 4.2, 8, gold, 0, 34.8, 6.5));
  g.add(box(4.8, 1.8, 0.6, neon, 0, 20.2, 14.5)); // Iconic glowing Gran Vía sign hint!
  return g;
}

function buildCuatroTorres() {
  const g = new THREE.Group();
  const tx = getTex();
  const glass1 = mat(0xb8dcf5, { map: tx.glass.map, metalness: 0.22, roughness: 0.28 });
  const glass2 = mat(0x98cef2, { map: tx.glass.map, metalness: 0.26, roughness: 0.24 });
  const steel = mat(0xe6edf4, { metalness: 0.28, roughness: 0.34 });
  const beacon = mat(0xef4444, { emissive: 0xef4444, emissiveIntensity: 0.95 });
  addPlinth(g, 40, 0xc7d2de);

  // 1. Torre Cepsa (Foster) — twin glass cores framed by sleek silver structural portal
  g.add(box(11, 76, 8.5, glass1, -27, 0.9, 0));
  g.add(box(1.5, 81, 9.2, steel, -32.6, 0.9, 0));
  g.add(box(1.5, 81, 9.2, steel, -21.4, 0.9, 0));
  g.add(box(12.8, 3.0, 9.2, steel, -27, 81.2, 0));

  // 2. Torre de Cristal (tallest! faceted blue-crystal sky crown)
  g.add(box(11.5, 88, 11.5, glass2, -9, 0.9, 0));
  g.add(cone(7.2, 7.5, 4, glass2, -9, 88.9, 0)).rotation.y = Math.PI / 4;
  g.add(cyl(0.35, 0.35, 5, 6, steel, -9, 95, 0));
  g.add(cyl(0.65, 0.65, 1.4, 8, beacon, -9, 100, 0));

  // 3. Torre PwC (sculpted curved glass cylinder with steel fins)
  g.add(cyl(5.8, 6.2, 79, 16, glass1, 10, 0.9, 0));
  g.add(cyl(6.0, 6.0, 3.2, 16, steel, 10, 79.9, 0));
  g.add(cyl(0.6, 0.6, 1.3, 8, beacon, 10, 83.2, 0));

  // 4. Torre Emperador (elegant tapered glass spire)
  g.add(box(10.5, 72, 10.5, glass2, 27, 0.9, 0));
  g.add(box(8.5, 7, 8.5, steel, 27, 72.9, 0));
  g.add(cyl(0.6, 0.6, 1.3, 8, beacon, 27, 80, 0));
  return g;
}

function buildBernabeu() {
  const g = new THREE.Group();
  const silver = mat(0xf1f5f9, { metalness: 0.24, roughness: 0.32 });
  const silverRib = mat(0xdbe4ee, { metalness: 0.28, roughness: 0.28 });
  const darkRim = mat(0x475569, { metalness: 0.25, roughness: 0.45 });
  const pitch = mat(0x36a64f, { roughness: 0.85 });
  const pitchStripe = mat(0x44b85b, { roughness: 0.85 });
  const lineWhite = mat(0xffffff, { roughness: 0.5 });

  // Clean urban esplanade base
  const plaza = cyl(37, 38, 0.8, 36, mat(0xdcd6c8, { roughness: 0.9 }), 0, 0, 0);
  plaza.castShadow = false;
  g.add(plaza);

  // Futuristic curved metallic wraparound shell of the renovated Santiago Bernabéu!
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(28.5, 27.0, 18.5, 36, 1, true),
    silver
  );
  outer.scale.set(1.0, 1.0, 1.24);
  outer.position.set(0, 10.0, 0);
  outer.castShadow = true;
  outer.receiveShadow = true;
  g.add(outer);

  // Horizontal louvered facade bands
  for (const hy of [5.5, 10.5, 15.5]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(28.3, 0.55, 8, 36), silverRib);
    band.rotation.x = Math.PI / 2;
    band.scale.set(1.0, 1.24, 1.0);
    band.position.set(0, hy, 0);
    g.add(band);
  }

  // Sweeping metallic roof canopy ring with open sky-window over the pitch
  const roofRing = new THREE.Mesh(new THREE.RingGeometry(15.5, 29.2, 36), silver);
  roofRing.rotation.x = -Math.PI / 2;
  roofRing.scale.set(1.0, 1.24, 1.0);
  roofRing.position.set(0, 19.3, 0);
  roofRing.castShadow = true;
  g.add(roofRing);

  const innerTrim = new THREE.Mesh(new THREE.TorusGeometry(15.6, 0.7, 8, 32), darkRim);
  innerTrim.rotation.x = Math.PI / 2;
  innerTrim.scale.set(1.0, 1.24, 1.0);
  innerTrim.position.set(0, 19.1, 0);
  g.add(innerTrim);

  // Vibrant emerald striped football pitch + crisp center circle & touchlines
  g.add(box(24, 0.7, 36, pitch, 0, 0.9, 0));
  for (let z = -14; z <= 14; z += 7) {
    g.add(box(23.6, 0.75, 3.2, pitchStripe, 0, 0.9, z));
  }
  g.add(box(22, 0.82, 0.35, lineWhite, 0, 0.9, 0));
  return g;
}

function buildRetiro() {
  const g = new THREE.Group();
  const tx = getTex();
  const water = mat(0x4ec3dd, { map: tx.water, roughness: 0.18, metalness: 0.18 });
  const bank = mat(0xede5d4, { roughness: 0.86 });
  const glass = mat(0xe6f6ff, { opacity: 0.78, roughness: 0.12, metalness: 0.32 });
  const stone = mat(0xfaf3e5, { roughness: 0.74 });
  const bronze = mat(0x524a3e, { metalness: 0.5, roughness: 0.45 });

  // Estanque Grande (iconic large turquoise Retiro boating pond with stone quay!)
  const quay = box(40, 0.85, 28, bank, -8, 0.08, 4);
  quay.castShadow = false;
  g.add(quay);
  const pond = box(36.5, 0.95, 24.5, water, -8, 0.1, 4);
  pond.castShadow = false;
  g.add(pond);

  // Tiny colorful rowboats floating on the pond!
  for (const [bx, bz, rot] of [[-14, 2, 0.4], [-5, 8, -0.6], [-2, -2, 0.9]]) {
    const boat = box(1.2, 0.45, 2.5, mat(0xfaf5eb), bx, 1.05, bz);
    boat.rotation.y = rot;
    g.add(boat);
  }

  // Grand white semicircular Monumento a Alfonso XII overlooking the east side of the pond
  g.add(box(5, 7.5, 22, stone, 13, 0.9, 4));
  g.add(box(7, 13.5, 7, stone, 13.5, 0.9, 4));
  g.add(box(2.6, 3.4, 2.6, bronze, 13.5, 14.4, 4));
  for (let z = -6; z <= 14; z += 4) {
    g.add(cyl(0.42, 0.48, 6.2, 8, stone, 11.2, 1.8, z));
  }

  // Palacio de Cristal glistening glass conservatory nearby
  g.add(box(13, 8.5, 12, glass, 24, 0.9, -15));
  g.add(domeMesh(6.2, glass, 24, 9.4, -15, 0.95));

  // Lush puffy Retiro tree clusters framing the plaza
  for (const [x, z] of [[-28, -14], [-26, 20], [10, -22], [30, 16], [-6, -20], [8, 24]]) {
    addTreeCluster(g, x, z, 1.2, 0x3b8f42);
  }
  return g;
}

function buildAtocha() {
  const g = new THREE.Group();
  const tx = getTex();
  const brick = mat(0xe48b69, { map: tx.brick, roughness: 0.78 });
  const roof = mat(0xe68a56, { map: tx.terracotta, roughness: 0.82 });
  const iron = mat(0x475569, { metalness: 0.55, roughness: 0.36 });
  const glass = mat(0xbce6fa, { opacity: 0.72, roughness: 0.16, metalness: 0.28 });
  const palm = mat(0x2da84e, { roughness: 0.8 });
  addPlinth(g, 33, 0xdcd6c8);

  // Iconic warm Castilian brick side wings (matching Atocha at bottom-right of madrid.jpeg!)
  g.add(box(42, 9.5, 7.5, brick, 0, 0.9, -11.5));
  g.add(box(42, 9.5, 7.5, brick, 0, 0.9, 11.5));
  g.add(box(43, 1.6, 8.2, roof, 0, 10.4, -11.5));
  g.add(box(43, 1.6, 8.2, roof, 0, 10.4, 11.5));

  // Sweeping vaulted steel-and-glass 1892 barrel-vault train hall!
  const arch = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 11.5, 39, 20, 1, false, 0, Math.PI),
    glass
  );
  arch.rotation.z = Math.PI / 2;
  arch.position.set(0, 9.2, 0);
  arch.castShadow = true;
  g.add(arch);

  // Exposed arched iron structural ribs
  for (let x = -18; x <= 18; x += 6) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(11.7, 0.42, 6, 20, Math.PI), iron);
    rib.rotation.y = Math.PI / 2;
    rib.position.set(x, 9.2, 0);
    g.add(rib);
  }
  // Lush indoor tropical palm garden peeking through the sunlit glass vault!
  for (const px of [-9, 0, 9]) {
    g.add(cyl(0.5, 0.7, 5.5, 6, mat(0x694c36), px, 0.9, 0));
    g.add(cone(4.0, 5.5, 7, palm, px, 6.2, 0));
  }
  return g;
}

function buildMadridRio() {
  const g = new THREE.Group();
  const whiteSteel = mat(0xfafcff, { metalness: 0.18, roughness: 0.32 });
  const deck = mat(0xf0eadf, { roughness: 0.85 });

  // Sweeping iconic white arched bridge spanning directly across the turquoise Manzanares river!
  g.add(box(44, 1.4, 7.6, deck, 0, 2.2, 0));

  // Twin luminous white tubular steel arches centered over the river channel
  for (const sz of [-3.3, 3.3]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(17.5, 0.82, 10, 28, Math.PI), whiteSteel);
    arch.position.set(0, 2.6, sz);
    arch.castShadow = true;
    g.add(arch);

    // Crisp vertical hanger cables
    for (let x = -12; x <= 12; x += 4) {
      const h = Math.sqrt(Math.max(0, 17.5 * 17.5 - x * x));
      g.add(cyl(0.15, 0.15, h, 6, whiteSteel, x, 2.6, sz));
    }
  }

  // Lush riverside trees anchoring both bridge approaches (strictly outside water channel!)
  for (const [x, z] of [[-28, -9], [-28, 9], [28, -9], [28, 9]]) {
    addTreeCluster(g, x, z, 1.2, 0x429842);
  }
  return g;
}

function buildSanchinarroMirador() {
  const g = new THREE.Group();
  const orange = mat(0xea580c);
  const red = mat(0xdc2626);
  const cream = mat(0xf7f2e7);
  const slate = mat(0x3b495c);
  addPlinth(g, 22, 0xd8d2c7);

  g.add(box(24, 9, 10, slate, 0, 0.9, 0));
  g.add(box(7, 14, 10, orange, -8.5, 9.9, 0));
  g.add(box(7, 14, 10, cream, 8.5, 9.9, 0));
  g.add(box(24, 8, 10, red, 0, 23.9, 0));
  return g;
}

// --- PALENCIA FLAGSHIP MONUMENTS ---
function buildCristoDelOtero() {
  const g = new THREE.Group();
  const hill = mat(0xc4945e);
  const hillTop = mat(0x7ca352);
  const statue = mat(0xf2eadb, { roughness: 0.62 });
  addPlinth(g, 28, 0xb28450);

  g.add(cyl(14, 26, 12, 12, hill, 0, 0.9, 0));
  g.add(cyl(9, 14, 5, 12, hillTop, 0, 12.9, 0));
  g.add(box(6, 5, 6, statue, 0, 17.9, 0));
  g.add(cyl(2.4, 3.2, 22, 8, statue, 0, 22.9, 0));
  g.add(cyl(1.5, 1.5, 3.5, 8, statue, 0, 44.9, 0));
  const armL = box(1.8, 7.5, 1.8, statue, -3.5, 36.9, 0);
  armL.rotation.z = 0.55;
  g.add(armL);
  const armR = box(1.8, 7.5, 1.8, statue, 3.5, 36.9, 0);
  armR.rotation.z = -0.55;
  g.add(armR);
  return g;
}

function buildGothicCathedral(colorHex = 0xf2e4cc, tallSpires = 2) {
  const g = new THREE.Group();
  const tx = getTex();
  const stone = mat(colorHex, { map: tx.stone, roughness: 0.78 });
  const roof = mat(0x5b6e84, { map: tx.slate, roughness: 0.56 });
  const rose = mat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.45 });
  addPlinth(g, 26, 0xe0d5c2);

  g.add(box(16, 16, 30, stone, 0, 0.9, 0));
  g.add(box(28, 14, 12, stone, 0, 0.9, -2));
  g.add(box(17, 3, 31, roof, 0, 16.9, 0));
  const rw = cyl(3.4, 3.4, 0.7, 16, rose, 0, 11.5, 15.1);
  rw.rotation.x = Math.PI / 2;
  g.add(rw);
  if (tallSpires === 1) {
    g.add(box(7, 26, 7, stone, -6, 0.9, 11));
    g.add(cone(4.8, 9, 4, roof, -6, 26.9, 11)).rotation.y = Math.PI / 4;
  } else {
    g.add(box(5.5, 25, 5.5, stone, -6, 0.9, 12));
    g.add(cone(3.8, 12, 4, roof, -6, 25.9, 12)).rotation.y = Math.PI / 4;
    g.add(box(5.5, 25, 5.5, stone, 6, 0.9, 12));
    g.add(cone(3.8, 12, 4, roof, 6, 25.9, 12)).rotation.y = Math.PI / 4;
  }
  return g;
}

// --- BARCELONA FLAGSHIP MONUMENTS ---
function buildSagradaFamilia() {
  const g = new THREE.Group();
  const tx = getTex();
  const sand = mat(0xecd0aa, { map: tx.stone, roughness: 0.76 });
  const accent = mat(0xd8ae7e, { roughness: 0.8 });
  const gold = mat(0xfbbf24, { emissive: 0xf59e0b, emissiveIntensity: 0.4 });
  const mosaic = mat(0xef4444, { emissive: 0xea580c, emissiveIntensity: 0.3 });
  addPlinth(g, 30, 0xe2d5bf);

  g.add(box(24, 18, 30, sand, 0, 0.9, 0));
  g.add(box(28, 15, 14, accent, 0, 0.9, 0));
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
  addPlinth(g, 28, 0x76a856);

  g.add(cyl(18, 20, 6, 16, cream, 0, 0.9, 0));
  g.add(cyl(18.5, 18.5, 1.6, 16, mosaic, 0, 6.9, 0));
  g.add(cyl(14, 14, 1.2, 16, gold, 0, 8.3, 0));
  g.add(cyl(3.8, 4.4, 11, 10, cream, -11, 0.9, 11));
  g.add(cone(4.6, 8, 10, roof, -11, 11.9, 11));
  g.add(cyl(3.8, 4.4, 10, 10, cream, 11, 0.9, 11));
  g.add(cone(4.5, 7, 10, mosaic, 11, 10.9, 11));
  for (const [px, pz] of [[-14, -10], [14, -10], [0, -15]]) {
    addTreeCluster(g, px, pz, 0.95, 0x3b8f42);
  }
  return g;
}

function buildCasaBatllo() {
  const g = new THREE.Group();
  const wall = mat(0xfef3c7);
  const dragon = mat(0x0ea5e9, { roughness: 0.32, metalness: 0.25 });
  const coral = mat(0xf97316);
  addPlinth(g, 20, 0xe0d8c8);

  g.add(box(20, 22, 14, wall, 0, 0.9, 0));
  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 21, 12, 1, false, 0, Math.PI),
    dragon
  );
  roof.rotation.z = Math.PI / 2;
  roof.position.set(0, 22.9, 0);
  g.add(roof);
  g.add(cone(2.5, 8, 8, coral, -7.5, 24.7, 4));
  return g;
}

function buildCampNou() {
  const g = new THREE.Group();
  const bowl = mat(0xe6ecf2);
  const blau = mat(0x1d4ed8);
  const grana = mat(0xb91c1c);
  const grass = mat(0x36a64f);
  addPlinth(g, 34, 0xcbd5e1);

  const outer = new THREE.Mesh(new THREE.CylinderGeometry(28, 25, 14, 24, 1, true), bowl);
  outer.position.set(0, 7.9, 0);
  g.add(outer);
  g.add(cyl(28.3, 28.3, 2.2, 24, blau, 0, 13.2, 0));
  g.add(cyl(28.4, 28.4, 1.5, 24, grana, 0, 11.2, 0));
  g.add(box(26, 0.8, 36, grass, 0, 1.1, 0));
  return g;
}

// --- UNIVERSAL SPANISH MONUMENT ARCHETYPES (all 52 cities!) ---
function buildCastleFortress() {
  const g = new THREE.Group();
  const tx = getTex();
  const stone = mat(0xe4c69a, { map: tx.stone, roughness: 0.82 });
  const banner = mat(0xdc2626);
  addPlinth(g, 24, 0xd4c2a2);

  g.add(box(24, 12, 24, stone, 0, 0.9, 0));
  for (const [cx, cz] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) {
    g.add(cyl(3.8, 4.2, 18, 8, stone, cx, 0.9, cz));
  }
  g.add(box(10, 22, 10, stone, 0, 0.9, 0));
  g.add(box(4, 2.6, 0.4, banner, 2, 24.2, 0));
  return g;
}

function buildParkOasis() {
  const g = new THREE.Group();
  const tx = getTex();
  const water = mat(0x4ec3dd, { map: tx.water, roughness: 0.18 });
  const stone = mat(0xf2eadc);
  addPlinth(g, 26, 0x6ca652);

  g.add(cyl(8.2, 8.8, 1.6, 18, stone, 0, 0.9, 0));
  g.add(cyl(7.2, 7.2, 1.1, 18, water, 0, 1.7, 0));
  g.add(cyl(1.4, 2.2, 5.2, 8, stone, 0, 2.2, 0));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addTreeCluster(g, Math.cos(a) * 18, Math.sin(a) * 18, 1.05, 0x3b8f42);
  }
  return g;
}

function buildSpanishSquare() {
  const g = new THREE.Group();
  const tx = getTex();
  const ochre = mat(0xf0bd7a, { map: tx.brick, roughness: 0.8 });
  const roof = mat(0xe07040, { map: tx.terracotta, roughness: 0.82 });
  const water = mat(0x4ec3dd, { map: tx.water, roughness: 0.18 });
  addPlinth(g, 25, 0xe5dbc6);

  g.add(box(28, 10.5, 8.5, ochre, 0, 0.9, -10));
  g.add(box(29, 2.2, 9.2, roof, 0, 11.4, -10));
  g.add(box(5, 7, 5, ochre, 0, 13.6, -10));
  g.add(cone(3.6, 5.2, 4, roof, 0, 20.6, -10)).rotation.y = Math.PI / 4;
  g.add(cyl(5.5, 6, 1.5, 14, mat(0xf2eadc), 0, 0.9, 6));
  g.add(cyl(4.6, 4.6, 1.1, 14, water, 0, 1.7, 6));
  return g;
}

function buildTowerAttraction() {
  const g = new THREE.Group();
  const tx = getTex();
  const cream = mat(0xf7eee0, { map: tx.stone, roughness: 0.76 });
  const dome = mat(0xe59a24, { metalness: 0.45, roughness: 0.35 });
  const roof = mat(0x52667a, { map: tx.slate, roughness: 0.54 });
  addPlinth(g, 21, 0xe2d8c5);

  g.add(box(18, 14, 18, cream, 0, 0.9, 0));
  g.add(cyl(6.5, 7.5, 10, 14, cream, 0, 14.9, 0));
  g.add(domeMesh(7.0, roof, 0, 24.9, 0, 1.1));
  g.add(cyl(1.1, 1.4, 3.2, 10, dome, 0, 32.0, 0));
  return g;
}

export function createLandmarkMonument(lm) {
  switch (lm.id) {
    case 'mad-prado': return buildPrado();
    case 'mad-palacio-real': return buildPalacioReal();
    case 'mad-almudena': return buildAlmudena();
    case 'mad-puerta-alcala': return buildPuertaAlcala();
    case 'mad-puerta-sol': return buildPuertaSol();
    case 'mad-plaza-mayor': return buildPlazaMayor();
    case 'mad-gran-via': return buildGranVia();
    case 'mad-cuatro-torres': return buildCuatroTorres();
    case 'mad-bernabeu': return buildBernabeu();
    case 'mad-retiro': return buildRetiro();
    case 'mad-atocha': return buildAtocha();
    case 'mad-madrid-rio': return buildMadridRio();
    case 'mad-sanchinarro': return buildSanchinarroMirador();
    case 'pal-cristo': return buildCristoDelOtero();
    case 'pal-catedral': return buildGothicCathedral(0xf2e4cc, 1);
    case 'pal-plaza-mayor': return buildSpanishSquare();
    case 'pal-salon': return buildParkOasis();
    case 'pal-museo': return buildPrado();
    case 'bcn-sagrada': return buildSagradaFamilia();
    case 'bcn-park-guell': return buildParkGuell();
    case 'bcn-casa-batllo': return buildCasaBatllo();
    case 'bcn-camp-nou': return buildCampNou();
    case 'bcn-catedral': return buildGothicCathedral(0xeee0ca, 2);
    default: break;
  }

  // Universal category-based Spanish monument for all 52 capitals
  if (lm.category === 'cathedral') return buildGothicCathedral(0xf2e4cc, 2);
  if (lm.category === 'museum') return buildPrado();
  if (lm.category === 'park') return buildParkOasis();
  if (lm.category === 'square') return buildSpanishSquare();
  if (lm.category === 'monument') return buildCastleFortress();
  return buildTowerAttraction();
}
