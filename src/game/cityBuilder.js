import * as THREE from 'three';
import {
  createGlassTowerTextures,
  createSpanishFacadeTextures,
  createTerracottaRoofTexture,
} from './textures.js';
import { createLandmarkMonument } from './monuments.js';
import { seededRandom } from '../utils/geo.js';

// Warm, sunlit Spanish urban palette (cream, ochre, sandstone, blush terracotta, soft coral)
const SPANISH_WALL_PALETTE = [
  0xf5ebd8,
  0xf2dec2,
  0xebcfad,
  0xe8c39e,
  0xf0d6c6,
  0xead9c5,
  0xf7f1e3,
  0xdfcfb8,
];

const ROOF_PALETTE = [
  0xc85a38,
  0xb94d2f,
  0xd26a44,
  0xae462b,
  0xc0623f,
];

const LEAF_PALETTE = [
  0x2e8b57,
  0x3b9b5e,
  0x27794a,
  0x4ca662,
  0x559e4c,
];

function getMonumentColliderBounds(lm) {
  switch (lm.id) {
    case 'mad-prado':
    case 'pal-museo':
      return { hx: 23, hz: 12, h: 20 };
    case 'mad-palacio-real':
      return { hx: 22, hz: 21, h: 25 };
    case 'mad-puerta-alcala':
      return { hx: 15.5, hz: 4, h: 26 };
    case 'mad-puerta-sol':
      return { hx: 17, hz: 9.5, h: 33 };
    case 'mad-plaza-mayor':
      return { hx: 20, hz: 20, h: 26 };
    case 'mad-cuatro-torres':
      return { hx: 30, hz: 7, h: 92 };
    case 'mad-atocha':
      return { hx: 18, hz: 12, h: 21 };
    case 'mad-sanchinarro':
      return { hx: 12.5, hz: 6, h: 33 };
    case 'pal-cristo':
      return { hx: 13, hz: 13, h: 50 };
    case 'pal-catedral':
    case 'bcn-catedral':
      return { hx: 14, hz: 16, h: 38 };
    case 'bcn-sagrada':
      return { hx: 15, hz: 16, h: 66 };
    case 'bcn-casa-batllo':
      return { hx: 11, hz: 8, h: 32 };
    case 'bcn-camp-nou':
      return { hx: 28, hz: 28, h: 16 };
    default:
      break;
  }
  if (lm.category === 'park') return null; // Open walkable/flyable parks
  if (lm.category === 'cathedral') return { hx: 14, hz: 16, h: 38 };
  if (lm.category === 'museum') return { hx: 23, hz: 12, h: 20 };
  if (lm.category === 'monument') return { hx: 14, hz: 14, h: 25 };
  if (lm.category === 'square') return { hx: 14.5, hz: 5.5, h: 25, dz: -10 };
  return { hx: 10, hz: 10, h: 33 };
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

    this.facadeTex = createSpanishFacadeTextures();
    this.roofTex = createTerracottaRoofTexture();
    this.glassTex = createGlassTowerTextures();

    this.wallMat = new THREE.MeshStandardMaterial({
      map: this.facadeTex.map,
      emissiveMap: this.facadeTex.emissiveMap,
      emissive: new THREE.Color(0xffd27a),
      emissiveIntensity: 0.08,
      roughness: 0.82,
      metalness: 0.04,
    });

    this.roofMat = new THREE.MeshStandardMaterial({
      map: this.roofTex,
      roughness: 0.85,
      metalness: 0.05,
    });

    this.glassMat = new THREE.MeshStandardMaterial({
      map: this.glassTex.map,
      emissiveMap: this.glassTex.emissiveMap,
      emissive: new THREE.Color(0x9be2ff),
      emissiveIntensity: 0.12,
      roughness: 0.25,
      metalness: 0.55,
    });

    this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.92 });
    this.leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });

    this.colliders = []; // { x, z, hx, hz, h } for smooth arcade glide-over!
    this.landmarkVisuals = new Map();
  }

  setNightMode(intensity) {
    // 0 = bright day, 0.55 = warm sunset, 1.0 = glowing Spanish evening windows!
    this.wallMat.emissiveIntensity = 0.05 + intensity * 0.95;
    this.glassMat.emissiveIntensity = 0.1 + intensity * 0.85;
  }

  clear() {
    const sharedMats = new Set([this.wallMat, this.roofMat, this.glassMat, this.trunkMat, this.leafMat]);
    while (this.cityGroup.children.length > 0) {
      const ch = this.cityGroup.children.pop();
      this.cityGroup.remove(ch);
      disposeSubtree(ch, sharedMats);
    }
    this.colliders = [];
    this.landmarkVisuals.clear();
  }

  buildCity(city, pois, proj, discoveredIds = []) {
    this.clear();
    const rand = seededRandom(`stylized-city:${city.id}`);
    const discSet = new Set(discoveredIds);

    // Project real road polylines into local XZ so buildings stay off roads & traffic follows real avenues!
    const roadPolylines = [];
    const roadSegments = [];
    for (const r of pois.roads || []) {
      if (!Array.isArray(r.pts) || r.pts.length < 2) continue;
      const pts = r.pts.map(([lat, lng]) => proj.toXZ(lat, lng));
      roadPolylines.push({ name: r.name || 'Calle', type: r.type || 'road', pts });
      for (let i = 0; i < pts.length - 1; i++) {
        roadSegments.push({
          ax: pts[i].x,
          az: pts[i].z,
          bx: pts[i + 1].x,
          bz: pts[i + 1].z,
        });
      }
    }

    // Exclusion zones around landmarks, pickups, charging pads, parks, AND real road corridors!
    const clearZones = [];
    for (const lm of pois.landmarks || []) {
      const p = proj.toXZ(lm.lat, lm.lng);
      clearZones.push({ x: p.x, z: p.z, r: lm.category === 'park' ? 95 : 52 });
    }
    for (const pk of pois.pickups || []) {
      const p = proj.toXZ(pk.lat, pk.lng);
      clearZones.push({ x: p.x, z: p.z, r: 28 });
    }
    for (const pad of pois.chargers || []) {
      const p = proj.toXZ(pad.lat, pad.lng);
      clearZones.push({ x: p.x, z: p.z, r: 30 });
    }

    const isClear = (x, z, pad = 0) => {
      for (const cz of clearZones) {
        const dx = x - cz.x;
        const dz = z - cz.z;
        const rr = cz.r + pad;
        if (dx * dx + dz * dz < rr * rr) return false;
      }
      // Keep every road corridor + sidewalks cleanly free of buildings!
      const roadClear = 17 + pad;
      const roadClearSq = roadClear * roadClear;
      for (let i = 0; i < roadSegments.length; i++) {
        const seg = roadSegments[i];
        if (sqDistPointToSegment(x, z, seg.ax, seg.az, seg.bx, seg.bz) < roadClearSq) {
          return false;
        }
      }
      return true;
    };

    // 1. Place Handcrafted Recognizable 3D Monuments + Floating Landmark Rings
    for (const lm of pois.landmarks || []) {
      const p = proj.toXZ(lm.lat, lm.lng);
      const monument = createLandmarkMonument(lm);
      monument.position.set(p.x, 0, p.z);
      this.cityGroup.add(monument);

      // Floating glowing landmark discovery ring & subtle beacon
      const isDisc = discSet.has(lm.id);
      const ringCol = isDisc ? 0x10b981 : 0xfbbf24;
      const ringMat = new THREE.MeshBasicMaterial({
        color: ringCol,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(22, 1.35, 10, 32), ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.set(p.x, 38, p.z);
      this.cityGroup.add(ringMesh);

      const beamMat = new THREE.MeshBasicMaterial({
        color: ringCol,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      });
      const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 4.5, 58, 12, 1, true), beamMat);
      beamMesh.position.set(p.x, 29, p.z);
      this.cityGroup.add(beamMesh);

      // Solid collision box matching the real 3D monument footprint & height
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

    // 2. Place Glowing Cyan Charging Pads
    for (const pad of pois.chargers || []) {
      const p = proj.toXZ(pad.lat, pad.lng);
      const padGroup = new THREE.Group();
      padGroup.position.set(p.x, 0.2, p.z);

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
        new THREE.CylinderGeometry(8.5, 11.5, 22, 18, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.y = 11.5;
      padGroup.add(beam);

      this.cityGroup.add(padGroup);
    }

    // 3. Place Quiet Zones ("Siesta Hour") soft violet rings on map
    for (const qz of pois.quietZones || []) {
      const p = proj.toXZ(qz.lat, qz.lng);
      const r = qz.radiusM || 180;
      const qMesh = new THREE.Mesh(
        new THREE.RingGeometry(r - 4, r, 48),
        new THREE.MeshBasicMaterial({
          color: 0xa78bfa,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      qMesh.rotation.x = -Math.PI / 2;
      qMesh.position.set(p.x, 0.35, p.z);
      this.cityGroup.add(qMesh);
    }

    // 4. Instanced Stylized Spanish City Buildings (420 warm terracotta-roofed blocks + modern towers)
    const classicSpecs = [];
    const glassSpecs = [];
    const maxSpread = Math.min(2600, (city.radiusKm || 3) * 580);

    // Cluster charming Spanish blocks around city center AND around every landmark neighborhood!
    const anchors = [
      { x: 0, z: 0, count: 190, spread: maxSpread * 0.65 },
      ...(pois.landmarks || []).slice(0, 10).map((lm) => {
        const p = proj.toXZ(lm.lat, lm.lng);
        return { x: p.x, z: p.z, count: 24, spread: 280 };
      }),
    ];

    for (const anc of anchors) {
      for (let i = 0; i < anc.count; i++) {
        const angle = rand() * Math.PI * 2;
        const dist = 54 + Math.pow(rand(), 0.78) * anc.spread;
        const x = anc.x + Math.cos(angle) * dist;
        const z = anc.z + Math.sin(angle) * dist;
        if (!isClear(x, z, 14)) continue;

        // Avoid overlapping existing buildings
        let overlap = false;
        for (let k = Math.max(0, this.colliders.length - 60); k < this.colliders.length; k++) {
          const c = this.colliders[k];
          if (Math.abs(x - c.x) < c.hx + 14 && Math.abs(z - c.z) < c.hz + 14) {
            overlap = true;
            break;
          }
        }
        if (overlap) continue;

        const w = 15 + rand() * 18;
        const d = 14 + rand() * 17;
        const isModern =
          (city.id === 'madrid' && z < -3200) ||
          (city.id === 'barcelona' && x > 1400) ||
          rand() < 0.08;

        const h = isModern ? 24 + rand() * 28 : 10 + rand() * 16;
        const rotY = Math.floor(rand() * 4) * (Math.PI / 2) + (rand() - 0.5) * 0.14;
        const roofH = isModern ? 0 : Math.min(5.8, Math.max(2.6, Math.min(w, d) * 0.24));

        if (isModern) {
          glassSpecs.push({ x, z, w, d, h, rotY });
        } else {
          classicSpecs.push({
            x,
            z,
            w,
            d,
            h,
            roofH,
            rotY,
            wallCol: SPANISH_WALL_PALETTE[Math.floor(rand() * SPANISH_WALL_PALETTE.length)],
            roofCol: ROOF_PALETTE[Math.floor(rand() * ROOF_PALETTE.length)],
          });
        }
        this.colliders.push({
          x,
          z,
          hx: w * 0.5,
          hz: d * 0.5,
          h: h + roofH,
          cos: Math.cos(rotY),
          sin: Math.sin(rotY),
        });
      }
    }

    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();

    if (classicSpecs.length > 0) {
      const wallGeo = new THREE.BoxGeometry(1, 1, 1);
      const wallsInst = new THREE.InstancedMesh(wallGeo, this.wallMat, classicSpecs.length);
      wallsInst.castShadow = true;
      wallsInst.receiveShadow = true;

      // Charming 4-sided pitched Spanish terracotta roof (ConeGeometry with 4 radial segments rotated 45°)
      const roofGeo = new THREE.ConeGeometry(0.76, 1, 4);
      roofGeo.rotateY(Math.PI / 4);
      const roofsInst = new THREE.InstancedMesh(roofGeo, this.roofMat, classicSpecs.length);
      roofsInst.castShadow = true;

      classicSpecs.forEach((b, idx) => {
        dummy.position.set(b.x, b.h / 2, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        wallsInst.setMatrixAt(idx, dummy.matrix);
        wallsInst.setColorAt(idx, tmpCol.setHex(b.wallCol));

        const roofH = b.roofH;
        dummy.position.set(b.x, b.h + roofH / 2 - 0.1, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.w * 1.06, roofH, b.d * 1.06);
        dummy.updateMatrix();
        roofsInst.setMatrixAt(idx, dummy.matrix);
        roofsInst.setColorAt(idx, tmpCol.setHex(b.roofCol));
      });
      wallsInst.instanceMatrix.needsUpdate = true;
      if (wallsInst.instanceColor) wallsInst.instanceColor.needsUpdate = true;
      roofsInst.instanceMatrix.needsUpdate = true;
      if (roofsInst.instanceColor) roofsInst.instanceColor.needsUpdate = true;

      this.cityGroup.add(wallsInst);
      this.cityGroup.add(roofsInst);
    }

    if (glassSpecs.length > 0) {
      const towerGeo = new THREE.BoxGeometry(1, 1, 1);
      const towersInst = new THREE.InstancedMesh(towerGeo, this.glassMat, glassSpecs.length);
      towersInst.castShadow = true;
      towersInst.receiveShadow = true;

      glassSpecs.forEach((b, idx) => {
        dummy.position.set(b.x, b.h / 2, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        towersInst.setMatrixAt(idx, dummy.matrix);
      });
      towersInst.instanceMatrix.needsUpdate = true;
      this.cityGroup.add(towersInst);
    }

    // 5. Instanced Stylized 3D Trees clustered around parks & avenues (2 draw calls total!)
    const treePositions = [];
    for (const lm of pois.landmarks || []) {
      const p = proj.toXZ(lm.lat, lm.lng);
      const nTrees = lm.category === 'park' ? 38 : 10;
      const minR = lm.category === 'park' ? 28 : 26;
      const maxR = lm.category === 'park' ? 110 : 52;
      for (let i = 0; i < nTrees; i++) {
        const a = rand() * Math.PI * 2;
        const r = minR + rand() * (maxR - minR);
        treePositions.push({
          x: p.x + Math.cos(a) * r,
          z: p.z + Math.sin(a) * r,
          s: 0.75 + rand() * 0.75,
          col: LEAF_PALETTE[Math.floor(rand() * LEAF_PALETTE.length)],
        });
      }
    }
    // Additional avenue trees across the city (strictly off driving road centerlines!)
    for (let i = 0; i < 120; i++) {
      const a = rand() * Math.PI * 2;
      const r = 40 + rand() * maxSpread * 0.65;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      let onRoad = false;
      for (let s = 0; s < roadSegments.length; s++) {
        const seg = roadSegments[s];
        if (sqDistPointToSegment(x, z, seg.ax, seg.az, seg.bx, seg.bz) < 12 * 12) {
          onRoad = true;
          break;
        }
      }
      if (!onRoad) {
        treePositions.push({
          x,
          z,
          s: 0.7 + rand() * 0.65,
          col: LEAF_PALETTE[Math.floor(rand() * LEAF_PALETTE.length)],
        });
      }
    }

    if (treePositions.length > 0) {
      const trunkGeo = new THREE.CylinderGeometry(0.55, 0.8, 4.5, 6);
      const crownGeo = new THREE.IcosahedronGeometry(3.4, 1);
      const trunksInst = new THREE.InstancedMesh(trunkGeo, this.trunkMat, treePositions.length);
      const crownsInst = new THREE.InstancedMesh(crownGeo, this.leafMat, treePositions.length);
      crownsInst.castShadow = true;

      treePositions.forEach((t, idx) => {
        dummy.position.set(t.x, 2.25 * t.s, t.z);
        dummy.rotation.set(0, rand() * Math.PI, 0);
        dummy.scale.set(t.s, t.s, t.s);
        dummy.updateMatrix();
        trunksInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(t.x, 5.8 * t.s, t.z);
        dummy.scale.set(t.s * 1.05, t.s * 1.15, t.s * 1.05);
        dummy.updateMatrix();
        crownsInst.setMatrixAt(idx, dummy.matrix);
        crownsInst.setColorAt(idx, tmpCol.setHex(t.col));
      });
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
      rec.ringMesh.position.y = 36 + Math.sin(timeSec * 2.4 + i) * 2.4;
      rec.ringMesh.rotation.z = timeSec * 0.7;
      i += 0.7;
    }
  }
}
