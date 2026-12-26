import * as THREE from 'three';

const EARTH_R = 6378137;
const DEG2RAD = Math.PI / 180;

export function latLngToMercator(lat, lng) {
  const x = lng * DEG2RAD * EARTH_R;
  const sinLat = Math.sin(lat * DEG2RAD);
  const y = 0.5 * Math.log((1 + sinLat) / (1 - sinLat)) * EARTH_R;
  return { x, y };
}

export function latLngToTileXY(lat, lng, zoom) {
  const n = Math.pow(2, zoom);
  const x = Math.floor(((lng + 180) / 360) * n);
  const latRad = lat * DEG2RAD;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return { x, y };
}

export function tileBoundsLatLng(tx, ty, zoom) {
  const n = Math.pow(2, zoom);
  const lngW = (tx / n) * 360 - 180;
  const lngE = ((tx + 1) / n) * 360 - 180;
  const latN = (Math.atan(Math.sinh(Math.PI * (1 - (2 * ty) / n))) * 180) / Math.PI;
  const latS = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (ty + 1)) / n))) * 180) / Math.PI;
  return { latN, latS, lngW, lngE };
}

export function createLocalProjection(originLat, originLng) {
  const cosLat = Math.cos(originLat * DEG2RAD);
  const mPerDegLat = 111319.49;
  const mPerDegLng = 111319.49 * cosLat;
  return {
    originLat,
    originLng,
    // Three.js coords: +X = East, -Z = North (so +Z = South), +Y = Up
    toXZ(lat, lng) {
      return {
        x: (lng - originLng) * mPerDegLng,
        z: -(lat - originLat) * mPerDegLat,
      };
    },
    toLatLng(x, z) {
      return {
        lat: originLat - z / mPerDegLat,
        lng: originLng + x / mPerDegLng,
      };
    },
  };
}

function createFallbackTileTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#ddd5c2';
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      ctx.fillRect(gx * 64 + 8, gy * 64 + 8, 48, 48);
    }
  }
  ctx.fillStyle = '#c5dfb8';
  ctx.fillRect(72, 72, 48, 48);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 64, 0);
    ctx.lineTo(i * 64, 256);
    ctx.moveTo(0, i * 64);
    ctx.lineTo(256, i * 64);
    ctx.stroke();
  }
  ctx.strokeStyle = '#f3d49b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const TILE_PROVIDERS = {
  // 100% free, keyless, CORS-enabled Esri World Street Map (Esri order: z/y/x)
  voyager: (z, x, y) =>
    `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`,
  // 100% free, keyless, CORS-enabled Esri World Imagery aerial satellite (z/y/x)
  satellite: (z, x, y) =>
    `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
};

const MAX_CACHED_TEXTURES = 40;
const MAX_CONCURRENT_LOADS = 6;

export class RealMapTilePlane {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.zoom = 16;
    this.radiusTiles = 2; // 5x5 = 25 tiles (~2.5km x 2.5km live coverage)
    this.style = 'voyager';
    this.proj = null;
    this.tiles = new Map(); // active visible meshes: key -> { mesh, mat, key }
    this.texCache = new Map(); // bounded LRU texture cache: key -> THREE.Texture
    this.loadQueue = []; // { key, url }
    this.inFlightCount = 0;
    this.inFlightKeys = new Set();

    this.lastCenterKey = '';
    this.tintColor = new THREE.Color('#f4f4f4');

    this.fallbackTex = createFallbackTileTexture();
    this.sharedPlaneGeo = new THREE.PlaneGeometry(1, 1);
    this.sharedPlaneGeo.rotateX(-Math.PI / 2);

    const skirtTex = createFallbackTileTexture();
    skirtTex.repeat.set(60, 60);
    this.skirtMat = new THREE.MeshLambertMaterial({
      map: skirtTex,
      color: new THREE.Color('#d8d2c3'),
    });
    this.skirtMesh = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000), this.skirtMat);
    this.skirtMesh.rotation.x = -Math.PI / 2;
    this.skirtMesh.position.y = -0.35;
    this.group.add(this.skirtMesh);

    this.loader = new THREE.TextureLoader();
    this.loader.setCrossOrigin('anonymous');
  }

  setCityOrigin(proj) {
    this.proj = proj;
    this.clearTiles();
    this.lastCenterKey = '';
    this.updateAround(proj.originLat, proj.originLng);
  }

  setMapStyle(style) {
    const next = style === 'satellite' ? 'satellite' : 'voyager';
    if (next === this.style) return;
    this.style = next;
    this.clearTiles();
    this.lastCenterKey = '';
    if (this.proj) {
      this.updateAround(this.proj.originLat, this.proj.originLng);
    }
  }

  setLightingTint(hexColor) {
    this.tintColor.set(hexColor);
    for (const rec of this.tiles.values()) {
      rec.mat.color.copy(this.tintColor);
    }
    this.skirtMat.color.copy(this.tintColor).multiplyScalar(0.92);
  }

  clearTiles() {
    this.loadQueue = [];
    for (const rec of this.tiles.values()) {
      this.group.remove(rec.mesh);
      rec.mat.dispose();
    }
    this.tiles.clear();
  }

  _touchCache(key, tex) {
    if (this.texCache.has(key)) {
      this.texCache.delete(key);
    }
    this.texCache.set(key, tex);
    while (this.texCache.size > MAX_CACHED_TEXTURES) {
      const oldestKey = this.texCache.keys().next().value;
      if (this.tiles.has(oldestKey)) {
        // Keep active visible tiles; stop evicting if all cached are visible
        break;
      }
      const oldTex = this.texCache.get(oldestKey);
      this.texCache.delete(oldestKey);
      try {
        oldTex?.dispose();
      } catch {
        // ignore
      }
    }
  }

  updateAround(lat, lng) {
    if (!this.proj || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const center = latLngToTileXY(lat, lng, this.zoom);
    const centerKey = `${center.x},${center.y}`;
    if (centerKey === this.lastCenterKey) return;
    this.lastCenterKey = centerKey;

    const needed = new Set();
    const R = this.radiusTiles;
    const toSpawn = [];

    for (let dx = -R; dx <= R; dx++) {
      for (let dy = -R; dy <= R; dy++) {
        const tx = center.x + dx;
        const ty = center.y + dy;
        const key = `${this.style}:${this.zoom}/${tx}/${ty}`;
        needed.add(key);
        if (!this.tiles.has(key)) {
          toSpawn.push({ key, tx, ty, distSq: dx * dx + dy * dy });
        }
      }
    }

    // Evict far visible meshes (textures remain in bounded LRU cache to prevent seam thrash!)
    for (const [key, rec] of this.tiles.entries()) {
      if (!needed.has(key)) {
        this.group.remove(rec.mesh);
        rec.mat.dispose();
        this.tiles.delete(key);
      }
    }

    // Drop stale queued downloads no longer needed
    this.loadQueue = this.loadQueue.filter((q) => needed.has(q.key));

    // Load tiles right beneath the drone FIRST!
    toSpawn.sort((a, b) => a.distSq - b.distSq);
    for (const item of toSpawn) {
      this._spawnTile(item.key, item.tx, item.ty);
    }
    this._pumpQueue();
  }

  _spawnTile(key, tx, ty) {
    const b = tileBoundsLatLng(tx, ty, this.zoom);
    const nw = this.proj.toXZ(b.latN, b.lngW);
    const se = this.proj.toXZ(b.latS, b.lngE);
    const w = Math.abs(se.x - nw.x);
    const h = Math.abs(se.z - nw.z);
    const cx = (nw.x + se.x) / 2;
    const cz = (nw.z + se.z) / 2;

    const cachedTex = this.texCache.get(key);
    if (cachedTex) {
      this._touchCache(key, cachedTex);
    }

    const mat = new THREE.MeshLambertMaterial({
      map: cachedTex || this.fallbackTex,
      color: this.tintColor.clone(),
    });
    const mesh = new THREE.Mesh(this.sharedPlaneGeo, mat);
    mesh.scale.set(w + 0.5, 1, h + 0.5);
    mesh.position.set(cx, 0, cz);
    mesh.receiveShadow = true;
    this.group.add(mesh);

    this.tiles.set(key, { mesh, mat, key });

    if (!cachedTex && !this.inFlightKeys.has(key)) {
      const urlFn = TILE_PROVIDERS[this.style] || TILE_PROVIDERS.voyager;
      this.loadQueue.push({ key, url: urlFn(this.zoom, tx, ty) });
    }
  }

  _pumpQueue() {
    while (this.inFlightCount < MAX_CONCURRENT_LOADS && this.loadQueue.length > 0) {
      const next = this.loadQueue.shift();
      if (!next || !this.tiles.has(next.key) || this.texCache.has(next.key) || this.inFlightKeys.has(next.key)) {
        continue;
      }
      this.inFlightCount += 1;
      this.inFlightKeys.add(next.key);

      this.loader.load(
        next.url,
        (tex) => {
          this.inFlightCount = Math.max(0, this.inFlightCount - 1);
          this.inFlightKeys.delete(next.key);

          tex.colorSpace = THREE.SRGBColorSpace;
          const maxAniso = this.renderer?.capabilities?.getMaxAnisotropy?.() || 1;
          tex.anisotropy = Math.min(4, maxAniso);
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          this._touchCache(next.key, tex);

          const rec = this.tiles.get(next.key);
          if (rec) {
            rec.mat.map = tex;
            rec.mat.needsUpdate = true;
          }
          this._pumpQueue();
        },
        undefined,
        () => {
          this.inFlightCount = Math.max(0, this.inFlightCount - 1);
          this.inFlightKeys.delete(next.key);
          this._pumpQueue();
        }
      );
    }
  }
}
