import * as THREE from 'three';
import {
  createAllFacadeStyleTextures,
  createAzoteaRoofTexture,
  createCopperVaultRoofTexture,
  createGlassTowerTextures,
  createSlateRoofTexture,
  createTerracottaRoofTexture,
  createWaterTexture,
} from './textures.js';
import { createLandmarkMonument } from './monuments.js';
import { seededRandom } from '../utils/geo.js';

// Subtle warm sunlit tints (for rich pre-colored architectural facades so colors stay crisp & luminous!)
const LIGHT_TINT_PALETTE = [0xffffff, 0xfffaf2, 0xfcf2e4, 0xf8efe2, 0xfff7ec];

// Classic Madrid palettes for neutral-base facades
const CLASSIC_WALL_PALETTE = [0xfff9f0, 0xfae9cf, 0xf6d8ae, 0xf3c9a4, 0xf7dbd0, 0xf4e3c8, 0xfcf4e4, 0xedd5b6];
const BRICK_WALL_PALETTE = [0xea9a7a, 0xe0896a, 0xefab89, 0xd97d5e, 0xe79370, 0xdf8e6e];
const GRAND_WALL_PALETTE = [0xfffdf7, 0xf9f1e4, 0xf2e7d6, 0xf6ecdc, 0xeee4d4];
const TERRACE_WALL_PALETTE = [0xfffaf2, 0xf6ebd8, 0xf3e2ce, 0xefe6d8, 0xf8efe0];
const TOWNHOUSE_WALL_PALETTE = [0xfce2a6, 0xf8cfa8, 0xf7c8b8, 0xfdf2d0, 0xf2ca9e, 0xf5d6c6, 0xebdfc8];

// All 20 Spanish Architectural Facade Profiles: height band, palette & preferred roof weights (across 6 roof types!)
// Roof types (6 total): 'hipped' | 'gabled' | 'mansard' | 'azotea' | 'cross-gabled' | 'barrel-vault'
const FACADE_PROFILES = {
  classic:            { minH: 11.2, spanH: 5.5, palette: CLASSIC_WALL_PALETTE,   roofs: ['hipped', 'hipped', 'gabled', 'cross-gabled', 'azotea'], tier: 'both' },
  grand:              { minH: 16.0, spanH: 6.5, palette: GRAND_WALL_PALETTE,     roofs: ['mansard', 'mansard', 'hipped', 'cross-gabled', 'barrel-vault'], tier: 'grand' },
  brick:              { minH: 12.5, spanH: 6.2, palette: BRICK_WALL_PALETTE,     roofs: ['hipped', 'gabled', 'mansard', 'cross-gabled'], tier: 'both' },
  terrace:            { minH: 14.0, spanH: 6.8, palette: TERRACE_WALL_PALETTE,   roofs: ['azotea', 'azotea', 'azotea', 'hipped'], tier: 'both' },
  townhouse:          { minH: 9.0,  spanH: 4.2, palette: TOWNHOUSE_WALL_PALETTE, roofs: ['gabled', 'gabled', 'hipped', 'cross-gabled'], tier: 'historic' },
  mudejar:            { minH: 11.8, spanH: 5.2, palette: LIGHT_TINT_PALETTE,     roofs: ['hipped', 'cross-gabled', 'gabled', 'hipped'], tier: 'both' },
  mirador:            { minH: 12.4, spanH: 5.4, palette: LIGHT_TINT_PALETTE,     roofs: ['hipped', 'gabled', 'mansard', 'cross-gabled'], tier: 'both' },
  artdeco:            { minH: 17.5, spanH: 6.5, palette: LIGHT_TINT_PALETTE,     roofs: ['azotea', 'mansard', 'barrel-vault', 'azotea'], tier: 'grand' },
  baroque:            { minH: 12.2, spanH: 5.0, palette: LIGHT_TINT_PALETTE,     roofs: ['hipped', 'cross-gabled', 'mansard', 'gabled'], tier: 'historic' },
  corrala:            { minH: 9.4,  spanH: 4.0, palette: LIGHT_TINT_PALETTE,     roofs: ['gabled', 'hipped', 'gabled'], tier: 'historic' },
  modernista:         { minH: 13.8, spanH: 5.6, palette: LIGHT_TINT_PALETTE,     roofs: ['mansard', 'barrel-vault', 'cross-gabled', 'hipped'], tier: 'grand' },
  pastel_coral:       { minH: 11.6, spanH: 5.2, palette: LIGHT_TINT_PALETTE,     roofs: ['hipped', 'gabled', 'hipped', 'cross-gabled'], tier: 'historic' },
  rationalist:        { minH: 14.6, spanH: 6.2, palette: LIGHT_TINT_PALETTE,     roofs: ['azotea', 'azotea', 'barrel-vault'], tier: 'grand' },
  salamanca_brick:    { minH: 15.2, spanH: 6.0, palette: LIGHT_TINT_PALETTE,     roofs: ['mansard', 'hipped', 'cross-gabled'], tier: 'grand' },
  veranda:            { minH: 13.2, spanH: 5.4, palette: LIGHT_TINT_PALETTE,     roofs: ['hipped', 'mansard', 'gabled', 'cross-gabled'], tier: 'both' },
  andaluz_white:      { minH: 9.2,  spanH: 3.8, palette: LIGHT_TINT_PALETTE,     roofs: ['hipped', 'gabled', 'azotea'], tier: 'historic' },
  industrial_loft:    { minH: 10.6, spanH: 4.6, palette: LIGHT_TINT_PALETTE,     roofs: ['barrel-vault', 'barrel-vault', 'gabled'], tier: 'both' },
  stone_palacete:     { minH: 12.6, spanH: 4.8, palette: LIGHT_TINT_PALETTE,     roofs: ['cross-gabled', 'mansard', 'hipped', 'cross-gabled'], tier: 'grand' },
  chevron_terracotta: { minH: 14.4, spanH: 6.4, palette: LIGHT_TINT_PALETTE,     roofs: ['azotea', 'azotea', 'hipped'], tier: 'both' },
  haussmann_sage:     { minH: 15.6, spanH: 6.0, palette: LIGHT_TINT_PALETTE,     roofs: ['mansard', 'mansard', 'hipped', 'barrel-vault'], tier: 'grand' },
};

const ALL_STYLE_KEYS = Object.keys(FACADE_PROFILES);
const GRAND_STYLE_POOL = ALL_STYLE_KEYS.filter((k) => FACADE_PROFILES[k].tier !== 'historic');
const HISTORIC_STYLE_POOL = ALL_STYLE_KEYS.filter((k) => FACADE_PROFILES[k].tier !== 'grand');

// Vibrant sunlit Madrid terracotta clay-tile roof hues
const TERRACOTTA_ROOF_PALETTE = [
  0xde7c4a,
  0xd66f3e,
  0xe68b56,
  0xcf6538,
  0xe2824c,
  0xd97948,
  0xeb955e,
  0xc9693f,
];

// Cool luminous Madrid slate ("pizarra") roofs
const SLATE_ROOF_PALETTE = [0x7a90a8, 0x6b829c, 0x889cb2];

// Patinated verdigris-copper, zinc-blue & warm bronze barrel-vault roof hues
const COPPER_VAULT_PALETTE = [
  0x6da697, // sunlit verdigris copper
  0x7c9eb2, // zinc-slate blue
  0x84b5a4, // pale sage patina
  0x96a8b8, // silver zinc
  0xc98a5e, // warm burnished copper-terracotta
];

// Vibrant sunlit emerald / olive / Mediterranean green foliage palette
const LEAF_PALETTE = [
  0x489e40,
  0x5cb348,
  0x3b8c3b,
  0x6ec04e,
  0x4fa644,
  0x78c452,
  0x42943e,
];

// Exact real-world Manzanares / Madrid Río river centerline (lat, lng) matching Esri map tiles
const MADRID_RIO_PATH = [
  [40.4272, -3.7308],
  [40.4222, -3.7262],
  [40.4182, -3.7244],
  [40.4140, -3.7235],
  [40.4094, -3.7219],
  [40.4050, -3.7204],
  [40.4002, -3.7176],
  [40.3958, -3.7102],
  [40.3918, -3.7008],
];

function getMonumentColliderBounds(lm) {
  switch (lm.id) {
    case 'mad-prado':
    case 'pal-museo':
      return { hx: 25, hz: 13, h: 22 };
    case 'mad-palacio-real':
      return { hx: 25, hz: 23, h: 28 };
    case 'mad-almudena':
      return { hx: 18, hz: 22, h: 42 };
    case 'mad-puerta-alcala':
      return { hx: 16.5, hz: 5, h: 27 };
    case 'mad-puerta-sol':
      return { hx: 18, hz: 10.5, h: 35 };
    case 'mad-plaza-mayor':
      return { hx: 22, hz: 22, h: 28 };
    case 'mad-gran-via':
      return { hx: 16, hz: 14, h: 36 };
    case 'mad-cuatro-torres':
      return { hx: 34, hz: 10, h: 96 };
    case 'mad-bernabeu':
      return { hx: 31, hz: 35, h: 22 };
    case 'mad-atocha':
      return { hx: 22, hz: 15, h: 23 };
    case 'mad-sanchinarro':
      return { hx: 13, hz: 6.5, h: 34 };
    case 'mad-madrid-rio':
      return null;
    case 'pal-cristo':
      return { hx: 13, hz: 13, h: 50 };
    case 'pal-catedral':
    case 'bcn-catedral':
      return { hx: 15, hz: 17, h: 39 };
    case 'bcn-sagrada':
      return { hx: 15, hz: 16, h: 66 };
    case 'bcn-casa-batllo':
      return { hx: 11, hz: 8, h: 32 };
    case 'bcn-camp-nou':
      return { hx: 29, hz: 29, h: 17 };
    default:
      break;
  }
  if (lm.category === 'park') return null;
  if (lm.category === 'cathedral') return { hx: 15, hz: 17, h: 39 };
  if (lm.category === 'museum') return { hx: 25, hz: 13, h: 22 };
  if (lm.category === 'monument') return { hx: 14, hz: 14, h: 26 };
  if (lm.category === 'square') return { hx: 15, hz: 6, h: 25, dz: -10 };
  return { hx: 11, hz: 11, h: 33 };
}

function getLandmarkClearRadius(lm) {
  switch (lm.id) {
    case 'mad-retiro': return 165;
    case 'mad-casa-de-campo': return 195;
    case 'mad-bernabeu': return 58;
    case 'mad-cuatro-torres': return 56;
    case 'mad-palacio-real': return 48;
    case 'mad-prado': return 44;
    case 'mad-atocha': return 46;
    case 'mad-almudena': return 42;
    case 'mad-madrid-rio': return 52;
    case 'mad-plaza-mayor': return 38;
    case 'mad-puerta-sol': return 34;
    case 'mad-puerta-alcala': return 34;
    case 'mad-gran-via': return 28;
    case 'bcn-camp-nou': return 54;
    default:
      return lm.category === 'park' ? 92 : 38;
  }
}

function sqDistPointToSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-4) return (px - ax) * (px - ax) + (pz - az) * (pz - az);
  let t = ((px - ax) * dx + (pz - az) * dz) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = ax + t * dx;
  const cz = az + t * dz;
  return (px - cx) * (px - cx) + (pz - cz) * (pz - cz);
}

// =========================================================================
// 6 DISTINCT 3D ROOF GEOMETRIES (hipped, gabled, mansard, azotea, cross-gabled, barrel-vault)
// =========================================================================

// ROOF 1: Classic 4-slope Hipped Spanish Terracotta Roof (ridge along X)
function createHippedRoofGeometry(ridgeHalf = 0.28) {
  const A = [-0.5, 0, 0.5], B = [0.5, 0, 0.5], C = [0.5, 0, -0.5], D = [-0.5, 0, -0.5];
  const L = [-ridgeHalf, 1, 0], R = [ridgeHalf, 1, 0];

  const positions = [], uvs = [];
  const pushTri = (p0, p1, p2, uv0, uv1, uv2) => {
    positions.push(...p0, ...p1, ...p2);
    uvs.push(...uv0, ...uv1, ...uv2);
  };

  pushTri(A, B, R, [0, 0], [1, 0], [0.5 + ridgeHalf, 1]);
  pushTri(A, R, L, [0, 0], [0.5 + ridgeHalf, 1], [0.5 - ridgeHalf, 1]);
  pushTri(C, D, L, [0, 0], [1, 0], [0.5 + ridgeHalf, 1]);
  pushTri(C, L, R, [0, 0], [0.5 + ridgeHalf, 1], [0.5 - ridgeHalf, 1]);
  pushTri(B, C, R, [0, 0], [1, 0], [0.5, 1]);
  pushTri(D, A, L, [0, 0], [1, 0], [0.5, 1]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ROOF 2: Classic 2-slope Gabled Historic Townhouse Roof (triangular gable ends at ±X)
function createGabledRoofGeometry() {
  const A = [-0.5, 0, 0.5], B = [0.5, 0, 0.5], C = [0.5, 0, -0.5], D = [-0.5, 0, -0.5];
  const L = [-0.5, 1, 0], R = [0.5, 1, 0];

  const positions = [], uvs = [];
  const pushTri = (p0, p1, p2, uv0, uv1, uv2) => {
    positions.push(...p0, ...p1, ...p2);
    uvs.push(...uv0, ...uv1, ...uv2);
  };

  pushTri(A, B, R, [0, 0], [1, 0], [1, 1]);
  pushTri(A, R, L, [0, 0], [1, 1], [0, 1]);
  pushTri(C, D, L, [0, 0], [1, 0], [1, 1]);
  pushTri(C, L, R, [0, 0], [1, 1], [0, 1]);
  pushTri(B, C, R, [0, 0], [1, 0], [0.5, 0.7]);
  pushTri(D, A, L, [0, 0], [1, 0], [0.5, 0.7]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ROOF 3: Beveled Madrid / Beaux-Arts Slate Mansard Roof (steep sloped skirts + flat top deck)
function createMansardRoofGeometry(ix = 0.35, iz = 0.33) {
  const A = [-0.5, 0, 0.5], B = [0.5, 0, 0.5], C = [0.5, 0, -0.5], D = [-0.5, 0, -0.5];
  const A2 = [-ix, 1, iz], B2 = [ix, 1, iz], C2 = [ix, 1, -iz], D2 = [-ix, 1, -iz];

  const positions = [], uvs = [];
  const pushQuad = (p0, p1, p2, p3) => {
    positions.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  };

  pushQuad(A, B, B2, A2);
  pushQuad(C, D, D2, C2);
  pushQuad(B, C, C2, B2);
  pushQuad(D, A, A2, D2);
  pushQuad(A2, B2, C2, D2);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ROOF 4: Flat Azotea Parapet Roof Terrace (+ recessed stepped Ático penthouse handled via instanced boxes)

// ROOF 5: Intersecting "+" Cross-Gabled Villa / Palacete Roof (4 crisp gables meeting at central ridge cross!)
function createCrossGabledRoofGeometry() {
  const SW = [-0.5, 0, 0.5], SE = [0.5, 0, 0.5], NE = [0.5, 0, -0.5], NW = [-0.5, 0, -0.5];
  const P = [0, 1, 0];
  const N = [0, 1, -0.5], S = [0, 1, 0.5], E = [0.5, 1, 0], W = [-0.5, 1, 0];

  const positions = [], uvs = [];
  const pushTri = (p0, p1, p2, uv0, uv1, uv2) => {
    positions.push(...p0, ...p1, ...p2);
    uvs.push(...uv0, ...uv1, ...uv2);
  };

  // 8 crisp sloped roof valleys forming a "+" ridge crown
  pushTri(P, S, SE, [0, 1], [1, 1], [1, 0]);
  pushTri(P, SE, E, [0, 1], [1, 0], [1, 1]);
  pushTri(P, E, NE, [0, 1], [1, 1], [1, 0]);
  pushTri(P, NE, N, [0, 1], [1, 0], [1, 1]);
  pushTri(P, N, NW, [0, 1], [1, 1], [1, 0]);
  pushTri(P, NW, W, [0, 1], [1, 0], [1, 1]);
  pushTri(P, W, SW, [0, 1], [1, 1], [1, 0]);
  pushTri(P, SW, S, [0, 1], [1, 0], [1, 1]);

  // 4 triangular gable end walls
  pushTri(SW, SE, S, [0, 0], [1, 0], [0.5, 0.8]);
  pushTri(SE, NE, E, [0, 0], [1, 0], [0.5, 0.8]);
  pushTri(NE, NW, N, [0, 0], [1, 0], [0.5, 0.8]);
  pushTri(NW, SW, W, [0, 0], [1, 0], [0.5, 0.8]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ROOF 6: Curved Arched Barrel-Vault Roof (verdigris-copper / zinc standing-seam vault along X!)
function createBarrelVaultRoofGeometry(segs = 10) {
  const positions = [], uvs = [];
  const pushTri = (p0, p1, p2, uv0, uv1, uv2) => {
    positions.push(...p0, ...p1, ...p2);
    uvs.push(...uv0, ...uv1, ...uv2);
  };

  for (let i = 0; i < segs; i++) {
    const t0 = (i / segs) * Math.PI;
    const t1 = ((i + 1) / segs) * Math.PI;
    const z0 = 0.5 * Math.cos(t0), y0 = Math.sin(t0);
    const z1 = 0.5 * Math.cos(t1), y1 = Math.sin(t1);
    const v0 = i / segs, v1 = (i + 1) / segs;

    const p0 = [-0.5, y0, z0], p1 = [0.5, y0, z0], p2 = [0.5, y1, z1], p3 = [-0.5, y1, z1];
    // Curved upper vault strip
    pushTri(p0, p1, p2, [0, v0], [1, v0], [1, v1]);
    pushTri(p0, p2, p3, [0, v0], [1, v1], [0, v1]);

    // Right (+X) arched lunette cap
    pushTri([0.5, 0, 0], [0.5, y1, z1], [0.5, y0, z0], [0.5, 0], [0.5 + z1, y1], [0.5 + z0, y0]);
    // Left (-X) arched lunette cap
    pushTri([-0.5, 0, 0], [-0.5, y0, z0], [-0.5, y1, z1], [0.5, 0], [0.5 + z0, y0], [0.5 + z1, y1]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// Multi-lobed illustrated Mediterranean tree crown (4 overlapping puffy lobes + top-sunlit shading!)
function createPuffyCrownGeometry() {
  const lobes = [
    { r: 2.85, x: 0.0, y: 0.55, z: 0.0, sy: 0.92 },
    { r: 2.15, x: 1.55, y: -0.15, z: 0.7, sy: 0.86 },
    { r: 2.1, x: -1.5, y: -0.2, z: 0.85, sy: 0.86 },
    { r: 2.2, x: 0.05, y: -0.1, z: -1.55, sy: 0.88 },
  ];

  const posArr = [], normArr = [], colArr = [];
  const baseGeo = new THREE.IcosahedronGeometry(1, 1);
  const nonIdx = baseGeo.index ? baseGeo.toNonIndexed() : baseGeo;
  const bPos = nonIdx.attributes.position;
  const bNorm = nonIdx.attributes.normal;

  for (const lb of lobes) {
    for (let i = 0; i < bPos.count; i++) {
      const vx = bPos.getX(i) * lb.r + lb.x;
      const vy = bPos.getY(i) * lb.r * lb.sy + lb.y;
      const vz = bPos.getZ(i) * lb.r + lb.z;
      posArr.push(vx, vy, vz);
      normArr.push(bNorm.getX(i), bNorm.getY(i), bNorm.getZ(i));

      const hFrac = Math.max(0, Math.min(1, (vy + 2.4) / 5.4));
      colArr.push(0.62 + hFrac * 0.52, 0.72 + hFrac * 0.40, 0.58 + hFrac * 0.24);
    }
  }

  baseGeo.dispose();
  if (nonIdx !== baseGeo) nonIdx.dispose();

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normArr, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
  return geo;
}

function disposeSubtree(obj, keepMaterials = null) {
  obj.traverse?.((node) => {
    if (node.geometry && typeof node.geometry.dispose === 'function') {
      node.geometry.dispose();
    }
    if (node.material) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      for (const m of mats) {
        if (!m || (keepMaterials && keepMaterials.has(m))) continue;
        if (typeof m.dispose === 'function') m.dispose();
      }
    }
  });
}

export class StylizedCityBuilder {
  constructor(scene) {
    this.scene = scene;
    this.cityGroup = new THREE.Group();
    this.scene.add(this.cityGroup);

    // All 20 Spanish illustrated architectural facade textures!
    this.allFacadeTex = createAllFacadeStyleTextures();
    this.wallMats = {};
    for (const [key, tex] of Object.entries(this.allFacadeTex)) {
      const isStone = /grand|artdeco|veranda|stone|haussmann|terrace|rationalist|chevron/.test(key);
      this.wallMats[key] = new THREE.MeshStandardMaterial({
        map: tex.map,
        emissiveMap: tex.emissiveMap,
        emissive: new THREE.Color(isStone ? 0xffdc90 : 0xffcf70),
        emissiveIntensity: 0.06,
        roughness: isStone ? 0.78 : 0.85,
        metalness: isStone ? 0.05 : 0.03,
      });
    }

    // Roof & landscape textures
    this.roofTex = createTerracottaRoofTexture();
    this.slateRoofTex = createSlateRoofTexture();
    this.azoteaTex = createAzoteaRoofTexture();
    this.copperVaultTex = createCopperVaultRoofTexture();
    this.glassTex = createGlassTowerTextures();
    this.waterTex = createWaterTexture();

    this.roofMat = new THREE.MeshStandardMaterial({
      map: this.roofTex,
      roughness: 0.82,
      metalness: 0.04,
    });

    this.slateRoofMat = new THREE.MeshStandardMaterial({
      map: this.slateRoofTex,
      roughness: 0.54,
      metalness: 0.18,
    });

    this.azoteaMat = new THREE.MeshStandardMaterial({
      map: this.azoteaTex,
      roughness: 0.88,
      metalness: 0.02,
    });

    this.copperVaultMat = new THREE.MeshStandardMaterial({
      map: this.copperVaultTex,
      roughness: 0.44,
      metalness: 0.24,
    });

    this.glassMat = new THREE.MeshStandardMaterial({
      map: this.glassTex.map,
      emissiveMap: this.glassTex.emissiveMap,
      emissive: new THREE.Color(0x9be2ff),
      emissiveIntensity: 0.14,
      roughness: 0.30,
      metalness: 0.22,
    });

    this.detailMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.04,
    });

    this.cupolaDrumMat = new THREE.MeshStandardMaterial({
      color: 0xf7efe0,
      roughness: 0.74,
      metalness: 0.05,
    });

    this.patioMat = new THREE.MeshStandardMaterial({
      color: 0xe2d3bc,
      roughness: 0.94,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    this.lawnMat = new THREE.MeshLambertMaterial({
      color: 0x6ca652,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    this.waterMat = new THREE.MeshStandardMaterial({
      map: this.waterTex,
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.16,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    this.bankMat = new THREE.MeshLambertMaterial({
      color: 0xe6decb,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x694c36, roughness: 0.92 });
    this.leafMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.82,
      metalness: 0.02,
    });

    this.colliders = [];
    this.landmarkVisuals = new Map();
  }

  setNightMode(intensity) {
    const val = 0.05 + intensity * 0.95;
    for (const m of Object.values(this.wallMats)) {
      m.emissiveIntensity = val;
    }
    this.glassMat.emissiveIntensity = 0.12 + intensity * 0.85;
  }

  clear() {
    const sharedMats = new Set([
      ...Object.values(this.wallMats),
      this.roofMat,
      this.slateRoofMat,
      this.azoteaMat,
      this.copperVaultMat,
      this.glassMat,
      this.detailMat,
      this.cupolaDrumMat,
      this.patioMat,
      this.lawnMat,
      this.waterMat,
      this.bankMat,
      this.trunkMat,
      this.leafMat,
    ]);
    while (this.cityGroup.children.length > 0) {
      const ch = this.cityGroup.children.pop();
      this.cityGroup.remove(ch);
      disposeSubtree(ch, sharedMats);
    }
    this.colliders = [];
    this.landmarkVisuals.clear();
  }

  _buildMadridWaterAndParks(proj, riverSegments) {
    const riverPts = MADRID_RIO_PATH.map(([lat, lng]) => proj.toXZ(lat, lng));
    for (let i = 0; i < riverPts.length - 1; i++) {
      const a = riverPts[i];
      const b = riverPts[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      if (len < 1) continue;
      const cx = (a.x + b.x) * 0.5;
      const cz = (a.z + b.z) * 0.5;
      const angle = Math.atan2(dx, dz);

      riverSegments.push({ ax: a.x, az: a.z, bx: b.x, bz: b.z });

      const parkStrip = new THREE.Mesh(new THREE.PlaneGeometry(78, len + 26), this.lawnMat);
      parkStrip.rotation.set(-Math.PI / 2, 0, angle, 'YXZ');
      parkStrip.position.set(cx, 0.07, cz);
      parkStrip.receiveShadow = true;
      this.cityGroup.add(parkStrip);

      const bank = new THREE.Mesh(new THREE.PlaneGeometry(34, len + 14), this.bankMat);
      bank.rotation.set(-Math.PI / 2, 0, angle, 'YXZ');
      bank.position.set(cx, 0.11, cz);
      bank.receiveShadow = true;
      this.cityGroup.add(bank);

      const water = new THREE.Mesh(new THREE.PlaneGeometry(24, len + 12), this.waterMat);
      water.rotation.set(-Math.PI / 2, 0, angle, 'YXZ');
      water.position.set(cx, 0.16, cz);
      water.receiveShadow = true;
      this.cityGroup.add(water);
    }

    const retiroCenter = proj.toXZ(40.4158, -3.6828);
    const retiroLawn = new THREE.Mesh(new THREE.PlaneGeometry(430, 520), this.lawnMat);
    retiroLawn.rotation.x = -Math.PI / 2;
    retiroLawn.position.set(retiroCenter.x, 0.06, retiroCenter.z);
    retiroLawn.receiveShadow = true;
    this.cityGroup.add(retiroLawn);

    const estanqueP = proj.toXZ(40.4173, -3.6842);
    const estBank = new THREE.Mesh(new THREE.PlaneGeometry(118, 86), this.bankMat);
    estBank.rotation.x = -Math.PI / 2;
    estBank.position.set(estanqueP.x, 0.10, estanqueP.z);
    this.cityGroup.add(estBank);

    const estWater = new THREE.Mesh(new THREE.PlaneGeometry(108, 76), this.waterMat);
    estWater.rotation.x = -Math.PI / 2;
    estWater.position.set(estanqueP.x, 0.15, estanqueP.z);
    this.cityGroup.add(estWater);

    const cdcP = proj.toXZ(40.4185, -3.7517);
    const cdcLawn = new THREE.Mesh(new THREE.CircleGeometry(245, 32), this.lawnMat);
    cdcLawn.rotation.x = -Math.PI / 2;
    cdcLawn.position.set(cdcP.x, 0.07, cdcP.z);
    cdcLawn.receiveShadow = true;
    this.cityGroup.add(cdcLawn);

    const lagoP = proj.toXZ(40.4178, -3.7365);
    const lagoBank = new THREE.Mesh(new THREE.CircleGeometry(48, 28), this.bankMat);
    lagoBank.rotation.x = -Math.PI / 2;
    lagoBank.scale.set(1.35, 0.85, 1);
    lagoBank.position.set(lagoP.x, 0.11, lagoP.z);
    this.cityGroup.add(lagoBank);

    const lagoWater = new THREE.Mesh(new THREE.CircleGeometry(43, 28), this.waterMat);
    lagoWater.rotation.x = -Math.PI / 2;
    lagoWater.scale.set(1.35, 0.85, 1);
    lagoWater.position.set(lagoP.x, 0.16, lagoP.z);
    this.cityGroup.add(lagoWater);
  }

  buildCity(city, pois, proj, discoveredIds = []) {
    this.clear();
    const rand = seededRandom(`illustrated-city-20x6:${city.id}`);
    const discSet = new Set(discoveredIds);

    const roadPolylines = [];
    const roadSegments = [];
    for (const r of pois.roads || []) {
      if (!Array.isArray(r.pts) || r.pts.length < 2) continue;
      const pts = r.pts.map(([lat, lng]) => proj.toXZ(lat, lng));
      roadPolylines.push({ name: r.name || 'Calle', type: r.type || 'road', pts });
      for (let i = 0; i < pts.length - 1; i++) {
        const dx = pts[i + 1].x - pts[i].x;
        const dz = pts[i + 1].z - pts[i].z;
        const len = Math.hypot(dx, dz);
        if (len < 2) continue;
        roadSegments.push({
          ax: pts[i].x,
          az: pts[i].z,
          bx: pts[i + 1].x,
          bz: pts[i + 1].z,
          dx,
          dz,
          len,
          ux: dx / len,
          uz: dz / len,
          name: r.name || '',
          type: r.type || 'road',
        });
      }
    }

    const riverSegments = [];
    if (city.id === 'madrid') {
      this._buildMadridWaterAndParks(proj, riverSegments);
    }

    const clearZones = [];
    for (const lm of pois.landmarks || []) {
      const p = proj.toXZ(lm.lat, lm.lng);
      clearZones.push({ x: p.x, z: p.z, r: getLandmarkClearRadius(lm) });

      if (lm.category === 'park' && lm.id !== 'mad-retiro' && lm.id !== 'mad-casa-de-campo') {
        const lawn = new THREE.Mesh(new THREE.CircleGeometry(82, 24), this.lawnMat);
        lawn.rotation.x = -Math.PI / 2;
        lawn.position.set(p.x, 0.07, p.z);
        lawn.receiveShadow = true;
        this.cityGroup.add(lawn);
      }
    }
    for (const pk of pois.pickups || []) {
      const p = proj.toXZ(pk.lat, pk.lng);
      clearZones.push({ x: p.x, z: p.z, r: 21 });
    }
    for (const pad of pois.chargers || []) {
      const p = proj.toXZ(pad.lat, pad.lng);
      clearZones.push({ x: p.x, z: p.z, r: 24 });
    }
    if (city.id === 'madrid') {
      const lagoP = proj.toXZ(40.4178, -3.7365);
      clearZones.push({ x: lagoP.x, z: lagoP.z, r: 78 });
      const retiroCenter = proj.toXZ(40.4158, -3.6828);
      clearZones.push({ x: retiroCenter.x, z: retiroCenter.z, r: 245 });
    }

    const isFootprintClear = (x, z, hx, hz, cos, sin, roadPad = 12.2) => {
      const roadPadSq = roadPad * roadPad;
      const riverPadSq = 40 * 40;
      const pts = [
        [x, z],
        [x + (hx * cos + hz * sin), z + (-hx * sin + hz * cos)],
        [x + (-hx * cos + hz * sin), z + (hx * sin + hz * cos)],
        [x + (hx * cos - hz * sin), z + (-hx * sin - hz * cos)],
        [x + (-hx * cos - hz * sin), z + (hx * sin - hz * cos)],
      ];

      for (let p = 0; p < pts.length; p++) {
        const px = pts[p][0];
        const pz = pts[p][1];

        for (let i = 0; i < clearZones.length; i++) {
          const cz = clearZones[i];
          const dx = px - cz.x;
          const dz = pz - cz.z;
          const r = p === 0 ? cz.r + Math.min(hx, hz) * 0.45 : cz.r;
          if (dx * dx + dz * dz < r * r) return false;
        }
        for (let i = 0; i < roadSegments.length; i++) {
          const seg = roadSegments[i];
          if (sqDistPointToSegment(px, pz, seg.ax, seg.az, seg.bx, seg.bz) < roadPadSq) {
            return false;
          }
        }
        for (let i = 0; i < riverSegments.length; i++) {
          const seg = riverSegments[i];
          if (sqDistPointToSegment(px, pz, seg.ax, seg.az, seg.bx, seg.bz) < riverPadSq) {
            return false;
          }
        }
      }
      return true;
    };

    // 1. Handcrafted Illustrated 3D Monuments + Sleek Landmark Rings
    for (const lm of pois.landmarks || []) {
      const p = proj.toXZ(lm.lat, lm.lng);
      const monument = createLandmarkMonument(lm);
      monument.position.set(p.x, 0, p.z);
      this.cityGroup.add(monument);

      const isDisc = discSet.has(lm.id);
      const ringCol = isDisc ? 0x10b981 : 0xfbbf24;
      const ringMat = new THREE.MeshBasicMaterial({
        color: ringCol,
        transparent: true,
        opacity: 0.54,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(19, 0.65, 10, 32), ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.set(p.x, 42, p.z);
      this.cityGroup.add(ringMesh);

      const beamMat = new THREE.MeshBasicMaterial({
        color: ringCol,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
      });
      const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.2, 54, 12, 1, true), beamMat);
      beamMesh.position.set(p.x, 27, p.z);
      this.cityGroup.add(beamMesh);

      const mCol = getMonumentColliderBounds(lm);
      if (mCol) {
        this.colliders.push({
          x: p.x,
          z: p.z + (mCol.dz || 0),
          hx: mCol.hx,
          hz: mCol.hz,
          h: mCol.h,
          cos: 1,
          sin: 0,
        });
      }

      this.landmarkVisuals.set(lm.id, { ringMesh, ringMat, beamMesh, beamMat, isDisc });
    }

    // 2. Glowing Cyan Charging Pads
    for (const pad of pois.chargers || []) {
      const p = proj.toXZ(pad.lat, pad.lng);
      const padGroup = new THREE.Group();
      padGroup.position.set(p.x, 0.22, p.z);

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(14, 15.5, 0.8, 24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 })
      );
      disc.position.y = 0.4;
      padGroup.add(disc);

      const ringOuter = new THREE.Mesh(
        new THREE.RingGeometry(10.5, 13.5, 24),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
      );
      ringOuter.rotation.x = -Math.PI / 2;
      ringOuter.position.y = 0.86;
      padGroup.add(ringOuter);

      const ringInner = new THREE.Mesh(
        new THREE.RingGeometry(4.5, 6.5, 24),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide })
      );
      ringInner.rotation.x = -Math.PI / 2;
      ringInner.position.y = 0.88;
      padGroup.add(ringInner);

      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(8.5, 11.5, 20, 18, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.12,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.y = 10.5;
      padGroup.add(beam);

      this.cityGroup.add(padGroup);
    }

    // 3. Quiet Zones ("Siesta Hour")
    for (const qz of pois.quietZones || []) {
      const p = proj.toXZ(qz.lat, qz.lng);
      const r = qz.radiusM || 180;
      const qMesh = new THREE.Mesh(
        new THREE.RingGeometry(r - 3.5, r, 48),
        new THREE.MeshBasicMaterial({
          color: 0xa78bfa,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      qMesh.rotation.x = -Math.PI / 2;
      qMesh.position.set(p.x, 0.32, p.z);
      this.cityGroup.add(qMesh);
    }

    // 4. 20 Spanish Architectural Facades × 6 Distinct Roof Types × 6 Block Archetypes!
    const wallBatches = {};
    for (const k of ALL_STYLE_KEYS) wallBatches[k] = [];

    // 6 Roof Batches:
    const hippedTerracottaRoofs = [];  // Roof 1: Hipped clay tile
    const gabledTerracottaRoofs = [];  // Roof 2: Gabled clay tile
    const mansardSlateRoofs = [];      // Roof 3: Slate mansard
    const azoteaRoofs = [];            // Roof 4: Flat tiled azotea (+ stepped ático penthouse!)
    const crossGabledRoofs = [];       // Roof 5: Intersecting "+" cross-gabled clay tile
    const barrelVaultRoofs = [];       // Roof 6: Curved arched copper/zinc barrel-vault

    const cornerCupolas = [];
    const roofDetails = [];
    const glassSpecs = [];
    const patioPads = [];
    const courtyardTrees = [];

    const HASH_CELL = 64;
    const blockBuckets = new Map();

    const overlapsExistingBlock = (x, z, r) => {
      const gx = Math.floor(x / HASH_CELL);
      const gz = Math.floor(z / HASH_CELL);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const list = blockBuckets.get(`${gx + ox},${gz + oz}`);
          if (!list) continue;
          for (let i = 0; i < list.length; i++) {
            const b = list[i];
            const minD = b.r + r;
            const dx = x - b.x;
            const dz = z - b.z;
            if (dx * dx + dz * dz < minD * minD) return true;
          }
        }
      }
      return false;
    };

    const pickFrom = (arr) => arr[Math.floor(rand() * arr.length)];

    const pickStyle = (isGrandArea, prevStyle = null) => {
      const pool = isGrandArea
        ? (rand() < 0.72 ? GRAND_STYLE_POOL : ALL_STYLE_KEYS)
        : (rand() < 0.72 ? HISTORIC_STYLE_POOL : ALL_STYLE_KEYS);
      for (let tries = 0; tries < 5; tries++) {
        const s = pickFrom(pool);
        if (s !== prevStyle) return s;
      }
      return pickFrom(ALL_STYLE_KEYS);
    };

    const registerBlock = (x, z, w, d, rotY, isGrandArea = false) => {
      const cos = Math.cos(rotY);
      const sin = Math.sin(rotY);
      const hx = w * 0.5;
      const hz = d * 0.5;
      const packR = Math.hypot(hx, hz) * 0.78 + 2.2;

      if (overlapsExistingBlock(x, z, packR)) return false;
      if (!isFootprintClear(x, z, hx, hz, cos, sin, 12.2)) return false;

      const rec = { x, z, r: packR };
      const key = `${Math.floor(x / HASH_CELL)},${Math.floor(z / HASH_CELL)}`;
      if (!blockBuckets.has(key)) blockBuckets.set(key, []);
      blockBuckets.get(key).push(rec);

      const isModern =
        (city.id === 'madrid' &&
          (z < -5900 || (z < -3400 && z > -4200 && Math.abs(x - 1150) < 260 && rand() < 0.25))) ||
        (city.id === 'barcelona' && x > 1650 && rand() < 0.42) ||
        (Math.hypot(x, z) > 2100 && rand() < 0.06);

      if (isModern) {
        const mh = 26 + rand() * 32;
        const mw = Math.min(w, 22 + rand() * 10);
        const md = Math.min(d, 20 + rand() * 10);
        glassSpecs.push({ x, z, w: mw, d: md, h: mh, rotY });
        this.colliders.push({ x, z, hx: mw * 0.5, hz: md * 0.5, h: mh, cos, sin });
        return true;
      }

      const toWorld = (lx, lz) => ({
        x: x + (lx * cos + lz * sin),
        z: z + (-lx * sin + lz * cos),
      });

      let maxBlockH = 0;

      const addBuilding = (lx, lz, bw, bd, style, { forceRoof = null, heightBonus = 0 } = {}) => {
        if (bw < 4.5 || bd < 4.5) return null;
        const prof = FACADE_PROFILES[style] || FACADE_PROFILES.classic;
        const wp = toWorld(lx, lz);
        const wallCol = pickFrom(prof.palette);
        const h = Math.max(8.5, prof.minH + rand() * prof.spanH + heightBonus);

        wallBatches[style].push({ x: wp.x, z: wp.z, w: bw, d: bd, h, rotY, wallCol });

        // Select among the 6 distinct roof types!
        const roofKind = forceRoof || pickFrom(prof.roofs);
        let topH = h;
        const minSide = Math.min(bw, bd);

        if (roofKind === 'azotea') {
          // ROOF 4: Flat Azotea Parapet Roof Terrace + optional stepped Ático penthouse
          azoteaRoofs.push({ x: wp.x, y: h + 0.35, z: wp.z, w: bw * 1.02, h: 0.75, d: bd * 1.02, rotY });
          topH = h + 0.8;

          if (minSide >= 7.2 && rand() < 0.68) {
            const pw = bw * (0.58 + rand() * 0.14);
            const pd = bd * (0.56 + rand() * 0.14);
            const ph = 2.6 + rand() * 1.4;
            const ox = (rand() - 0.5) * (bw - pw) * 0.55;
            const oz = (rand() - 0.5) * (bd - pd) * 0.55;
            const pp = toWorld(lx + ox, lz + oz);
            wallBatches.terrace.push({
              x: pp.x,
              z: pp.z,
              w: pw,
              d: pd,
              h: ph,
              yBase: h + 0.65,
              rotY,
              wallCol: pickFrom(TERRACE_WALL_PALETTE),
            });
            if (rand() < 0.55) {
              azoteaRoofs.push({ x: pp.x, y: h + 0.65 + ph + 0.25, z: pp.z, w: pw * 1.04, h: 0.5, d: pd * 1.04, rotY });
              topH = h + ph + 1.2;
            } else {
              const rH = Math.min(2.6, Math.max(1.5, Math.min(pw, pd) * 0.28));
              hippedTerracottaRoofs.push({
                x: pp.x, z: pp.z, w: pw, d: pd, h: h + 0.65 + ph, roofH: rH, rotY,
                roofCol: pickFrom(TERRACOTTA_ROOF_PALETTE),
              });
              topH = h + ph + rH + 0.7;
            }
          }
        } else if (roofKind === 'mansard') {
          // ROOF 3: Beveled Madrid Slate Mansard Roof
          const roofH = Math.min(3.8, Math.max(2.3, minSide * 0.28));
          mansardSlateRoofs.push({
            x: wp.x, z: wp.z, w: bw, d: bd, h, roofH, rotY,
            roofCol: pickFrom(SLATE_ROOF_PALETTE),
          });
          topH = h + roofH;
        } else if (roofKind === 'cross-gabled') {
          // ROOF 5: Intersecting "+" Cross-Gabled Terracotta Villa Roof
          const roofH = Math.min(4.7, Math.max(2.5, minSide * 0.34));
          crossGabledRoofs.push({
            x: wp.x, z: wp.z, w: bw, d: bd, h, roofH, rotY,
            roofCol: pickFrom(TERRACOTTA_ROOF_PALETTE),
          });
          topH = h + roofH;
        } else if (roofKind === 'barrel-vault') {
          // ROOF 6: Sweeping Arched Barrel-Vault Copper/Zinc Roof
          const roofH = Math.min(4.4, Math.max(2.3, minSide * 0.34));
          barrelVaultRoofs.push({
            x: wp.x, z: wp.z, w: bw, d: bd, h, roofH, rotY,
            roofCol: pickFrom(COPPER_VAULT_PALETTE),
          });
          topH = h + roofH;
        } else if (roofKind === 'gabled') {
          // ROOF 2: Classic 2-Slope Gabled Terracotta Roof
          const roofH = Math.min(4.8, Math.max(2.4, minSide * 0.34));
          gabledTerracottaRoofs.push({
            x: wp.x, z: wp.z, w: bw, d: bd, h, roofH, rotY,
            roofCol: pickFrom(TERRACOTTA_ROOF_PALETTE),
          });
          topH = h + roofH;
        } else {
          // ROOF 1: Classic 4-Slope Hipped Terracotta Roof
          const roofH = Math.min(4.5, Math.max(2.2, minSide * 0.30));
          hippedTerracottaRoofs.push({
            x: wp.x, z: wp.z, w: bw, d: bd, h, roofH, rotY,
            roofCol: pickFrom(TERRACOTTA_ROOF_PALETTE),
          });
          topH = h + roofH;
        }

        if (topH > maxBlockH) maxBlockH = topH;

        if (roofKind !== 'azotea' && roofKind !== 'barrel-vault' && rand() < 0.25) {
          const span = bw >= bd ? bw : bd;
          const off = (rand() - 0.5) * span * 0.32;
          const cp = bw >= bd ? toWorld(lx + off, lz) : toWorld(lx, lz + off);
          roofDetails.push({
            x: cp.x,
            y: topH - 0.7,
            z: cp.z,
            w: 0.95 + rand() * 0.6,
            h: 1.5 + rand() * 0.9,
            d: 0.95 + rand() * 0.6,
            rotY,
            col: rand() < 0.5 ? 0xf5ebd8 : 0xd97b54,
          });
        }
        return { h, topH };
      };

      const addSubdividedStripX = (cx, cz, totalW, depth, segCount) => {
        let cursor = cx - totalW * 0.5;
        let prev = null;
        for (let i = 0; i < segCount; i++) {
          const rem = segCount - i;
          const frac = rem === 1 ? 1 : (0.72 + rand() * 0.56) / rem;
          const segW = Math.min(totalW - (cursor - (cx - totalW * 0.5)), (cx + totalW * 0.5 - cursor) * frac);
          const style = pickStyle(isGrandArea, prev);
          prev = style;
          const segD = Math.max(6.2, depth + (rand() - 0.5) * 1.6);
          addBuilding(cursor + segW * 0.5, cz, segW - 0.15, segD, style);
          cursor += segW;
        }
      };

      const addSubdividedStripZ = (cx, cz, width, totalD, segCount) => {
        let cursor = cz - totalD * 0.5;
        let prev = null;
        for (let i = 0; i < segCount; i++) {
          const rem = segCount - i;
          const frac = rem === 1 ? 1 : (0.72 + rand() * 0.56) / rem;
          const segD = Math.min(totalD - (cursor - (cz - totalD * 0.5)), (cz + totalD * 0.5 - cursor) * frac);
          const style = pickStyle(isGrandArea, prev);
          prev = style;
          const segW = Math.max(6.2, width + (rand() - 0.5) * 1.6);
          addBuilding(cx, cursor + segD * 0.5, segW, segD - 0.15, style);
          cursor += segD;
        }
      };

      const archRoll = rand();
      const canCourtyard = w >= 24 && d >= 22;

      if (canCourtyard && archRoll < 0.36) {
        // ARCHETYPE 1: Subdivided Jigsaw "Manzana Madrileña"
        const wingT = Math.min(9.4, Math.max(7.2, Math.min(w, d) * 0.28));
        const innerW = w - wingT * 2;
        const innerD = d - wingT * 2;
        addSubdividedStripX(0, -hz + wingT * 0.5, w, wingT, w >= 31 ? 3 : 2);
        addSubdividedStripX(0, hz - wingT * 0.5, w, wingT, w >= 33 ? 3 : 2);
        if (innerD > 4.5) {
          const nZ = innerD >= 14 ? 2 : 1;
          addSubdividedStripZ(-hx + wingT * 0.5, 0, wingT, innerD + 0.4, nZ);
          addSubdividedStripZ(hx - wingT * 0.5, 0, wingT, innerD + 0.4, nZ);
        }
        if (innerW > 4 && innerD > 4) {
          patioPads.push({ x, z, w: innerW + 1, d: innerD + 1, rotY });
          if (innerW > 7 && innerD > 7 && rand() < 0.5) {
            courtyardTrees.push({ x, z, s: 0.65 + rand() * 0.45, col: pickFrom(LEAF_PALETTE) });
          }
        }
      } else if (canCourtyard && archRoll < 0.54) {
        // ARCHETYPE 2: L-Shaped Corner Block + Leafy Pocket Plaza ("Plazuela")
        const wingT = Math.min(10.5, Math.max(7.8, Math.min(w, d) * 0.34));
        const flipX = rand() < 0.5 ? 1 : -1;
        const flipZ = rand() < 0.5 ? 1 : -1;
        const armD = d - wingT;

        addSubdividedStripX(0, flipZ * (-hz + wingT * 0.5), w, wingT, w >= 30 ? 3 : 2);
        if (armD > 5) {
          addSubdividedStripZ(flipX * (-hx + wingT * 0.5), flipZ * (wingT * 0.5), wingT, armD + 0.2, armD >= 15 ? 2 : 1);
        }
        const plzW = w - wingT, plzD = d - wingT;
        const plzC = toWorld(-flipX * (wingT * 0.5), -flipZ * (wingT * 0.5));
        patioPads.push({ x: plzC.x, z: plzC.z, w: plzW, d: plzD, rotY });
        for (let t = 0; t < 2; t++) {
          const tp = toWorld(
            -flipX * (wingT * 0.5) + (rand() - 0.5) * plzW * 0.48,
            -flipZ * (wingT * 0.5) + (rand() - 0.5) * plzD * 0.48
          );
          courtyardTrees.push({ x: tp.x, z: tp.z, s: 0.85 + rand() * 0.55, col: pickFrom(LEAF_PALETTE) });
        }
      } else if (canCourtyard && archRoll < 0.69) {
        // ARCHETYPE 3: U-Shaped Sun Courtyard Block
        const wingT = Math.min(9.5, Math.max(7.4, Math.min(w, d) * 0.29));
        const innerD = d - wingT;
        addSubdividedStripX(0, -hz + wingT * 0.5, w, wingT, w >= 30 ? 3 : 2);
        if (innerD > 5) {
          addSubdividedStripZ(-hx + wingT * 0.5, wingT * 0.5, wingT, innerD, innerD >= 16 ? 2 : 1);
          addSubdividedStripZ(hx - wingT * 0.5, wingT * 0.5, wingT, innerD, innerD >= 16 ? 2 : 1);
        }
        const openW = w - wingT * 2;
        if (openW > 5 && innerD > 5) {
          const cp = toWorld(0, wingT * 0.5);
          patioPads.push({ x: cp.x, z: cp.z, w: openW + 0.8, d: innerD + 0.5, rotY });
          courtyardTrees.push({ x: cp.x, z: cp.z, s: 0.8 + rand() * 0.45, col: pickFrom(LEAF_PALETTE) });
        }
      } else if (archRoll < 0.81) {
        // ARCHETYPE 4: Grand Corner Cupola Building ("Edificio Chaflán")
        const cornerStyle = pickFrom(['grand', 'haussmann_sage', 'salamanca_brick', 'modernista', 'stone_palacete']);
        const mainW = w * 0.56, mainD = d * 0.56;
        const mainRes = addBuilding(-hx + mainW * 0.5, -hz + mainD * 0.5, mainW, mainD, cornerStyle, {
          forceRoof: rand() < 0.65 ? 'mansard' : 'cross-gabled',
          heightBonus: 2.6,
        });

        if (mainRes) {
          const turretR = Math.min(3.4, Math.max(2.3, Math.min(mainW, mainD) * 0.19));
          const cupPos = toWorld(-hx + turretR + 0.6, -hz + turretR + 0.6);
          const drumH = (mainRes.topH - mainRes.h) + 2.4 + rand() * 1.2;
          const domeH = 3.4 + rand() * 1.4;
          cornerCupolas.push({
            x: cupPos.x, yBase: mainRes.h - 0.6, z: cupPos.z, r: turretR, drumH, domeH,
            slateCol: pickFrom(SLATE_ROOF_PALETTE),
          });
          maxBlockH = Math.max(maxBlockH, mainRes.h + drumH + domeH);
        }
        const remW = w - mainW, remD = d - mainD;
        if (remW > 6.5) addBuilding(hx - remW * 0.5, -hz + d * 0.36, remW - 0.2, d * 0.72, pickStyle(isGrandArea, cornerStyle));
        if (remD > 6.5) addBuilding(-hx + mainW * 0.46, hz - remD * 0.5, mainW * 0.92, remD - 0.2, pickStyle(isGrandArea, cornerStyle));
        if (remW > 7 && remD > 6) {
          const gp = toWorld(hx - remW * 0.5, hz - remD * 0.5);
          courtyardTrees.push({ x: gp.x, z: gp.z, s: 0.9 + rand() * 0.4, col: pickFrom(LEAF_PALETTE) });
        }
      } else if (archRoll < 0.92) {
        // ARCHETYPE 5: Historic Colorful Rowhouse Cluster ("Casas de Vecinos")
        const splitAlongX = w >= d;
        const count = splitAlongX ? (w >= 30 ? 4 : 3) : (d >= 28 ? 4 : 3);
        if (splitAlongX) {
          addSubdividedStripX(0, 0, w, Math.min(d, 15.5), count);
          if (d > 19) addSubdividedStripX(0, hz - 5.2, w * 0.92, 9.2, Math.max(2, count - 1));
        } else {
          addSubdividedStripZ(0, 0, Math.min(w, 15.5), d, count);
          if (w > 19) addSubdividedStripZ(hx - 5.2, 0, 9.2, d * 0.92, Math.max(2, count - 1));
        }
      } else {
        // ARCHETYPE 6: Stepped Modernist / Vaulted Loft Block (Terrazas, Áticos & Barrel-Vault Halls!)
        const styleA = pickFrom(['terrace', 'rationalist', 'chevron_terracotta', 'industrial_loft', 'artdeco']);
        const roofA = styleA === 'industrial_loft' ? 'barrel-vault' : 'azotea';
        const splitX = w >= d;
        if (splitX) {
          const w1 = w * (0.48 + rand() * 0.14), w2 = w - w1;
          addBuilding(-hx + w1 * 0.5, 0, w1 - 0.2, d * (0.82 + rand() * 0.14), styleA, { forceRoof: roofA, heightBonus: 1.8 });
          addBuilding(hx - w2 * 0.5, (rand() - 0.5) * 2.5, w2 - 0.2, d * (0.76 + rand() * 0.16), pickStyle(isGrandArea, styleA));
        } else {
          const d1 = d * (0.48 + rand() * 0.14), d2 = d - d1;
          addBuilding(0, -hz + d1 * 0.5, w * (0.82 + rand() * 0.14), d1 - 0.2, styleA, { forceRoof: roofA, heightBonus: 1.8 });
          addBuilding((rand() - 0.5) * 2.5, hz - d2 * 0.5, w * (0.76 + rand() * 0.16), d2 - 0.2, pickStyle(isGrandArea, styleA));
        }
      }

      this.colliders.push({ x, z, hx, hz, h: Math.max(10, maxBlockH), cos, sin });
      return true;
    };

    // PASS A: Street-Hugging Blocks along real Spanish avenues
    for (const seg of roadSegments) {
      const roadAngle = Math.atan2(seg.dx, seg.dz);
      const rx = -seg.uz, rz = seg.ux;
      const isGrandBoulevard = /Gran Vía|Alcalá|Prado|Serrano|Castellana|Gràcia|Diagonal|Mayor/i.test(seg.name);
      const step = 35;
      const count = Math.floor(seg.len / step);

      for (let i = 0; i <= count; i++) {
        const dist = Math.min(seg.len - 10, 11 + i * step);
        if (dist < 6) continue;
        const bx = seg.ax + seg.ux * dist;
        const bz = seg.az + seg.uz * dist;

        for (const side of [-1, 1]) {
          const bw = 22 + rand() * 17;
          const bd = 20 + rand() * 16;
          const latOff = 13.6 + bw * 0.5;
          registerBlock(bx + rx * latOff * side, bz + rz * latOff * side, bw, bd, roadAngle, isGrandBoulevard);
        }
      }
    }

    // PASS B: Dense Historic Urban Fabric Grid
    const maxSpread = Math.min(2500, (city.radiusKm || 3) * 560);
    const coreRadius = Math.min(1420, maxSpread * 0.7);
    const cellStep = 39;

    const quadAngles = [0.06, -0.05, 0.14, -0.11];
    const gridN = Math.ceil(coreRadius / cellStep);
    for (let gx = -gridN; gx <= gridN; gx++) {
      for (let gz = -gridN; gz <= gridN; gz++) {
        const baseX = gx * cellStep + (rand() - 0.5) * 6;
        const baseZ = gz * cellStep + (rand() - 0.5) * 6;
        const dist = Math.hypot(baseX, baseZ);
        if (dist > coreRadius) continue;

        const density = dist < 740 ? 0.96 : dist < 1100 ? 0.82 : 0.60;
        if (rand() > density) continue;

        const qIdx = (baseX >= 0 ? 1 : 0) + (baseZ >= 0 ? 2 : 0);
        const rotY = quadAngles[qIdx] + (rand() - 0.5) * 0.1;
        const shapeRoll = rand();
        let bw, bd;
        if (shapeRoll < 0.35) {
          bw = 27 + rand() * 11;
          bd = 25 + rand() * 10;
        } else if (shapeRoll < 0.68) {
          bw = 29 + rand() * 10;
          bd = 17 + rand() * 8;
        } else {
          bw = 18 + rand() * 9;
          bd = 27 + rand() * 10;
        }
        const isGrand = (city.id === 'madrid' && baseX > 250 && baseZ < -150) || dist < 340;
        registerBlock(baseX, baseZ, bw, bd, rotY, isGrand);
      }
    }

    // PASS C: Outer Landmark Neighborhood Clusters
    for (const lm of pois.landmarks || []) {
      if (lm.category === 'park') continue;
      const p = proj.toXZ(lm.lat, lm.lng);
      if (Math.hypot(p.x, p.z) < coreRadius * 0.72) continue;

      const localStep = 45;
      for (let gx = -5; gx <= 5; gx++) {
        for (let gz = -5; gz <= 5; gz++) {
          const bx = p.x + gx * localStep + (rand() - 0.5) * 7;
          const bz = p.z + gz * localStep + (rand() - 0.5) * 7;
          if (Math.hypot(bx - p.x, bz - p.z) > 260) continue;
          if (rand() > 0.78) continue;
          registerBlock(bx, bz, 20 + rand() * 16, 19 + rand() * 15, (rand() - 0.5) * 0.16, false);
        }
      }
    }

    // Emit Batched InstancedMeshes (20 wall batches + 6 distinct roof geometries!)
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    const wallGeo = new THREE.BoxGeometry(1, 1, 1);

    const hippedRoofGeo = createHippedRoofGeometry(0.28);
    const gabledRoofGeo = createGabledRoofGeometry();
    const mansardRoofGeo = createMansardRoofGeometry(0.35, 0.33);
    const crossGabledRoofGeo = createCrossGabledRoofGeometry();
    const barrelVaultRoofGeo = createBarrelVaultRoofGeometry(10);

    for (const [styleKey, items] of Object.entries(wallBatches)) {
      if (items.length === 0) continue;
      const inst = new THREE.InstancedMesh(wallGeo, this.wallMats[styleKey], items.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        const yBase = b.yBase || 0;
        dummy.position.set(b.x, yBase + b.h * 0.5, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        inst.setColorAt(i, tmpCol.setHex(b.wallCol));
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      this.cityGroup.add(inst);
    }

    const buildShapedRoofBatch = (items, geo, material, overhang = 1.05, alignLongAxis = true) => {
      if (items.length === 0) return;
      const inst = new THREE.InstancedMesh(geo, material, items.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        const longAlongX = !alignLongAxis || b.w >= b.d;
        const rW = longAlongX ? b.w : b.d;
        const rD = longAlongX ? b.d : b.w;
        const rRot = longAlongX ? b.rotY : b.rotY + Math.PI * 0.5;
        dummy.position.set(b.x, b.h - 0.08, b.z);
        dummy.rotation.set(0, rRot, 0);
        dummy.scale.set(rW * overhang, b.roofH, rD * overhang);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        inst.setColorAt(i, tmpCol.setHex(b.roofCol));
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      this.cityGroup.add(inst);
    };

    // Emit all 6 distinct roof types!
    buildShapedRoofBatch(hippedTerracottaRoofs, hippedRoofGeo, this.roofMat, 1.05, true);         // Roof 1
    buildShapedRoofBatch(gabledTerracottaRoofs, gabledRoofGeo, this.roofMat, 1.05, true);         // Roof 2
    buildShapedRoofBatch(mansardSlateRoofs, mansardRoofGeo, this.slateRoofMat, 1.03, true);       // Roof 3
    buildShapedRoofBatch(crossGabledRoofs, crossGabledRoofGeo, this.roofMat, 1.05, false);        // Roof 5
    buildShapedRoofBatch(barrelVaultRoofs, barrelVaultRoofGeo, this.copperVaultMat, 1.02, true);  // Roof 6

    // Roof 4: Flat Azotea rooftop terrace slabs
    if (azoteaRoofs.length > 0) {
      const azInst = new THREE.InstancedMesh(wallGeo, this.azoteaMat, azoteaRoofs.length);
      azInst.castShadow = true;
      azInst.receiveShadow = true;
      for (let i = 0; i < azoteaRoofs.length; i++) {
        const a = azoteaRoofs[i];
        dummy.position.set(a.x, a.y, a.z);
        dummy.rotation.set(0, a.rotY, 0);
        dummy.scale.set(a.w, a.h, a.d);
        dummy.updateMatrix();
        azInst.setMatrixAt(i, dummy.matrix);
      }
      azInst.instanceMatrix.needsUpdate = true;
      this.cityGroup.add(azInst);
    }

    // Iconic Madrid Corner Turret Cupolas
    if (cornerCupolas.length > 0) {
      const drumGeo = new THREE.CylinderGeometry(1, 1.05, 1, 8);
      const domeGeo = new THREE.SphereGeometry(1, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const drumInst = new THREE.InstancedMesh(drumGeo, this.cupolaDrumMat, cornerCupolas.length);
      const domeInst = new THREE.InstancedMesh(domeGeo, this.slateRoofMat, cornerCupolas.length);
      drumInst.castShadow = true;
      domeInst.castShadow = true;

      for (let i = 0; i < cornerCupolas.length; i++) {
        const c = cornerCupolas[i];
        dummy.position.set(c.x, c.yBase + c.drumH * 0.5, c.z);
        dummy.rotation.set(0, Math.PI / 8, 0);
        dummy.scale.set(c.r, c.drumH, c.r);
        dummy.updateMatrix();
        drumInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(c.x, c.yBase + c.drumH - 0.1, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(c.r * 1.06, c.domeH, c.r * 1.06);
        dummy.updateMatrix();
        domeInst.setMatrixAt(i, dummy.matrix);
        domeInst.setColorAt(i, tmpCol.setHex(c.slateCol));
      }
      drumInst.instanceMatrix.needsUpdate = true;
      domeInst.instanceMatrix.needsUpdate = true;
      if (domeInst.instanceColor) domeInst.instanceColor.needsUpdate = true;
      this.cityGroup.add(drumInst);
      this.cityGroup.add(domeInst);
    }

    // Rooftop chimneys
    if (roofDetails.length > 0) {
      const detInst = new THREE.InstancedMesh(wallGeo, this.detailMat, roofDetails.length);
      for (let i = 0; i < roofDetails.length; i++) {
        const d = roofDetails[i];
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, d.rotY, 0);
        dummy.scale.set(d.w, d.h, d.d);
        dummy.updateMatrix();
        detInst.setMatrixAt(i, dummy.matrix);
        detInst.setColorAt(i, tmpCol.setHex(d.col));
      }
      detInst.instanceMatrix.needsUpdate = true;
      if (detInst.instanceColor) detInst.instanceColor.needsUpdate = true;
      this.cityGroup.add(detInst);
    }

    // Courtyard patio & plazuela floors
    if (patioPads.length > 0) {
      const patioGeo = new THREE.PlaneGeometry(1, 1);
      patioGeo.rotateX(-Math.PI / 2);
      const patioInst = new THREE.InstancedMesh(patioGeo, this.patioMat, patioPads.length);
      patioInst.receiveShadow = true;
      for (let i = 0; i < patioPads.length; i++) {
        const p = patioPads[i];
        dummy.position.set(p.x, 0.14, p.z);
        dummy.rotation.set(0, p.rotY, 0);
        dummy.scale.set(p.w, 1, p.d);
        dummy.updateMatrix();
        patioInst.setMatrixAt(i, dummy.matrix);
      }
      patioInst.instanceMatrix.needsUpdate = true;
      this.cityGroup.add(patioInst);
    }

    // Modern Glass Towers
    if (glassSpecs.length > 0) {
      const towersInst = new THREE.InstancedMesh(wallGeo, this.glassMat, glassSpecs.length);
      towersInst.castShadow = true;
      towersInst.receiveShadow = true;
      for (let i = 0; i < glassSpecs.length; i++) {
        const b = glassSpecs[i];
        dummy.position.set(b.x, b.h * 0.5, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        towersInst.setMatrixAt(i, dummy.matrix);
      }
      towersInst.instanceMatrix.needsUpdate = true;
      this.cityGroup.add(towersInst);
    }

    // 5. Lush Illustrated Tree-Lined Boulevards, Parks & Courtyards
    const treePositions = [...courtyardTrees];

    const pointInsideCollider = (tx, tz, pad = 2.0) => {
      for (let i = 0; i < this.colliders.length; i++) {
        const b = this.colliders[i];
        const maxR = b.hx + b.hz + pad;
        const rx = tx - b.x;
        const rz = tz - b.z;
        if (Math.abs(rx) > maxR || Math.abs(rz) > maxR) continue;
        const lx = rx * b.cos - rz * b.sin;
        const lz = rx * b.sin + rz * b.cos;
        if (Math.abs(lx) < b.hx + pad && Math.abs(lz) < b.hz + pad) return true;
      }
      return false;
    };

    const pointOnRoad = (tx, tz, clearance = 8.4) => {
      const cSq = clearance * clearance;
      for (let i = 0; i < roadSegments.length; i++) {
        const seg = roadSegments[i];
        if (sqDistPointToSegment(tx, tz, seg.ax, seg.az, seg.bx, seg.bz) < cSq) return true;
      }
      return false;
    };

    const estanqueP = city.id === 'madrid' ? proj.toXZ(40.4173, -3.6842) : null;
    const lagoP = city.id === 'madrid' ? proj.toXZ(40.4178, -3.7365) : null;
    const pointInWater = (tx, tz) => {
      for (let i = 0; i < riverSegments.length; i++) {
        const seg = riverSegments[i];
        if (sqDistPointToSegment(tx, tz, seg.ax, seg.az, seg.bx, seg.bz) < 19.5 * 19.5) return true;
      }
      if (estanqueP && Math.abs(tx - estanqueP.x) < 62 && Math.abs(tz - estanqueP.z) < 46) return true;
      if (lagoP && Math.hypot((tx - lagoP.x) / 1.35, (tz - lagoP.z) / 0.85) < 52) return true;
      return false;
    };

    for (const seg of roadSegments) {
      const isGrand = /Prado|Castellana|Serrano|Alfonso|Alcalá|Recoletos|Diagonal|Rambla|Gràcia|Salón/i.test(seg.name);
      const spacing = isGrand ? 15 : 21;
      const latOff = isGrand ? 9.8 : 9.4;
      const rx = -seg.uz, rz = seg.ux;
      const n = Math.floor(seg.len / spacing);
      for (let i = 0; i <= n; i++) {
        const d = 8 + i * spacing;
        if (d > seg.len - 6) continue;
        const bx = seg.ax + seg.ux * d, bz = seg.az + seg.uz * d;
        for (const side of [-1, 1]) {
          if (!isGrand && rand() < 0.16) continue;
          const tx = bx + rx * latOff * side, tz = bz + rz * latOff * side;
          if (pointOnRoad(tx, tz, 8.2) || pointInWater(tx, tz) || pointInsideCollider(tx, tz, 1.5)) continue;
          treePositions.push({
            x: tx, z: tz,
            s: (isGrand ? 1.38 : 1.12) + rand() * 0.55,
            col: pickFrom(LEAF_PALETTE),
          });
        }
      }
    }

    for (const lm of pois.landmarks || []) {
      const p = proj.toXZ(lm.lat, lm.lng);
      const isRetiro = lm.id === 'mad-retiro';
      const isCdc = lm.id === 'mad-casa-de-campo';
      const isRio = lm.id === 'mad-madrid-rio';
      const isPark = lm.category === 'park';
      const nTrees = isCdc ? 240 : isRetiro ? 330 : isRio ? 48 : isPark ? 90 : 16;
      const minR = isRetiro ? 28 : isCdc ? 30 : isRio ? 24 : isPark ? 24 : 26;
      const maxR = isCdc ? 245 : isRetiro ? 245 : isRio ? 70 : isPark ? 88 : 44;

      for (let i = 0; i < nTrees; i++) {
        const a = rand() * Math.PI * 2;
        const r = minR + Math.pow(rand(), 0.68) * (maxR - minR);
        const tx = p.x + Math.cos(a) * r, tz = p.z + Math.sin(a) * r;
        if (pointOnRoad(tx, tz, 8.8) || pointInWater(tx, tz) || pointInsideCollider(tx, tz, 2.0)) continue;
        treePositions.push({
          x: tx, z: tz,
          s: (isPark ? 1.38 : 1.05) + rand() * 0.88,
          col: pickFrom(LEAF_PALETTE),
        });
      }
    }

    if (riverSegments.length > 0) {
      for (const seg of riverSegments) {
        const dx = seg.bx - seg.ax, dz = seg.bz - seg.az;
        const len = Math.hypot(dx, dz);
        const ux = dx / len, uz = dz / len, rx = -uz, rz = ux;
        for (let d = 8; d < len; d += 15) {
          for (const side of [-1, 1]) {
            const off = 22 + rand() * 16;
            const tx = seg.ax + ux * d + rx * off * side;
            const tz = seg.az + uz * d + rz * off * side;
            if (pointOnRoad(tx, tz, 8.8) || pointInWater(tx, tz) || pointInsideCollider(tx, tz, 1.8)) continue;
            treePositions.push({
              x: tx, z: tz, s: 1.2 + rand() * 0.75, col: pickFrom(LEAF_PALETTE),
            });
          }
        }
      }
    }

    if (treePositions.length > 0) {
      const trunkGeo = new THREE.CylinderGeometry(0.45, 0.72, 4.2, 6);
      const crownGeo = createPuffyCrownGeometry();
      const trunksInst = new THREE.InstancedMesh(trunkGeo, this.trunkMat, treePositions.length);
      const crownsInst = new THREE.InstancedMesh(crownGeo, this.leafMat, treePositions.length);
      crownsInst.castShadow = true;
      crownsInst.receiveShadow = true;

      for (let i = 0; i < treePositions.length; i++) {
        const t = treePositions[i];
        const rot = rand() * Math.PI * 2;
        dummy.position.set(t.x, 2.1 * t.s, t.z);
        dummy.rotation.set(0, rot, 0);
        dummy.scale.set(t.s, t.s, t.s);
        dummy.updateMatrix();
        trunksInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, 5.4 * t.s, t.z);
        dummy.rotation.set(0, rot, 0);
        dummy.scale.set(t.s, t.s * (0.94 + rand() * 0.2), t.s);
        dummy.updateMatrix();
        crownsInst.setMatrixAt(i, dummy.matrix);
        crownsInst.setColorAt(i, tmpCol.setHex(t.col));
      }
      trunksInst.instanceMatrix.needsUpdate = true;
      crownsInst.instanceMatrix.needsUpdate = true;
      if (crownsInst.instanceColor) crownsInst.instanceColor.needsUpdate = true;

      this.cityGroup.add(trunksInst);
      this.cityGroup.add(crownsInst);
    }

    return { colliders: this.colliders, roadPolylines };
  }

  markLandmarkDiscovered(landmarkId) {
    const rec = this.landmarkVisuals.get(landmarkId);
    if (!rec || rec.isDisc) return;
    rec.isDisc = true;
    rec.ringMat.color.setHex(0x10b981);
    rec.beamMat.color.setHex(0x10b981);
  }

  animateLandmarks(timeSec) {
    let i = 0;
    for (const rec of this.landmarkVisuals.values()) {
      rec.ringMesh.position.y = 41 + Math.sin(timeSec * 2.4 + i) * 2.2;
      rec.ringMesh.rotation.z = timeSec * 0.7;
      i += 0.7;
    }
  }
}
