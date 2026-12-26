import * as THREE from 'three';

// Procedural crisp canvas textures for charming Spanish toy-city architecture
// Zero external images — instant load, warm windows light up at dusk/night!

export function createSpanishFacadeTextures() {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = 256;
  emCanvas.height = 256;
  const e = emCanvas.getContext('2d');

  // Warm light plaster wall base (tinted per instance color in InstancedMesh!)
  c.fillStyle = '#f3ece0';
  c.fillRect(0, 0, 256, 256);

  // Subtle horizontal floor moldings & stone base plinth
  c.fillStyle = '#dfd5c3';
  c.fillRect(0, 212, 256, 44);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, 256, 8);
  c.fillStyle = '#cbbba4';
  c.fillRect(0, 208, 256, 5);

  // Emissive base black
  e.fillStyle = '#000000';
  e.fillRect(0, 0, 256, 256);

  // 4 floors x 4 Spanish balcony windows with shutters & wrought-iron rails
  const cols = 4;
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const wy = 20 + r * 46;
    // Floor cornice stripe
    c.fillStyle = 'rgba(130, 108, 86, 0.22)';
    c.fillRect(0, wy + 36, 256, 3);

    for (let col = 0; col < cols; col++) {
      const wx = 16 + col * 60;
      const ww = 30;
      const wh = 30;

      // Wooden shutters flanking window
      c.fillStyle = '#476572';
      c.fillRect(wx - 7, wy, 6, wh);
      c.fillRect(wx + ww + 1, wy, 6, wh);

      // Window stone frame
      c.fillStyle = '#fcfaf5';
      c.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      // Glass interior
      const lit = (r * 7 + col * 11) % 3 !== 0;
      c.fillStyle = lit ? '#466178' : '#2f4356';
      c.fillRect(wx, wy, ww, wh);

      // Mullion cross
      c.fillStyle = '#efe7da';
      c.fillRect(wx + ww / 2 - 1, wy, 2, wh);
      c.fillRect(wx, wy + wh / 2 - 1, ww, 2);

      // Wrought-iron mini balcony rail
      c.fillStyle = '#252c36';
      c.fillRect(wx - 3, wy + wh - 6, ww + 6, 2);
      c.fillRect(wx - 3, wy + wh, ww + 6, 3);

      // Warm golden interior glow for night/sunset emissive map
      if (lit) {
        e.fillStyle = (r + col) % 2 === 0 ? '#ffcf70' : '#ffaa45';
        e.fillRect(wx + 1, wy + 1, ww - 2, wh - 3);
      }
    }
  }

  // Ground-floor arched Spanish café / shopfront doors
  for (let col = 0; col < 4; col++) {
    const dx = 14 + col * 60;
    c.fillStyle = '#3a4b5c';
    c.beginPath();
    c.roundRect(dx, 218, 34, 38, [12, 12, 0, 0]);
    c.fill();
    // Striped terracotta/cream café awning
    c.fillStyle = col % 2 === 0 ? '#c84b31' : '#2d7d6f';
    c.fillRect(dx - 3, 215, 40, 8);
    c.fillStyle = '#fff5e4';
    for (let s = 0; s < 4; s++) c.fillRect(dx - 1 + s * 10, 215, 4, 8);

    e.fillStyle = '#ffd68a';
    e.fillRect(dx + 4, 224, 26, 28);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;

  return { map, emissiveMap };
}

export function createTerracottaRoofTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c45b38';
  ctx.fillRect(0, 0, 128, 128);

  // Scalloped clay tile courses (tejas españolas)
  for (let y = 0; y < 128; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? '#b64f2e' : '#cf6742';
    ctx.fillRect(0, y, 128, 14);
    ctx.fillStyle = 'rgba(55, 20, 10, 0.25)';
    ctx.fillRect(0, y + 13, 128, 3);
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = 'rgba(255, 215, 180, 0.14)';
      ctx.fillRect(x + 2, y + 2, 6, 10);
      ctx.fillStyle = 'rgba(65, 22, 10, 0.22)';
      ctx.fillRect(x + 14, y, 2, 14);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createGlassTowerTextures() {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 128;
  colorCanvas.height = 256;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = 128;
  emCanvas.height = 256;
  const e = emCanvas.getContext('2d');

  const grad = c.createLinearGradient(0, 0, 128, 256);
  grad.addColorStop(0, '#5a94c2');
  grad.addColorStop(0.5, '#3b73a5');
  grad.addColorStop(1, '#2a5680');
  c.fillStyle = grad;
  c.fillRect(0, 0, 128, 256);

  e.fillStyle = '#000000';
  e.fillRect(0, 0, 128, 256);

  for (let y = 0; y < 256; y += 16) {
    c.fillStyle = '#1b3550';
    c.fillRect(0, y, 128, 3);
    for (let x = 0; x < 128; x += 16) {
      c.fillStyle = 'rgba(255,255,255,0.12)';
      c.fillRect(x + 2, y + 4, 12, 10);
      if ((x * 3 + y * 5) % 7 < 3) {
        e.fillStyle = '#9be2ff';
        e.fillRect(x + 2, y + 4, 12, 9);
      }
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;

  return { map, emissiveMap };
}

export function createShadowBlobTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(8, 12, 22, 0.58)');
  g.addColorStop(0.5, 'rgba(8, 12, 22, 0.28)');
  g.addColorStop(1, 'rgba(8, 12, 22, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}
