import * as THREE from 'three';
import { LED_THEMES } from '../state/storage.js';

export function createDroneMesh({
  frameStyle = 'matte',
  ledId = 'classic',
  isGhost = false,
  nightBoost = false,
} = {}) {
  const root = new THREE.Group();
  const led = LED_THEMES.find((l) => l.id === ledId) || LED_THEMES[0];

  let bodyHex = 0x1e293b;
  let armHex = 0x0f172a;
  let canopyHex = 0x38bdf8;
  let metalness = 0.35;
  let roughness = 0.38;

  if (frameStyle === 'carbon') {
    bodyHex = 0x111827;
    armHex = 0x090d16;
    canopyHex = 0x06b6d4;
    metalness = 0.6;
    roughness = 0.25;
  } else if (frameStyle === 'gold') {
    bodyHex = 0xeab308;
    armHex = 0x422006;
    canopyHex = 0xfef08a;
    metalness = 0.82;
    roughness = 0.22;
  }

  const bodyMat = isGhost
    ? new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.42 })
    : new THREE.MeshStandardMaterial({ color: bodyHex, metalness, roughness });

  const armMat = isGhost
    ? new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38 })
    : new THREE.MeshStandardMaterial({ color: armHex, metalness: 0.45, roughness: 0.4 });

  const canopyMat = isGhost
    ? new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.5 })
    : new THREE.MeshStandardMaterial({
        color: canopyHex,
        metalness: 0.5,
        roughness: 0.22,
        emissive: nightBoost ? canopyHex : 0x000000,
        emissiveIntensity: nightBoost ? 0.3 : 0,
      });

  const frontLedCol = new THREE.Color(led.front[0], led.front[1], led.front[2]);
  const backLedCol = new THREE.Color(led.back[0], led.back[1], led.back[2]);
  const ledFrontMat = new THREE.MeshBasicMaterial({ color: frontLedCol });
  const ledBackMat = new THREE.MeshBasicMaterial({ color: backLedCol });

  // Forward = -Z in Three.js! (Yaw = 0 points North = -Z)
  // Chassis body + top sporty canopy + front FPV camera lens
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 1.55), bodyMat);
  chassis.castShadow = !isGhost;
  root.add(chassis);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 1.05), canopyMat);
  canopy.position.set(0, 0.28, -0.05);
  canopy.castShadow = !isGhost;
  root.add(canopy);

  // Nose camera lens (-Z)
  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.15 })
  );
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(0, -0.04, -0.84);
  root.add(camLens);

  // Landing skids
  for (const sx of [-0.62, 0.62]) {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 1.45), armMat);
    skid.position.set(sx, -0.58, 0);
    root.add(skid);
    for (const sz of [-0.4, 0.4]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.45, 0.07), armMat);
      strut.position.set(sx, -0.34, sz);
      root.add(strut);
    }
  }

  // Diagonal X-arms
  for (const rotY of [Math.PI / 4, -Math.PI / 4]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 3.25), armMat);
    arm.rotation.y = rotY;
    arm.position.y = 0.05;
    arm.castShadow = !isGhost;
    root.add(arm);
  }

  // 4 Motor pods, prop-guard rings, LEDs (Front -Z = Red, Back +Z = Green), and spinning rotors
  const rotors = [];
  const corners = [
    { x: -1.12, z: -1.12, front: true, dir: 1 },
    { x: 1.12, z: -1.12, front: true, dir: -1 },
    { x: -1.12, z: 1.12, front: false, dir: -1 },
    { x: 1.12, z: 1.12, front: false, dir: 1 },
  ];

  const bladeMat = isGhost
    ? new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.45 })
    : new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.35 });
  const discMat = new THREE.MeshBasicMaterial({
    color: isGhost ? 0x22d3ee : 0xbae6fd,
    transparent: true,
    opacity: isGhost ? 0.16 : 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const guardMat = isGhost
    ? new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3 })
    : new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4, roughness: 0.45 });

  for (const c of corners) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.28, 10), armMat);
    pod.position.set(c.x, 0.11, c.z);
    root.add(pod);

    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 6, 18), guardMat);
    guard.rotation.x = Math.PI / 2;
    guard.position.set(c.x, 0.24, c.z);
    root.add(guard);

    // Bright front/back LED pod
    const ledDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      c.front ? ledFrontMat : ledBackMat
    );
    ledDot.position.set(c.x * 1.15, 0.04, c.z * 1.15);
    root.add(ledDot);

    // Spinning rotor assembly
    const rGroup = new THREE.Group();
    rGroup.position.set(c.x, 0.28, c.z);

    const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.03, 0.13), bladeMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 1.38), bladeMat);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), discMat);
    disc.rotation.x = -Math.PI / 2;
    rGroup.add(b1, b2, disc);
    root.add(rGroup);
    rotors.push({ group: rGroup, dir: c.dir });
  }

  // Front & back status LED bars
  const frontBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), ledFrontMat);
  frontBar.position.set(0, 0.12, -0.78);
  root.add(frontBar);
  const backBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), ledBackMat);
  backBar.position.set(0, 0.12, 0.78);
  root.add(backBar);

  // Removable Volovo Yellow Delivery Box slung cleanly underneath!
  const cargoBox = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.42,
    metalness: 0.1,
    emissive: nightBoost ? 0x713f12 : 0x000000,
    emissiveIntensity: nightBoost ? 0.35 : 0,
  });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.64, 0.88), yellowMat);
  boxMesh.position.set(0, -0.56, 0);
  boxMesh.castShadow = !isGhost;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.14, 0.91), stripeMat);
  stripe.position.set(0, -0.56, 0);
  cargoBox.add(boxMesh, stripe);
  cargoBox.visible = false;
  root.add(cargoBox);

  // Glowing cyan Turbo Boost thruster trails at the rear (+Z)
  const boostFlames = new THREE.Group();
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  for (const fx of [-0.34, 0.34]) {
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.3, 8), flameMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.set(fx, 0.04, 1.95);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.4, 8), flameCoreMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(fx, 0.04, 1.5);
    boostFlames.add(outer, core);
  }
  boostFlames.visible = false;
  root.add(boostFlames);

  // Night under-glow light so drone illuminates roofs & streets at dusk/night!
  let nightLight = null;
  if (!isGhost && nightBoost) {
    nightLight = new THREE.PointLight(frontLedCol, 2.2, 26);
    nightLight.position.set(0, -0.3, 0);
    root.add(nightLight);
  }

  // Hero visual scale for crisp arcade visibility over the toy-city
  root.scale.setScalar(1.65);

  return { root, rotors, cargoBox, boostFlames, nightLight };
}
