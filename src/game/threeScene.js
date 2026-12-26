import * as THREE from 'three';
import { RealMapTilePlane, createLocalProjection } from './mapTiles.js';
import { StylizedCityBuilder } from './cityBuilder.js';
import { createDroneMesh } from './droneMesh.js';
import { createShadowBlobTexture } from './textures.js';
import { LivingCityTraffic } from './livingCity.js';
import { isTouchDevice } from './input.js';
import { clamp } from '../utils/geo.js';
import { t } from '../i18n.js';

const LIGHTING_PRESETS = {
  day: {
    // Sun-drenched Mediterranean illustrated look: golden sunlight, cool cerulean shadows & blue horizon haze!
    skyTop: 0x2570cc,
    skyBot: 0xb6ddf8,
    fog: 0xaed5f4,
    hemiSky: 0x9bcdf8,
    hemiGround: 0xc8a27c,
    hemiInt: 0.78,
    sunCol: 0xfff1d2,
    sunInt: 1.42,
    sunPos: [190, 225, 130],
    mapTint: '#faf4e6',
    nightGlow: 0.0,
  },
  sunset: {
    skyTop: 0x2d2b7a,
    skyBot: 0xfb923c,
    fog: 0xfdba74,
    hemiSky: 0xfed7aa,
    hemiGround: 0x7c4a3a,
    hemiInt: 0.72,
    sunCol: 0xff8c42,
    sunInt: 1.28,
    sunPos: [-220, 82, 105],
    mapTint: '#ebd0b6',
    nightGlow: 0.62,
  },
  night: {
    skyTop: 0x060b18,
    skyBot: 0x172546,
    fog: 0x111c36,
    hemiSky: 0x475569,
    hemiGround: 0x0f172a,
    hemiInt: 0.50,
    sunCol: 0x93c5fd,
    sunInt: 0.48,
    sunPos: [80, 180, -100],
    mapTint: '#596d94',
    nightGlow: 1.0,
  },
};

function getLandmarkPinMeta(lm) {
  switch (lm.id) {
    case 'mad-palacio-real': return { icon: '👑', accent: '#fbbf24' };
    case 'mad-almudena': return { icon: '⛪', accent: '#38bdf8' };
    case 'mad-plaza-mayor': return { icon: '🏛️', accent: '#ef4444' };
    case 'mad-puerta-sol': return { icon: '☀️', accent: '#facc15' };
    case 'mad-gran-via': return { icon: '🎬', accent: '#a855f7' };
    case 'mad-puerta-alcala': return { icon: '🏛️', accent: '#38bdf8' };
    case 'mad-prado': return { icon: '🏛️', accent: '#38bdf8' };
    case 'mad-retiro':
    case 'mad-casa-de-campo': return { icon: '🌲', accent: '#22c55e' };
    case 'mad-atocha':
    case 'mad-chamartin': return { icon: '🚆', accent: '#f97316' };
    case 'mad-bernabeu':
    case 'bcn-camp-nou': return { icon: '⚽', accent: '#f8fafc' };
    case 'mad-cuatro-torres': return { icon: '🏙️', accent: '#38bdf8' };
    case 'mad-madrid-rio': return { icon: '🌊', accent: '#22d3ee' };
    case 'bcn-sagrada': return { icon: '⛪', accent: '#fbbf24' };
    default: break;
  }
  if (lm.category === 'park') return { icon: '🌲', accent: '#22c55e' };
  if (lm.category === 'cathedral') return { icon: '⛪', accent: '#38bdf8' };
  if (lm.category === 'museum') return { icon: '🏛️', accent: '#38bdf8' };
  if (lm.category === 'square') return { icon: '☀️', accent: '#facc15' };
  if (lm.category === 'monument') return { icon: '🏰', accent: '#f59e0b' };
  return { icon: '📍', accent: '#fb923c' };
}

export class ThreeSceneEngine {
  constructor(container, labelLayer) {
    this.container = container;
    this.labelLayer = labelLayer;

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.mapPlane = null;
    this.cityBuilder = null;
    this.traffic = null;

    this.proj = createLocalProjection(40.4168, -3.7038);
    this.colliders = [];

    this.drone = null;
    this.droneReady = false;
    this.droneShadow = null;
    this.ghost = null;
    this._droneStyleKey = '';

    this.cameraView = 'far'; // far | close | fpv
    this.camPosSmooth = new THREE.Vector3(0, 48, 42);
    this.camLookSmooth = new THREE.Vector3(0, 24, 0);

    this.missionGroup = null;
    this.scenicRing = null;
    this.activeLabels = []; // { el, pos: Vector3, maxDist }
    this.landmarkLabelMap = new Map();
    this.missionLabelItems = [];
    this.ghostLabelEl = null;

    this._timeAcc = 0;
    this._timeOfDay = 'live';
    this._nightMode = false;
    this.contextLost = false;
    this._onResize = this._onResize.bind(this);
  }

  _disposeObject(obj) {
    if (!obj) return;
    obj.traverse?.((node) => {
      node.geometry?.dispose?.();
      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => m?.dispose?.());
      }
    });
  }

  init({ mapStyle = 'voyager', mobileLowRes = true } = {}) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xaed5f4);
    this.scene.fog = new THREE.Fog(0xaed5f4, 540, 2050);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(54, w / h, 0.8, 3200);
    this.camera.position.set(0, 85, 110);
    this.camera.lookAt(0, 10, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.applyMobileResolution(mobileLowRes);

    // Handle GPU WebGL context loss gracefully without crashing or kicking back to main page!
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      console.warn('Volovo WebGL context lost — waiting for GPU restore');
    });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      console.info('Volovo WebGL context restored');
    });

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    // Sun-drenched Mediterranean Lighting: crisp golden sun + cool cerulean ambient fill!
    this.hemiLight = new THREE.HemisphereLight(0x9bcdf8, 0xc8a27c, 0.78);
    this.scene.add(this.hemiLight);

    const shadowRes = isTouchDevice() ? 1024 : 2048;
    this.sunLight = new THREE.DirectionalLight(0xfff1d2, 1.42);
    this.sunLight.position.set(190, 225, 130);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(shadowRes, shadowRes);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 720;
    const d = 225;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.045;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Painted Sky Gradient Dome
    this._createSkyDome();

    // Real Map Tile Ground Plane
    this.mapPlane = new RealMapTilePlane(this.renderer, this.scene);
    this.mapPlane.setMapStyle(mapStyle);

    // Stylized Spanish Buildings, Trees & Handcrafted Mini-Monuments
    this.cityBuilder = new StylizedCityBuilder(this.scene);

    // Pooled Living City Traffic (Madrid Taxis, Cars, Scooters, Pedestrians, Flapping Birds)
    this.traffic = new LivingCityTraffic(this.scene);

    // Mission 3D Beacons container
    this.missionGroup = new THREE.Group();
    this.scene.add(this.missionGroup);

    // Ground-projected altitude shadow blob directly below drone!
    const shadowTex = createShadowBlobTexture();
    this.droneShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      })
    );
    this.droneShadow.rotation.x = -Math.PI / 2;
    this.droneShadow.position.y = 0.28;
    this.scene.add(this.droneShadow);

    // Ghost Drone
    this.ghost = createDroneMesh({ isGhost: true, nightBoost: true });
    this.ghost.root.visible = false;
    this.scene.add(this.ghost.root);

    window.addEventListener('resize', this._onResize);
    return { ready: true };
  }

  _createSkyDome() {
    const geo = new THREE.SphereGeometry(2600, 20, 14);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x3b82f6) },
        bottomColor: { value: new THREE.Color(0xbae6fd) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = clamp(pow(max(h, 0.0), 0.55), 0.0, 1.0);
          gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(geo, mat);
    this.scene.add(this.skyDome);
  }

  _onResize() {
    if (!this.renderer || !this.camera) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  applyMobileResolution(mobileLowRes) {
    if (!this.renderer) return;
    const dpr = window.devicePixelRatio || 1;
    if (isTouchDevice() && mobileLowRes) {
      this.renderer.setPixelRatio(Math.min(dpr, 1.0));
    } else {
      this.renderer.setPixelRatio(Math.min(dpr, 1.75));
    }
  }

  setMapStyle(style) {
    this.mapPlane?.setMapStyle(style);
  }

  rebuildDroneModel(profile, nightBoost = this._nightMode) {
    if (!this.scene) return;
    const frameStyle = profile?.cosmeticFrame || 'matte';
    const ledId = profile?.ledColor || 'classic';
    const key = `${frameStyle}|${ledId}|${nightBoost ? 'n' : 'd'}`;
    if (key === this._droneStyleKey && this.drone) return;
    this._droneStyleKey = key;

    if (this.drone) {
      this.scene.remove(this.drone.root);
      this._disposeObject(this.drone.root);
    }
    this.drone = createDroneMesh({ frameStyle, ledId, nightBoost });
    this.drone.root.visible = this.cameraView !== 'fpv';
    this.scene.add(this.drone.root);
    this.droneReady = true;
  }

  setCameraView(view) {
    this.cameraView = view;
    if (this.drone) {
      this.drone.root.visible = view !== 'fpv';
    }
  }

  setTimeOfDay(mode, weather = null, profile = null) {
    this._timeOfDay = mode;
    let resolved = mode;
    if (mode === 'live') {
      const hr = new Date().getHours();
      if (weather && weather.isDay === 0) resolved = 'night';
      else if (hr >= 19 && hr <= 21) resolved = 'sunset';
      else if (hr < 7 || hr > 21) resolved = 'night';
      else resolved = 'day';
    }

    const p = LIGHTING_PRESETS[resolved] || LIGHTING_PRESETS.day;
    this._nightMode = resolved === 'night' || resolved === 'sunset';

    this.scene.background.setHex(p.fog);
    this.scene.fog.color.setHex(p.fog);
    this.skyDome.material.uniforms.topColor.value.setHex(p.skyTop);
    this.skyDome.material.uniforms.bottomColor.value.setHex(p.skyBot);

    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiInt;

    this.sunLight.color.setHex(p.sunCol);
    this.sunLight.intensity = p.sunInt;
    this._sunOffset = new THREE.Vector3(...p.sunPos);

    this.mapPlane?.setLightingTint(p.mapTint);
    this.cityBuilder?.setNightMode(p.nightGlow);

    if (profile) {
      this.rebuildDroneModel(profile, this._nightMode);
    }
  }

  _clearDomLabels() {
    if (this.labelLayer) this.labelLayer.innerHTML = '';
    this.activeLabels = [];
    this.landmarkLabelMap.clear();
    this.missionLabelItems = [];
    this.ghostLabelEl = null;
  }

  _addWorldLabel(text, className, vec3, maxDist = 1100) {
    if (!this.labelLayer) return null;
    const div = document.createElement('div');
    div.className = `world-tag ${className}`;
    div.textContent = text;
    this.labelLayer.appendChild(div);
    const rec = { el: div, pos: vec3.clone(), maxDist };
    this.activeLabels.push(rec);
    return rec;
  }

  _addLandmarkPinLabel(lm, isDisc, vec3, maxDist = 1450) {
    if (!this.labelLayer) return null;
    const meta = getLandmarkPinMeta(lm);
    const div = document.createElement('div');
    div.className = `world-tag tag-landmark ${isDisc ? 'discovered' : ''}`;
    div.style.setProperty('--pin-accent', meta.accent);

    const iconEl = document.createElement('span');
    iconEl.className = 'pin-icon';
    iconEl.textContent = isDisc ? '✓' : meta.icon;

    const textEl = document.createElement('span');
    textEl.className = 'pin-name';
    textEl.textContent = lm.name;

    div.append(iconEl, textEl);
    this.labelLayer.appendChild(div);
    const rec = { el: div, iconEl, pos: vec3.clone(), maxDist };
    this.activeLabels.push(rec);
    return rec;
  }

  loadCityWorld(city, pois, discoveredIds = []) {
    this.proj = createLocalProjection(city.lat, city.lng);
    this.mapPlane.setCityOrigin(this.proj);
    const built = this.cityBuilder.buildCity(city, pois, this.proj, discoveredIds);
    this.colliders = built.colliders;
    this.roadPolylines = built.roadPolylines;

    this._clearDomLabels();
    const discSet = new Set(discoveredIds);

    for (const lm of pois.landmarks || []) {
      const p = this.proj.toXZ(lm.lat, lm.lng);
      const isDisc = discSet.has(lm.id);
      const pinY = lm.id === 'mad-cuatro-torres' ? 104 : lm.id === 'bcn-sagrada' ? 74 : lm.id === 'pal-cristo' ? 56 : 46;
      const rec = this._addLandmarkPinLabel(
        lm,
        isDisc,
        new THREE.Vector3(p.x, pinY, p.z),
        1450
      );
      if (rec) this.landmarkLabelMap.set(lm.id, { rec, lm });
    }

    for (const pad of pois.chargers || []) {
      const p = this.proj.toXZ(pad.lat, pad.lng);
      this._addWorldLabel(t('worldChargePad'), 'tag-charge', new THREE.Vector3(p.x, 22, p.z), 700);
    }

    // Start Living City traffic strictly on real roads & sidewalks with full OBB building guards!
    const spawnPt = pois.chargers?.[0] || city;
    const sp = this.proj.toXZ(spawnPt.lat, spawnPt.lng);
    this.traffic.initForCity(city, sp.x, sp.z, {
      roadPolylines: this.roadPolylines,
      colliders: this.colliders,
    });
    this.camPosSmooth.set(sp.x, 56, sp.z + 44);
    this.camLookSmooth.set(sp.x, 28, sp.z);
  }

  previewCity(city) {
    if (!this.proj || !this.mapPlane) return;
    this.proj = createLocalProjection(city.lat, city.lng);
    this.mapPlane.setCityOrigin(this.proj);
    this.camera.position.set(0, 120, 155);
    this.camera.lookAt(0, 0, 0);
  }

  markLandmarkDiscovered(landmarkId) {
    this.cityBuilder?.markLandmarkDiscovered(landmarkId);
    const item = this.landmarkLabelMap.get(landmarkId);
    if (item) {
      if (item.rec.iconEl) item.rec.iconEl.textContent = '✓';
      item.rec.el.classList.add('discovered');
    }
  }

  updateMissionBeacons(order) {
    while (this.missionGroup.children.length > 0) {
      const ch = this.missionGroup.children.pop();
      this.missionGroup.remove(ch);
      this._disposeObject(ch);
    }
    for (const rec of this.missionLabelItems) {
      rec.el.remove();
      const idx = this.activeLabels.indexOf(rec);
      if (idx >= 0) this.activeLabels.splice(idx, 1);
    }
    this.missionLabelItems = [];
    this.scenicRing = null;
    if (!order || !this.proj) return;

    if (order.phase === 'pickup') {
      const p = this.proj.toXZ(order.pickup.lat, order.pickup.lng);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(8, 12, 95, 18, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.set(p.x, 47.5, p.z);
      this.missionGroup.add(beam);

      const padRing = new THREE.Mesh(
        new THREE.TorusGeometry(14, 1.4, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );
      padRing.rotation.x = Math.PI / 2;
      padRing.position.set(p.x, 1.4, p.z);
      this.missionGroup.add(padRing);

      // Rotating floating Volovo parcel box above pickup
      const parcel = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 4.5, 5.5),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.45 })
      );
      parcel.position.set(p.x, 22, p.z);
      parcel.userData.spin = true;
      this.missionGroup.add(parcel);

      const lbl = this._addWorldLabel(
        t('worldPickup', { name: order.pickup.name }),
        'tag-pickup',
        new THREE.Vector3(p.x, 42, p.z),
        6000
      );
      if (lbl) this.missionLabelItems.push(lbl);
    } else if (order.phase === 'deliver') {
      const d = this.proj.toXZ(order.dropoff.lat, order.dropoff.lng);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(10, 15, 110, 20, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xec4899,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.set(d.x, 55, d.z);
      this.missionGroup.add(beam);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(18, 1.6, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xf472b6 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(d.x, 2.0, d.z);
      this.missionGroup.add(ring);

      const lbl = this._addWorldLabel(
        t('worldDeliver', { name: order.dropoff.name }),
        'tag-deliver',
        new THREE.Vector3(d.x, 56, d.z),
        6000
      );
      if (lbl) this.missionLabelItems.push(lbl);

      // Optional Scenic Fly-By Golden Ring
      if (order.scenicWaypoint && !order.scenicWaypoint.collected) {
        const sw = order.scenicWaypoint;
        const sp = this.proj.toXZ(sw.lat, sw.lng);
        const ringY = sw.agl || 44;

        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(16, 1.8, 12, 32),
          new THREE.MeshStandardMaterial({
            color: 0xfacc15,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.75,
            roughness: 0.25,
            metalness: 0.6,
          })
        );
        torus.position.set(sp.x, ringY, sp.z);
        torus.userData.spin = true;
        this.missionGroup.add(torus);
        this.scenicRing = torus;

        const slbl = this._addWorldLabel(
          t('worldFlyBy', { name: sw.name }),
          'tag-scenic',
          new THREE.Vector3(sp.x, ringY + 20, sp.z),
          4500
        );
        if (slbl) {
          this.scenicLabelRec = slbl;
          this.missionLabelItems.push(slbl);
        }
      }
    }
  }

  hideScenicRing() {
    if (this.scenicRing) {
      this.missionGroup.remove(this.scenicRing);
      this._disposeObject(this.scenicRing);
      this.scenicRing = null;
    }
    if (this.scenicLabelRec) {
      this.scenicLabelRec.el.remove();
      const idx = this.activeLabels.indexOf(this.scenicLabelRec);
      if (idx >= 0) this.activeLabels.splice(idx, 1);
      this.scenicLabelRec = null;
    }
  }

  updateGhostPose(sample) {
    if (!this.ghost) return;
    if (!sample) {
      this.ghost.root.visible = false;
      if (this.ghostLabelEl) this.ghostLabelEl.style.display = 'none';
      return;
    }
    const gp = this.proj.toXZ(sample.lat, sample.lng);
    this.ghost.root.visible = true;
    this.ghost.root.position.set(gp.x, sample.agl, gp.z);
    this.ghost.root.rotation.set(-sample.pitch, -sample.yaw, -sample.roll, 'YXZ');

    if (!this.ghostLabelEl && this.labelLayer) {
      const div = document.createElement('div');
      div.className = 'world-tag tag-ghost';
      div.textContent = t('worldGhost');
      this.labelLayer.appendChild(div);
      this.ghostLabelEl = div;
    }
    if (this.ghostLabelEl) {
      this._projectSingleLabel(this.ghostLabelEl, new THREE.Vector3(gp.x, sample.agl + 6, gp.z), 3000);
    }
  }

  updateFrame(physics, hasCargo, dt, inFlight = true) {
    if (this.contextLost || !this.renderer || !this.scene || !this.camera) return;
    this._timeAcc += dt;

    if (!inFlight) {
      // Gentle cinematic orbital preview over selected Spanish city behind Start Screen
      const a = this._timeAcc * 0.12;
      this.camera.position.set(Math.sin(a) * 185, 115, Math.cos(a) * 185);
      this.camera.lookAt(0, 8, 0);
      this.skyDome.position.copy(this.camera.position);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    const posXZ = this.proj.toXZ(physics.lat, physics.lng);
    const dx = posXZ.x;
    const dy = physics.agl;
    const dz = posXZ.z;

    // 1. Keep real map tiles & sun shadow frustum centered on drone!
    this.mapPlane.updateAround(physics.lat, physics.lng);
    this.skyDome.position.set(dx, 0, dz);
    if (this._sunOffset) {
      this.sunLight.position.set(dx + this._sunOffset.x, this._sunOffset.y, dz + this._sunOffset.z);
      this.sunLight.target.position.set(dx, 0, dz);
    }

    // 2. Update Player Drone position, attitude, spinning rotors & cargo box
    if (this.drone) {
      this.drone.root.position.set(dx, dy, dz);
      // YXZ order: yaw (-physics.yaw), pitch (-physics.pitch tilts nose -Z down!), roll (-physics.roll banks right!)
      this.drone.root.rotation.set(-physics.pitch, -physics.yaw, -physics.roll, 'YXZ');
      this.drone.root.visible = this.cameraView !== 'fpv';
      this.drone.cargoBox.visible = Boolean(hasCargo);
      if (this.drone.boostFlames) {
        this.drone.boostFlames.visible = Boolean(physics.isBoosting);
        if (physics.isBoosting) {
          const pulse = 0.85 + Math.sin(this._timeAcc * 45) * 0.25;
          this.drone.boostFlames.scale.set(1, 1, pulse);
        }
      }

      for (const r of this.drone.rotors) {
        r.group.rotation.y = physics.rotorAngle * r.dir;
      }
    }

    // 3. Altitude-scaled crisp drop shadow right on the real map OR rooftop below the drone!
    const surfY = physics.surfaceHeight || 0;
    const heightAboveSurf = Math.max(0.5, dy - surfY);
    const shadowScale = clamp(4.8 + heightAboveSurf * 0.16, 4.5, 22);
    this.droneShadow.position.set(dx, surfY + 0.3, dz);
    this.droneShadow.scale.set(shadowScale, shadowScale, 1);
    this.droneShadow.material.opacity = clamp(0.68 - heightAboveSurf * 0.0045, 0.16, 0.68);

    // 4. Animate landmark rings, mission parcels & Living City traffic
    this.cityBuilder.animateLandmarks(this._timeAcc);
    for (const ch of this.missionGroup.children) {
      if (ch.userData.spin) ch.rotation.y += dt * 1.8;
    }
    this.traffic.update(dt, dx, dz);

    // 5. Update Camera (Arcade Far Diorama / Action Close / FPV Cockpit) + Subtle Speed FOV!
    this._updateCamera(physics, dx, dy, dz, dt);

    // 6. Render WebGL & update screen-space crisp HTML labels
    this.renderer.render(this.scene, this.camera);
    this._updateWorldLabels(dx, dy, dz);
  }

  _updateCamera(physics, dx, dy, dz, dt) {
    const fwdX = Math.sin(physics.yaw);
    const fwdZ = -Math.cos(physics.yaw);

    // Dynamic FOV punch for juicy sense of speed & Turbo Boost!
    const baseFov = this.cameraView === 'fpv' ? 68 : 54;
    const speedFov = clamp(physics.speedMs * 0.11, 0, 10) + (physics.isBoosting ? 9 : 0);
    const targetFov = baseFov + speedFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 8);
      this.camera.updateProjectionMatrix();
    }

    if (this.cameraView === 'fpv') {
      this.camera.position.set(dx + fwdX * 1.4, dy + 0.35, dz + fwdZ * 1.4);
      this.camera.rotation.set(-0.12 - physics.pitch * 0.4, -physics.yaw, -physics.roll * 0.5, 'YXZ');
      return;
    }

    const isFar = this.cameraView === 'far';
    // Arcade diorama angle: elevated slightly so real map streets AND 3D monuments shine together!
    const back = isFar ? 34 : 15;
    const up = isFar ? 23 : 8.5;
    const ahead = isFar ? 18 : 14;

    const desiredPos = new THREE.Vector3(dx - fwdX * back, Math.max(4, dy + up), dz - fwdZ * back);
    const desiredLook = new THREE.Vector3(dx + fwdX * ahead, Math.max(1.5, dy - (isFar ? 3.5 : 1.0)), dz + fwdZ * ahead);

    const smooth = 1 - Math.exp(-(isFar ? 8.5 : 11.5) * dt);
    if (this.camPosSmooth.distanceTo(desiredPos) > 450) {
      this.camPosSmooth.copy(desiredPos);
      this.camLookSmooth.copy(desiredLook);
    } else {
      this.camPosSmooth.lerp(desiredPos, smooth);
      this.camLookSmooth.lerp(desiredLook, smooth);
    }

    this.camera.position.copy(this.camPosSmooth);
    this.camera.lookAt(this.camLookSmooth);
  }

  _projectSingleLabel(el, worldPos, maxDist) {
    const dist = this.camera.position.distanceTo(worldPos);
    if (dist > maxDist) {
      el.style.display = 'none';
      return;
    }
    const v = worldPos.clone().project(this.camera);
    if (v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) {
      el.style.display = 'none';
      return;
    }
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const sx = (v.x * 0.5 + 0.5) * w;
    const sy = (-v.y * 0.5 + 0.5) * h;
    el.style.display = 'block';
    el.style.transform = `translate(-50%, -100%) translate(${sx.toFixed(0)}px, ${sy.toFixed(0)}px)`;
  }

  _updateWorldLabels() {
    for (let i = 0; i < this.activeLabels.length; i++) {
      const rec = this.activeLabels[i];
      this._projectSingleLabel(rec.el, rec.pos, rec.maxDist);
    }
  }

  capturePostcardDataUrl({ city, landmarkName, fact, stamped }) {
    if (!this.renderer) return null;
    try {
      this.renderer.render(this.scene, this.camera);
      const srcCanvas = this.renderer.domElement;
      const out = document.createElement('canvas');
      out.width = 640;
      out.height = 360;
      const ctx = out.getContext('2d');

      ctx.drawImage(srcCanvas, 0, 0, out.width, out.height);

      const grad = ctx.createLinearGradient(0, 215, 0, 360);
      grad.addColorStop(0, 'rgba(11, 15, 25, 0)');
      grad.addColorStop(0.55, 'rgba(11, 15, 25, 0.72)');
      grad.addColorStop(1, 'rgba(11, 15, 25, 0.94)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 215, 640, 145);

      ctx.strokeStyle = stamped ? '#fbbf24' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 624, 344);

      if (stamped) {
        ctx.save();
        ctx.translate(546, 56);
        ctx.rotate(-0.14);
        ctx.strokeStyle = '#fbbf24';
        ctx.fillStyle = 'rgba(11, 15, 25, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-64, -26, 128, 52, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 11px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t('postcardStampBanner'), 0, -4);
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 13px Inter, system-ui, sans-serif';
        ctx.fillText(city.name.toUpperCase().slice(0, 14), 0, 14);
        ctx.restore();
      }

      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${city.name.toUpperCase()} · ${city.province.toUpperCase()} · ${city.region.toUpperCase()}`, 24, 286);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px Inter, system-ui, sans-serif';
      ctx.fillText(landmarkName || `Skyline of ${city.name}`, 24, 314);

      if (fact) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '400 12px Inter, system-ui, sans-serif';
        const trimmed = fact.length > 94 ? fact.slice(0, 91) + '…' : fact;
        ctx.fillText(trimmed, 24, 336);
      }

      return out.toDataURL('image/jpeg', 0.76);
    } catch (err) {
      console.warn('Postcard capture failed:', err);
      return null;
    }
  }
}
