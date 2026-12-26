import * as THREE from 'three';

const CAR_COLORS = [0x3b82f6, 0xef4444, 0x334155, 0xf8fafc, 0x10b981, 0xf59e0b];
const SHIRT_COLORS = [0xef4444, 0x38bdf8, 0xfbbf24, 0x10b981, 0xa855f7, 0xf97316];

// Exact OBB building & monument intersection test — guarantees ZERO traffic crosses buildings!
export function hitsAnyBuilding(x, z, radius, colliders) {
  if (!colliders || colliders.length === 0) return false;
  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i];
    const maxR = b.hx + b.hz + radius + 1.5;
    const relX = x - b.x;
    const relZ = z - b.z;
    if (Math.abs(relX) > maxR || Math.abs(relZ) > maxR) continue;

    const cos = b.cos ?? 1;
    const sin = b.sin ?? 0;
    const lx = relX * cos - relZ * sin;
    const lz = relX * sin + relZ * cos;
    if (Math.abs(lx) < b.hx + radius && Math.abs(lz) < b.hz + radius) {
      return true;
    }
  }
  return false;
}

function buildToyCar({ color = 0x3b82f6, isMadridTaxi = false, isBcnTaxi = false }) {
  const g = new THREE.Group();
  const baseCol = isMadridTaxi ? 0xf8fafc : isBcnTaxi ? 0x111827 : color;
  const bodyMat = new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.4, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.7 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

  // Forward = -Z
  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.85, 4.4), bodyMat);
  lower.position.y = 0.75;
  lower.castShadow = true;
  g.add(lower);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.72, 2.2), glassMat);
  cabin.position.set(0, 1.48, 0.15);
  cabin.castShadow = true;
  g.add(cabin);

  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 8);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [[-0.98, -1.3], [0.98, -1.3], [-0.98, 1.3], [0.98, 1.3]]) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, 0.38, wz);
    g.add(w);
  }

  const headMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  for (const sx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.1), headMat);
    hl.position.set(sx, 0.78, -2.21);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.1), tailMat);
    tl.position.set(sx, 0.78, 2.21);
    g.add(tl);
  }

  if (isMadridTaxi) {
    const redMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    const greenSign = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    for (const side of [-1.02, 1.02]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 1.35), redMat);
      stripe.position.set(side, 0.76, -0.1);
      stripe.rotation.x = 0.52;
      g.add(stripe);
    }
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.42), greenSign);
    sign.position.set(0, 1.94, 0);
    g.add(sign);
  } else if (isBcnTaxi) {
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const doors = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.78, 1.9), yellowMat);
    doors.position.set(0, 0.75, 0.05);
    g.add(doors);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.4), yellowMat);
    sign.position.set(0, 1.94, 0);
    g.add(sign);
  }

  g.scale.setScalar(1.25);
  return g;
}

function buildScooter(col) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.55, 1.85),
    new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })
  );
  body.position.y = 0.58;
  body.castShadow = true;
  const rider = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.95, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 })
  );
  rider.position.set(0, 1.3, 0.1);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  head.position.set(0, 1.95, 0.05);
  g.add(body, rider, head);
  g.scale.setScalar(1.25);
  return g;
}

function buildPedestrian(shirtHex) {
  const g = new THREE.Group();
  const legs = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.75, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
  );
  legs.position.y = 0.38;
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.72, 0.36),
    new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.75 })
  );
  torso.position.y = 1.1;
  torso.castShadow = true;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xf1c7a6, roughness: 0.7 })
  );
  head.position.y = 1.66;
  g.add(legs, torso, head);
  g.scale.setScalar(1.3);
  return g;
}

function buildBird() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.8), whiteMat);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.36), whiteMat);
  wingL.position.set(-0.62, 0.04, 0);
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.36), whiteMat);
  wingR.position.set(0.62, 0.04, 0);
  g.add(body, wingL, wingR);
  g.scale.setScalar(1.6);
  return { group: g, wingL, wingR };
}

// Precompute segment vectors, lengths, right-hand normals, and connected junctions
function compileRoadNetwork(roadPolylines) {
  const roads = [];
  for (const raw of roadPolylines || []) {
    if (!raw.pts || raw.pts.length < 2) continue;
    const segs = [];
    for (let i = 0; i < raw.pts.length - 1; i++) {
      const a = raw.pts[i];
      const b = raw.pts[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      if (len < 3) continue;
      const ux = dx / len;
      const uz = dz / len;
      // Right-hand side perpendicular for direction A -> B (in XZ where +X=East, -Z=North):
      // Rotating (ux, uz) 90° clockwise looking down from +Y gives (-uz, ux)!
      segs.push({
        ax: a.x,
        az: a.z,
        bx: b.x,
        bz: b.z,
        len,
        ux,
        uz,
        rx: -uz,
        rz: ux,
        midX: (a.x + b.x) * 0.5,
        midZ: (a.z + b.z) * 0.5,
      });
    }
    if (segs.length > 0) {
      roads.push({
        name: raw.name || 'Calle',
        type: raw.type || 'road',
        segs,
      });
    }
  }
  return roads;
}

export class LivingCityTraffic {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.cars = [];
    this.scooters = [];
    this.pedestrians = [];
    this.birds = [];
    this.driveRoads = [];
    this.walkRoads = [];
    this.colliders = [];
    this.ready = false;
    this._time = 0;
  }

  clear() {
    while (this.root.children.length > 0) {
      const ch = this.root.children.pop();
      this.root.remove(ch);
      ch.traverse?.((node) => {
        node.geometry?.dispose?.();
        if (node.material) {
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
    }
    this.cars = [];
    this.scooters = [];
    this.pedestrians = [];
    this.birds = [];
    this.driveRoads = [];
    this.walkRoads = [];
    this.colliders = [];
    this.ready = false;
  }

  initForCity(city, centerX, centerZ, { roadPolylines = [], colliders = [] } = {}) {
    this.clear();
    this.colliders = colliders || [];

    const allRoads = compileRoadNetwork(roadPolylines);
    this.driveRoads = allRoads.filter((r) => r.type !== 'pedestrian');
    if (this.driveRoads.length === 0) this.driveRoads = allRoads;
    this.walkRoads = allRoads; // Pedestrians walk on pedestrian streets & sidewalks of all roads!

    const isMadrid = city.id === 'madrid';
    const isBcn = city.id === 'barcelona';

    // 1. Road-Following Cars & Iconic Madrid / Barcelona Taxis
    if (this.driveRoads.length > 0) {
      for (let i = 0; i < 16; i++) {
        const isMadridTaxi = isMadrid && i < 7;
        const isBcnTaxi = isBcn && i < 7;
        const mesh = buildToyCar({
          color: CAR_COLORS[i % CAR_COLORS.length],
          isMadridTaxi,
          isBcnTaxi,
        });
        this.root.add(mesh);
        const agent = {
          mesh,
          kind: 'car',
          radius: 2.8,
          laneOffset: 2.8, // Spanish right-hand traffic lane!
          speed: 10 + (i % 4) * 2.5,
          roadIdx: 0,
          segIdx: 0,
          distOnSeg: 0,
          dir: i % 2 === 0 ? 1 : -1,
          x: centerX,
          z: centerZ,
          yaw: 0,
        };
        this._placeOnClearRoad(agent, this.driveRoads, centerX, centerZ, i);
        this.cars.push(agent);
      }

      // 2. Road-Following Scooters & Bikes (right-hand bike lane)
      for (let i = 0; i < 8; i++) {
        const mesh = buildScooter(i % 2 === 0 ? 0x14b8a6 : 0xf97316);
        this.root.add(mesh);
        const agent = {
          mesh,
          kind: 'scooter',
          radius: 1.7,
          laneOffset: 4.5,
          speed: 7 + (i % 3) * 1.6,
          roadIdx: 0,
          segIdx: 0,
          distOnSeg: 0,
          dir: i % 2 === 0 ? 1 : -1,
          x: centerX,
          z: centerZ,
          yaw: 0,
        };
        this._placeOnClearRoad(agent, this.driveRoads, centerX, centerZ, i + 3);
        this.scooters.push(agent);
      }
    }

    // 3. Sidewalk & Pedestrian-Street Pedestrians (strictly off buildings!)
    if (this.walkRoads.length > 0) {
      for (let i = 0; i < 14; i++) {
        const mesh = buildPedestrian(SHIRT_COLORS[i % SHIRT_COLORS.length]);
        this.root.add(mesh);
        const agent = {
          mesh,
          kind: 'pedestrian',
          radius: 1.1,
          laneOffset: 6.4, // Sidewalk edge parallel to real roads!
          speed: 1.8 + (i % 3) * 0.4,
          roadIdx: 0,
          segIdx: 0,
          distOnSeg: 0,
          dir: i % 2 === 0 ? 1 : -1,
          phase: i * 1.15,
          x: centerX,
          z: centerZ,
          yaw: 0,
        };
        this._placeOnClearRoad(agent, this.walkRoads, centerX, centerZ, i);
        this.pedestrians.push(agent);
      }
    }

    // 4. Flapping Bird Flocks circling in the open sky above parks & plazas
    for (let f = 0; f < 2; f++) {
      const cx = centerX + (f === 0 ? 110 : -130);
      const cz = centerZ + (f === 0 ? -95 : 105);
      for (let b = 0; b < 4; b++) {
        const bird = buildBird();
        this.root.add(bird.group);
        this.birds.push({
          ...bird,
          cx,
          cz,
          r: 45 + f * 24 + b * 6,
          angle: (b / 4) * Math.PI * 2 + f,
          angSpeed: f === 0 ? 0.45 : -0.38,
          y: 38 + f * 16 + b * 3,
          phase: b * 1.5,
        });
      }
    }

    this.ready = true;
  }

  _evalAgentPos(road, segIdx, distOnSeg, dir, laneOffset) {
    const seg = road.segs[segIdx];
    // For pedestrian-only streets, walk closer to the lively promenade center
    const effLane = road.type === 'pedestrian' ? (laneOffset > 5 ? 2.4 : 1.5) : laneOffset;
    const bx = seg.ax + seg.ux * distOnSeg;
    const bz = seg.az + seg.uz * distOnSeg;
    const x = bx + seg.rx * effLane * dir;
    const z = bz + seg.rz * effLane * dir;
    // Heading yaw where 0 = North (-Z), +PI/2 = East (+X)
    const vx = seg.ux * dir;
    const vz = seg.uz * dir;
    const yaw = Math.atan2(vx, -vz);
    return { x, z, yaw };
  }

  _placeOnClearRoad(agent, roadList, nearX, nearZ, seedIdx = 0) {
    if (!roadList || roadList.length === 0) return false;

    // Prefer road segments close to the drone/city center so traffic is always lively in view!
    const candidates = [];
    for (let r = 0; r < roadList.length; r++) {
      const road = roadList[r];
      for (let s = 0; s < road.segs.length; s++) {
        const seg = road.segs[s];
        const d = Math.hypot(seg.midX - nearX, seg.midZ - nearZ);
        candidates.push({ r, s, d });
      }
    }
    candidates.sort((a, b) => a.d - b.d);

    const poolSize = Math.min(candidates.length, 24);
    for (let attempt = 0; attempt < Math.min(candidates.length, 32); attempt++) {
      const pick = candidates[(seedIdx * 3 + attempt) % poolSize] || candidates[attempt];
      const road = roadList[pick.r];
      const seg = road.segs[pick.s];
      const dist = ((attempt * 0.37 + 0.21 + (seedIdx % 5) * 0.13) % 0.8 + 0.1) * seg.len;
      const dir = (seedIdx + attempt) % 2 === 0 ? 1 : -1;
      const pose = this._evalAgentPos(road, pick.s, dist, dir, agent.laneOffset);
      if (!hitsAnyBuilding(pose.x, pose.z, agent.radius, this.colliders)) {
        agent.roadIdx = pick.r;
        agent.segIdx = pick.s;
        agent.distOnSeg = dist;
        agent.dir = dir;
        agent.x = pose.x;
        agent.z = pose.z;
        agent.yaw = pose.yaw;
        agent.mesh.visible = true;
        agent.mesh.position.set(agent.x, 0.05, agent.z);
        agent.mesh.rotation.y = -agent.yaw;
        return true;
      }
    }
    agent.mesh.visible = false;
    return false;
  }

  _trySwitchToConnectedRoad(agent, roadList, endX, endZ) {
    // Look for another road whose endpoint or segment junction meets near (endX, endZ)
    const options = [];
    for (let r = 0; r < roadList.length; r++) {
      if (r === agent.roadIdx) continue;
      const road = roadList[r];
      for (let s = 0; s < road.segs.length; s++) {
        const seg = road.segs[s];
        if (Math.hypot(seg.ax - endX, seg.az - endZ) < 28) {
          options.push({ r, s, dist: 1, dir: 1 });
        } else if (Math.hypot(seg.bx - endX, seg.bz - endZ) < 28) {
          options.push({ r, s, dist: Math.max(0, seg.len - 1), dir: -1 });
        }
      }
    }
    if (options.length === 0) return false;
    const chosen = options[Math.floor(Math.random() * options.length)];
    const road = roadList[chosen.r];
    const pose = this._evalAgentPos(road, chosen.s, chosen.dist, chosen.dir, agent.laneOffset);
    if (hitsAnyBuilding(pose.x, pose.z, agent.radius, this.colliders)) return false;

    agent.roadIdx = chosen.r;
    agent.segIdx = chosen.s;
    agent.distOnSeg = chosen.dist;
    agent.dir = chosen.dir;
    agent.x = pose.x;
    agent.z = pose.z;
    agent.yaw = pose.yaw;
    return true;
  }

  _stepRoadAgent(agent, roadList, dt, droneX, droneZ, isPed = false) {
    if (!roadList || roadList.length === 0) return;

    // If drone flew far away to another district, re-pool agent onto a real road near the drone!
    if (!agent.mesh.visible || Math.hypot(agent.x - droneX, agent.z - droneZ) > 680) {
      this._placeOnClearRoad(agent, roadList, droneX, droneZ, Math.floor(Math.random() * 17));
      return;
    }

    const road = roadList[agent.roadIdx];
    if (!road) return;
    const seg = road.segs[agent.segIdx];
    if (!seg) return;

    let nextDist = agent.distOnSeg + agent.dir * agent.speed * dt;
    let nextSeg = agent.segIdx;
    let nextDir = agent.dir;

    if (nextDist > seg.len) {
      if (agent.segIdx + 1 < road.segs.length) {
        nextSeg = agent.segIdx + 1;
        nextDist = Math.min(road.segs[nextSeg].len, nextDist - seg.len);
      } else {
        // End of road: turn onto intersecting road OR smoothly U-turn onto opposite lane!
        if (this._trySwitchToConnectedRoad(agent, roadList, seg.bx, seg.bz)) {
          return;
        }
        nextDist = seg.len;
        nextDir = -1;
      }
    } else if (nextDist < 0) {
      if (agent.segIdx - 1 >= 0) {
        nextSeg = agent.segIdx - 1;
        nextDist = Math.max(0, road.segs[nextSeg].len + nextDist);
      } else {
        if (this._trySwitchToConnectedRoad(agent, roadList, seg.ax, seg.az)) {
          return;
        }
        nextDist = 0;
        nextDir = 1;
      }
    }

    const cand = this._evalAgentPos(road, nextSeg, nextDist, nextDir, agent.laneOffset);

    // STRICT HARD GUARD: NEVER allow any car, scooter, or pedestrian to enter a building or monument!
    if (hitsAnyBuilding(cand.x, cand.z, agent.radius, this.colliders)) {
      // Reverse direction on the road, or relocate if boxed in
      const revDir = -agent.dir;
      const revPose = this._evalAgentPos(road, agent.segIdx, agent.distOnSeg, revDir, agent.laneOffset);
      if (!hitsAnyBuilding(revPose.x, revPose.z, agent.radius, this.colliders)) {
        agent.dir = revDir;
        agent.x = revPose.x;
        agent.z = revPose.z;
        agent.yaw = revPose.yaw;
      } else {
        this._placeOnClearRoad(agent, roadList, droneX, droneZ, Math.floor(Math.random() * 23));
        return;
      }
    } else {
      agent.segIdx = nextSeg;
      agent.distOnSeg = nextDist;
      agent.dir = nextDir;
      agent.x = cand.x;
      agent.z = cand.z;
      agent.yaw = cand.yaw;
    }

    const bob = isPed ? Math.abs(Math.sin(this._time * 6.5 + agent.phase)) * 0.2 : 0;
    agent.mesh.position.set(agent.x, 0.05 + bob, agent.z);
    agent.mesh.rotation.y = -agent.yaw;
  }

  update(dt, droneX, droneZ) {
    if (!this.ready) return;
    this._time += dt;

    for (let i = 0; i < this.cars.length; i++) {
      this._stepRoadAgent(this.cars[i], this.driveRoads, dt, droneX, droneZ, false);
    }
    for (let i = 0; i < this.scooters.length; i++) {
      this._stepRoadAgent(this.scooters[i], this.driveRoads, dt, droneX, droneZ, false);
    }
    for (let i = 0; i < this.pedestrians.length; i++) {
      this._stepRoadAgent(this.pedestrians[i], this.walkRoads, dt, droneX, droneZ, true);
    }

    for (const b of this.birds) {
      b.angle += b.angSpeed * dt;
      if (Math.hypot(b.cx - droneX, b.cz - droneZ) > 460) {
        b.cx = droneX + (Math.random() - 0.5) * 240;
        b.cz = droneZ + (Math.random() - 0.5) * 240;
      }
      const x = b.cx + Math.cos(b.angle) * b.r;
      const z = b.cz + Math.sin(b.angle) * b.r;
      const flap = Math.sin(this._time * 9 + b.phase) * 0.45;
      b.wingL.rotation.z = flap;
      b.wingR.rotation.z = -flap;
      b.group.position.set(x, b.y + Math.sin(this._time * 3 + b.phase) * 1.1, z);
      const heading = Math.atan2(
        Math.sin(b.angle) * (b.angSpeed > 0 ? -1 : 1),
        Math.cos(b.angle) * (b.angSpeed > 0 ? 1 : -1)
      );
      b.group.rotation.set(0, -heading, b.angSpeed > 0 ? -0.25 : 0.25);
    }
  }
}
