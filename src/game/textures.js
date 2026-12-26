import * as THREE from 'three';

// Procedural illustrated Mediterranean / Madrid architectural textures
// Zero external images — instant load, rich warm-sun / cool-shadow contrast, glowing night windows!

function configureTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

// Deterministic tiny pseudo-random helper for painterly mottled grain
function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// 1. Classic Madrid Residential Facade (Austrias / La Latina / Lavapiés / Chamberí)
// Tall French balconies ("balcones madrileños"), cream cornices, arched shopfronts, eaves shadow!
export function createSpanishFacadeTextures() {
  const W = 512;
  const H = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const e = emCanvas.getContext('2d');

  // Sunlit warm stucco base (tinted per-instance for rich Madrid ochre/cream/blush variety!)
  const wallGrad = c.createLinearGradient(0, 0, 0, H);
  wallGrad.addColorStop(0, '#f7f0e4');
  wallGrad.addColorStop(0.76, '#f1e5d3');
  wallGrad.addColorStop(1, '#e3d5c0');
  c.fillStyle = wallGrad;
  c.fillRect(0, 0, W, H);

  // Subtle painterly plaster wash texture
  for (let i = 0; i < 420; i++) {
    const px = hash2(i, 1) * W;
    const py = hash2(i, 2) * H;
    const pw = 18 + hash2(i, 3) * 46;
    const ph = 8 + hash2(i, 4) * 18;
    c.fillStyle = i % 2 === 0 ? 'rgba(255, 250, 240, 0.09)' : 'rgba(138, 106, 76, 0.06)';
    c.fillRect(px, py, pw, ph);
  }

  // Crisp top cornice + deep illustrated roof-eave drop shadow (defines rooflines sharply!)
  c.fillStyle = '#fff9f0';
  c.fillRect(0, 0, W, 14);
  c.fillStyle = 'rgba(72, 54, 42, 0.34)';
  c.fillRect(0, 14, W, 12);
  c.fillStyle = 'rgba(72, 54, 42, 0.14)';
  c.fillRect(0, 26, W, 10);

  // Subtle vertical stone corner quoins / party-wall ink lines
  c.fillStyle = 'rgba(92, 72, 56, 0.22)';
  c.fillRect(0, 0, 5, H);
  c.fillRect(W - 5, 0, 5, H);
  c.fillStyle = 'rgba(255, 250, 242, 0.35)';
  c.fillRect(5, 0, 4, H);

  // Granite / limestone ground-floor plinth
  c.fillStyle = '#d9cebe';
  c.fillRect(0, 412, W, 100);
  c.fillStyle = '#fcf8f0';
  c.fillRect(0, 405, W, 8);
  c.fillStyle = 'rgba(74, 58, 46, 0.28)';
  c.fillRect(0, 413, W, 6);

  // Emissive base black
  e.fillStyle = '#000000';
  e.fillRect(0, 0, W, H);

  // 4 upper residential floors × 4 Madrid French balconies
  const cols = 4;
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const wy = 42 + r * 90;

    // Crisp horizontal floor molding + subtle shadow underneath
    c.fillStyle = 'rgba(255, 252, 245, 0.72)';
    c.fillRect(0, wy + 74, W, 4);
    c.fillStyle = 'rgba(96, 74, 58, 0.22)';
    c.fillRect(0, wy + 78, W, 4);

    for (let col = 0; col < cols; col++) {
      const wx = 34 + col * 124;
      const ww = 56;
      const wh = 66;

      // Subtle cast shadow to bottom-right of window recess (warm-sun / cool-shadow!)
      c.fillStyle = 'rgba(54, 64, 82, 0.22)';
      c.fillRect(wx + 4, wy + 4, ww + 6, wh + 6);

      // Painted timber shutters (classic muted sage, slate-blue, or warm ochre-brown)
      const shutCol = (r + col) % 3 === 0 ? '#5b7568' : '#4a6274';
      c.fillStyle = shutCol;
      c.fillRect(wx - 12, wy + 2, 11, wh - 2);
      c.fillRect(wx + ww + 1, wy + 2, 11, wh - 2);
      c.fillStyle = 'rgba(255, 255, 255, 0.14)';
      c.fillRect(wx - 10, wy + 4, 3, wh - 6);
      c.fillRect(wx + ww + 3, wy + 4, 3, wh - 6);

      // Cream stone window surround & lintel cap
      c.fillStyle = '#fcf8f0';
      c.fillRect(wx - 4, wy - 5, ww + 8, wh + 8);
      c.fillStyle = '#ede3d2';
      c.fillRect(wx - 8, wy - 8, ww + 16, 6);

      // Recessed cool-slate interior glass (airy illustrated sky-blue tint!)
      const lit = (r * 7 + col * 11) % 3 !== 0;
      const glassGrad = c.createLinearGradient(wx, wy, wx, wy + wh);
      if (lit) {
        glassGrad.addColorStop(0, '#4b6b84');
        glassGrad.addColorStop(1, '#7395ae');
      } else {
        glassGrad.addColorStop(0, '#365066');
        glassGrad.addColorStop(1, '#54728a');
      }
      c.fillStyle = glassGrad;
      c.fillRect(wx, wy, ww, wh);

      // Subtle sky reflection diagonal on window glass
      c.fillStyle = 'rgba(186, 224, 250, 0.16)';
      c.beginPath();
      c.moveTo(wx, wy + 18);
      c.lineTo(wx + 24, wy);
      c.lineTo(wx + 38, wy);
      c.lineTo(wx, wy + 34);
      c.closePath();
      c.fill();

      // White wooden French-door mullions
      c.fillStyle = '#f5efe4';
      c.fillRect(wx + ww / 2 - 2, wy, 4, wh);
      c.fillRect(wx, wy + 20, ww, 3);
      c.fillRect(wx, wy + 42, ww, 3);

      // Wrought-iron Madrid Juliet balcony rail + stone corbel slab
      c.fillStyle = '#e8dfd0';
      c.fillRect(wx - 8, wy + wh + 1, ww + 16, 6);
      c.fillStyle = 'rgba(55, 50, 48, 0.34)';
      c.fillRect(wx - 6, wy + wh + 7, ww + 12, 5);

      c.fillStyle = '#252c38';
      c.fillRect(wx - 6, wy + wh - 17, ww + 12, 3);
      c.fillRect(wx - 6, wy + wh - 2, ww + 12, 3);
      for (let bx = wx - 4; bx <= wx + ww + 4; bx += 7) {
        c.fillRect(bx, wy + wh - 16, 2, 16);
      }

      // Warm golden evening window glow
      if (lit) {
        e.fillStyle = (r + col) % 2 === 0 ? '#ffd278' : '#ffab48';
        e.fillRect(wx + 3, wy + 3, ww - 6, wh - 10);
      }
    }
  }

  // Ground-floor arched Spanish portals, cafés & striped awnings
  for (let col = 0; col < cols; col++) {
    const dx = 28 + col * 124;
    const dw = 68;

    // Arched limestone frame
    c.fillStyle = '#f3ece0';
    c.beginPath();
    c.roundRect(dx - 4, 424, dw + 8, 88, [26, 26, 0, 0]);
    c.fill();

    // Dark recessed café/portal interior
    c.fillStyle = '#2a3746';
    c.beginPath();
    c.roundRect(dx, 428, dw, 84, [22, 22, 0, 0]);
    c.fill();

    // Warm sunlit café glow hint inside
    c.fillStyle = 'rgba(255, 200, 120, 0.28)';
    c.fillRect(dx + 10, 456, dw - 20, 50);

    // Striped Mediterranean awning
    const awningCol = col % 2 === 0 ? '#c94c32' : '#2d7a64';
    c.fillStyle = awningCol;
    c.fillRect(dx - 6, 424, dw + 12, 16);
    c.fillStyle = '#fff5e4';
    for (let s = 0; s < 5; s++) {
      c.fillRect(dx - 2 + s * 16, 424, 7, 16);
    }
    c.fillStyle = 'rgba(42, 34, 30, 0.35)';
    c.fillRect(dx - 5, 440, dw + 10, 6);

    e.fillStyle = '#ffd584';
    e.fillRect(dx + 8, 448, dw - 16, 56);
  }

  return {
    map: configureTexture(colorCanvas),
    emissiveMap: configureTexture(emCanvas),
  };
}

// Cream limestone pilasters, tall arched windows, stone balustrades & stately rhythm!
export function createGrandFacadeTextures() {
  const W = 512;
  const H = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const e = emCanvas.getContext('2d');

  // Bright warm Madrid limestone base
  const grad = c.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#faf5ec');
  grad.addColorStop(0.75, '#f1e8d8');
  grad.addColorStop(1, '#dfd4c2');
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);

  // Subtle horizontal ashlar stone courses
  c.fillStyle = 'rgba(128, 112, 92, 0.12)';
  for (let y = 0; y < H; y += 22) {
    c.fillRect(0, y, W, 1.5);
  }

  // Ornate classical cornice & dentil shadow band at top
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, W, 16);
  c.fillStyle = 'rgba(72, 62, 54, 0.34)';
  c.fillRect(0, 16, W, 12);
  for (let x = 6; x < W; x += 18) {
    c.fillStyle = '#f5eee0';
    c.fillRect(x, 16, 9, 8);
  }

  // Classical vertical pilasters between bays
  for (let col = 0; col <= 4; col++) {
    const px = col === 4 ? W - 12 : col * 128;
    c.fillStyle = '#fcf8f0';
    c.fillRect(px, 28, 12, 372);
    c.fillStyle = 'rgba(92, 80, 68, 0.22)';
    c.fillRect(px + 12, 28, 4, 372);
  }

  // Rusticated stone base
  c.fillStyle = '#d8cebd';
  c.fillRect(0, 404, W, 108);
  c.fillStyle = '#fffaf0';
  c.fillRect(0, 396, W, 9);
  c.fillStyle = 'rgba(68, 58, 48, 0.28)';
  c.fillRect(0, 405, W, 6);

  e.fillStyle = '#000000';
  e.fillRect(0, 0, W, H);

  // 4 stately floors × 4 arched neoclassical windows with stone pediments
  for (let r = 0; r < 4; r++) {
    const wy = 44 + r * 88;
    c.fillStyle = '#fbf7ef';
    c.fillRect(0, wy + 70, W, 6);
    c.fillStyle = 'rgba(84, 72, 60, 0.22)';
    c.fillRect(0, wy + 76, W, 4);

    for (let col = 0; col < 4; col++) {
      const wx = 34 + col * 128;
      const ww = 60;
      const wh = 62;

      // Pediment crown on piano nobile & upper floors
      c.fillStyle = '#e7ddc9';
      c.fillRect(wx - 7, wy - 9, ww + 14, 7);
      c.fillStyle = 'rgba(65, 58, 52, 0.25)';
      c.fillRect(wx - 5, wy - 2, ww + 10, 4);

      // Arched recessed glass
      const lit = (r * 5 + col * 9 + 1) % 3 !== 0;
      c.fillStyle = '#fcf8f0';
      c.beginPath();
      c.roundRect(wx - 3, wy - 2, ww + 6, wh + 4, [16, 16, 0, 0]);
      c.fill();

      c.fillStyle = lit ? '#50728d' : '#3a556c';
      c.beginPath();
      c.roundRect(wx, wy, ww, wh, [14, 14, 0, 0]);
      c.fill();

      // Mullions
      c.fillStyle = '#f2eadc';
      c.fillRect(wx + ww / 2 - 1.5, wy + 2, 3, wh - 2);
      c.fillRect(wx, wy + 22, ww, 2.5);
      c.fillRect(wx, wy + 44, ww, 2.5);

      // Balustrade railing
      c.fillStyle = '#2d3748';
      c.fillRect(wx - 4, wy + wh - 14, ww + 8, 3);
      for (let bx = wx - 2; bx <= wx + ww + 2; bx += 8) {
        c.fillRect(bx, wy + wh - 13, 2.5, 13);
      }

      if (lit) {
        e.fillStyle = (r + col) % 2 === 0 ? '#ffe099' : '#ffbc5e';
        e.fillRect(wx + 4, wy + 6, ww - 8, wh - 14);
      }
    }
  }

  // Grand arched ground-floor colonnade
  for (let col = 0; col < 4; col++) {
    const dx = 28 + col * 128;
    const dw = 72;
    c.fillStyle = '#263445';
    c.beginPath();
    c.roundRect(dx, 420, dw, 92, [34, 34, 0, 0]);
    c.fill();
    c.strokeStyle = '#f6efe2';
    c.lineWidth = 4;
    c.stroke();

    e.fillStyle = '#ffda8e';
    e.fillRect(dx + 10, 444, dw - 20, 62);
  }

  return {
    map: configureTexture(colorCanvas),
    emissiveMap: configureTexture(emCanvas),
  };
}

// 2b. Iconic Madrid Castilian Red-Brick & Cream Trim Facade (Chamberí / Atocha / Neo-Mudéjar)
// Warm salmon-terracotta brick walls with crisp white stone corner quoins & wrought-iron balconies!
export function createMadridBrickFacadeTextures() {
  const W = 512;
  const H = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const e = emCanvas.getContext('2d');

  // Warm pale brick base (tinted per-instance to terracotta-red, salmon-brick, warm clay-ochre!)
  c.fillStyle = '#e8c4b0';
  c.fillRect(0, 0, W, H);

  // Crisp subtle brick courses
  for (let row = 0; row < 46; row++) {
    const y = row * 9;
    const off = (row % 2) * 12;
    for (let x = -12; x < W + 12; x += 24) {
      const n = hash2(x * 0.2 + row, row * 3.9);
      const v = Math.round(230 + (n - 0.5) * 26);
      c.fillStyle = `rgb(${v}, ${Math.round(v * 0.84)}, ${Math.round(v * 0.74)})`;
      c.fillRect(x + off, y, 22.5, 7.5);
    }
  }

  // Crisp cream limestone corner quoins (classic Madrid brick-and-stone contrast!)
  for (let y = 18; y < 406; y += 28) {
    const qW = (Math.floor(y / 28) % 2 === 0) ? 20 : 12;
    c.fillStyle = '#faf3e6';
    c.fillRect(0, y, qW, 22);
    c.fillRect(W - qW, y, qW, 22);
    c.fillStyle = 'rgba(72, 46, 36, 0.22)';
    c.fillRect(0, y + 22, qW, 3);
    c.fillRect(W - qW, y + 22, qW, 3);
  }

  // Cream top cornice + crisp roof eave shadow
  c.fillStyle = '#fff9f0';
  c.fillRect(0, 0, W, 16);
  c.fillStyle = 'rgba(68, 40, 30, 0.36)';
  c.fillRect(0, 16, W, 12);

  // Cream rusticated stone ground floor
  c.fillStyle = '#ede4d5';
  c.fillRect(0, 412, W, 100);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 405, W, 8);
  c.fillStyle = 'rgba(72, 46, 36, 0.26)';
  c.fillRect(0, 413, W, 5);

  e.fillStyle = '#000000';
  e.fillRect(0, 0, W, H);

  // 5 floors × 5 narrower tall Madrid balcony windows (denser rhythm than classic plaster!)
  const rows = 5;
  const cols = 5;
  for (let r = 0; r < rows; r++) {
    const wy = 36 + r * 74;
    c.fillStyle = '#fbf5e8';
    c.fillRect(0, wy + 58, W, 5);
    c.fillStyle = 'rgba(74, 44, 34, 0.22)';
    c.fillRect(0, wy + 63, W, 3);

    for (let col = 0; col < cols; col++) {
      const wx = 34 + col * 92;
      const ww = 42;
      const wh = 52;

      // Bright cream stone surround & keystone lintel
      c.fillStyle = '#fcf7ec';
      c.fillRect(wx - 5, wy - 5, ww + 10, wh + 8);
      c.fillStyle = '#ffffff';
      c.fillRect(wx - 8, wy - 8, ww + 16, 6);

      const lit = (r * 3 + col * 7) % 3 !== 0;
      c.fillStyle = lit ? '#496880' : '#31495e';
      c.fillRect(wx, wy, ww, wh);

      // White mullions
      c.fillStyle = '#f8f2e6';
      c.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
      c.fillRect(wx, wy + 18, ww, 2.5);
      c.fillRect(wx, wy + 36, ww, 2.5);

      // Dark wrought-iron Juliet balcony
      c.fillStyle = '#242c36';
      c.fillRect(wx - 5, wy + wh - 14, ww + 10, 2.5);
      c.fillRect(wx - 5, wy + wh - 1, ww + 10, 3);
      for (let bx = wx - 3; bx <= wx + ww + 3; bx += 6) {
        c.fillRect(bx, wy + wh - 13, 2, 13);
      }

      if (lit) {
        e.fillStyle = (r + col) % 2 === 0 ? '#ffd580' : '#ffb250';
        e.fillRect(wx + 3, wy + 3, ww - 6, wh - 10);
      }
    }
  }

  // Ground-floor arched stone shopfronts
  for (let col = 0; col < 4; col++) {
    const dx = 34 + col * 116;
    const dw = 68;
    c.fillStyle = '#2f3e4f';
    c.beginPath();
    c.roundRect(dx, 426, dw, 86, [24, 24, 0, 0]);
    c.fill();
    c.strokeStyle = '#faf4e8';
    c.lineWidth = 4;
    c.stroke();
    e.fillStyle = '#ffda8c';
    e.fillRect(dx + 10, 448, dw - 20, 58);
  }

  return {
    map: configureTexture(colorCanvas),
    emissiveMap: configureTexture(emCanvas),
  };
}

// 2c. Mid-Century / Modernist Madrid Balcony Terrace Facade (Argüelles / Chamartín / Salamanca Áticos)
// Horizontal cream travertine slabs, deep shaded recessed loggias & warm terracotta planters!
export function createTerraceFacadeTextures() {
  const W = 512;
  const H = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const e = emCanvas.getContext('2d');

  // Crisp sunlit travertine limestone base
  c.fillStyle = '#f8f2e7';
  c.fillRect(0, 0, W, H);

  // Subtle vertical stone panel joints
  c.fillStyle = 'rgba(130, 118, 100, 0.14)';
  for (let x = 0; x < W; x += 64) {
    c.fillRect(x, 0, 2, H);
  }

  // Top parapet cap & shadow
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, W, 16);
  c.fillStyle = 'rgba(72, 68, 64, 0.25)';
  c.fillRect(0, 16, W, 8);

  // Clean commercial ground floor
  c.fillStyle = '#dfd8cc';
  c.fillRect(0, 424, W, 88);

  e.fillStyle = '#000000';
  e.fillRect(0, 0, W, H);

  // 5 horizontal modernist terrace bands!
  for (let r = 0; r < 5; r++) {
    const fy = 34 + r * 76;

    // Wide recessed shaded balcony loggias (3 wide bays per floor!)
    for (let col = 0; col < 3; col++) {
      const bx = 22 + col * 162;
      const bw = 138;
      const bh = 46;

      // Deep shaded loggia recess
      c.fillStyle = '#6c7c8c';
      c.fillRect(bx, fy, bw, bh);

      // Sunlit sliding glass panes inside loggia
      const lit = (r * 5 + col * 4) % 3 !== 0;
      c.fillStyle = lit ? '#4c6e8a' : '#355068';
      c.fillRect(bx + 8, fy + 6, bw - 16, bh - 12);
      c.fillStyle = 'rgba(220, 240, 255, 0.22)';
      c.fillRect(bx + 16, fy + 8, 22, bh - 16);
      c.fillRect(bx + 76, fy + 8, 22, bh - 16);

      // Crisp white vertical divider mullions
      c.fillStyle = '#f4eee2';
      c.fillRect(bx + bw / 2 - 2, fy + 4, 4, bh - 8);

      // Horizontal projecting balcony parapet slab + subtle green planter boxes!
      c.fillStyle = '#fcf8f0';
      c.fillRect(bx - 4, fy + bh - 15, bw + 8, 17);
      c.fillStyle = 'rgba(64, 62, 58, 0.28)';
      c.fillRect(bx - 4, fy + bh + 2, bw + 8, 6);

      // Subtle dark rail on top of parapet
      c.fillStyle = '#475569';
      c.fillRect(bx - 3, fy + bh - 20, bw + 6, 2.5);

      // Occasional Mediterranean greenery peeking over balcony!
      if ((r + col) % 2 === 0) {
        c.fillStyle = '#4e9b45';
        c.fillRect(bx + 12, fy + bh - 21, 24, 6);
        c.fillStyle = '#6bb854';
        c.fillRect(bx + 15, fy + bh - 24, 16, 4);
      }

      if (lit) {
        e.fillStyle = (r + col) % 2 === 0 ? '#ffe4a3' : '#ffc56b';
        e.fillRect(bx + 12, fy + 8, bw - 24, bh - 24);
      }
    }

    // Continuous cream floor slab band
    c.fillStyle = '#f5eee0';
    c.fillRect(0, fy + 52, W, 12);
    c.fillStyle = 'rgba(84, 76, 68, 0.20)';
    c.fillRect(0, fy + 64, W, 4);
  }

  // Ground-floor wide glass storefronts
  for (let col = 0; col < 3; col++) {
    const dx = 24 + col * 162;
    c.fillStyle = '#33485c';
    c.fillRect(dx, 436, 134, 76);
    c.fillStyle = 'rgba(255, 224, 158, 0.3)';
    c.fillRect(dx + 8, 446, 118, 56);
    c.fillStyle = '#f6efe2';
    c.fillRect(dx + 65, 436, 4, 76);
    e.fillStyle = '#ffde96';
    e.fillRect(dx + 12, 448, 110, 54);
  }

  return {
    map: configureTexture(colorCanvas),
    emissiveMap: configureTexture(emCanvas),
  };
}

// 2d. Historic 3-Story Old Madrid Townhouse Facade (La Latina / Lavapiés / Austrias)
// Cozy warm pastel stucco, olive/terracotta timber shutters, arched wooden portals & charming awnings!
export function createTownhouseFacadeTextures() {
  const W = 512;
  const H = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const e = emCanvas.getContext('2d');

  // Sunlit light stucco (tinted per-instance to mustard-ochre, coral-salmon, blush, pale cream!)
  const grad = c.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#fcf4e4');
  grad.addColorStop(0.75, '#f6e8d2');
  grad.addColorStop(1, '#e6d6bc');
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);

  // Subtle aged stucco brushstrokes
  for (let i = 0; i < 320; i++) {
    const px = hash2(i, 7) * W;
    const py = hash2(i, 9) * H;
    c.fillStyle = i % 2 === 0 ? 'rgba(255, 252, 244, 0.12)' : 'rgba(150, 110, 74, 0.08)';
    c.fillRect(px, py, 24 + hash2(i, 11) * 44, 10 + hash2(i, 13) * 16);
  }

  // Timber eaves cornice & deep sunny overhang shadow
  c.fillStyle = '#b57b52';
  c.fillRect(0, 0, W, 14);
  c.fillStyle = 'rgba(64, 42, 28, 0.38)';
  c.fillRect(0, 14, W, 16);

  // Warm stone ground-floor base
  c.fillStyle = '#ddd1be';
  c.fillRect(0, 386, W, 126);
  c.fillStyle = '#faf4e6';
  c.fillRect(0, 378, W, 9);

  e.fillStyle = '#000000';
  e.fillRect(0, 0, W, H);

  // 3 taller cozy floors × 3 wide-spaced historic windows with colorful shutters!
  const rows = 3;
  const cols = 3;
  for (let r = 0; r < rows; r++) {
    const wy = 46 + r * 112;
    c.fillStyle = 'rgba(255, 250, 240, 0.65)';
    c.fillRect(0, wy + 86, W, 4);
    c.fillStyle = 'rgba(90, 68, 48, 0.20)';
    c.fillRect(0, wy + 90, W, 4);

    for (let col = 0; col < cols; col++) {
      const wx = 52 + col * 164;
      const ww = 76;
      const wh = 82;

      // Painted Mediterranean shutters (olive-green & coastal teal-blue!)
      const shutCol = (r + col) % 2 === 0 ? '#4e7a56' : '#4a6f82';
      c.fillStyle = shutCol;
      c.fillRect(wx - 22, wy + 2, 20, wh - 2);
      c.fillRect(wx + ww + 2, wy + 2, 20, wh - 2);
      // Shutter louvers
      c.fillStyle = 'rgba(0, 0, 0, 0.14)';
      for (let ly = wy + 8; ly < wy + wh - 6; ly += 8) {
        c.fillRect(wx - 20, ly, 16, 2);
        c.fillRect(wx + ww + 4, ly, 16, 2);
      }

      // White plaster trim
      c.fillStyle = '#fffaf0';
      c.fillRect(wx - 4, wy - 5, ww + 8, wh + 8);

      const lit = (r * 4 + col * 5) % 3 !== 0;
      c.fillStyle = lit ? '#4b6c85' : '#334d63';
      c.fillRect(wx, wy, ww, wh);

      // Mullions
      c.fillStyle = '#f8f2e6';
      c.fillRect(wx + ww / 2 - 2, wy, 4, wh);
      c.fillRect(wx, wy + 28, ww, 3);
      c.fillRect(wx, wy + 56, ww, 3);

      // Wrought-iron balcony + tiny terracotta flower pots!
      c.fillStyle = '#252c36';
      c.fillRect(wx - 8, wy + wh - 20, ww + 16, 3.5);
      c.fillRect(wx - 8, wy + wh - 2, ww + 16, 4);
      for (let bx = wx - 6; bx <= wx + ww + 6; bx += 8) {
        c.fillRect(bx, wy + wh - 19, 2.5, 18);
      }
      if ((r + col) % 2 === 0) {
        c.fillStyle = '#d45a3c';
        c.fillRect(wx + 8, wy + wh - 24, 14, 7);
        c.fillRect(wx + ww - 22, wy + wh - 24, 14, 7);
        c.fillStyle = '#4fa846';
        c.fillRect(wx + 6, wy + wh - 29, 18, 6);
        c.fillRect(wx + ww - 24, wy + wh - 29, 18, 6);
      }

      if (lit) {
        e.fillStyle = '#ffd57a';
        e.fillRect(wx + 4, wy + 4, ww - 8, wh - 12);
      }
    }
  }

  // Cozy ground-floor tavern / bakery doors with warm terracotta & ochre awnings
  for (let col = 0; col < 3; col++) {
    const dx = 44 + col * 164;
    const dw = 92;
    c.fillStyle = col === 1 ? '#6e452e' : '#2f3d4d';
    c.beginPath();
    c.roundRect(dx, 404, dw, 108, [34, 34, 0, 0]);
    c.fill();
    // Striped café awning
    c.fillStyle = col % 2 === 0 ? '#d85c38' : '#d69738';
    c.fillRect(dx - 8, 398, dw + 16, 18);
    c.fillStyle = '#fff7e8';
    for (let s = 0; s < 5; s++) c.fillRect(dx - 2 + s * 20, 398, 9, 18);
    e.fillStyle = '#ffda88';
    e.fillRect(dx + 12, 428, dw - 24, 74);
  }

  return {
    map: configureTexture(colorCanvas),
    emissiveMap: configureTexture(emCanvas),
  };
}

// 4b. Flat Sunlit Madrid Rooftop Terrace Texture ("Azotea" — pale terracotta tiles & gravel border)
export function createAzoteaRoofTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  // Sunlit cream-parapet outer border
  ctx.fillStyle = '#f5ede0';
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = 'rgba(72, 58, 46, 0.24)';
  ctx.fillRect(10, 10, S - 20, S - 20);

  // Recessed warm Spanish terrace tile deck
  ctx.fillStyle = '#dfcbb4';
  ctx.fillRect(14, 14, S - 28, S - 28);

  for (let y = 16; y < S - 16; y += 16) {
    for (let x = 16; x < S - 16; x += 16) {
      const n = hash2(x * 0.2, y * 0.3);
      const r = Math.round(220 + (n - 0.5) * 18);
      const g = Math.round(196 + (n - 0.5) * 18);
      const b = Math.round(170 + (n - 0.5) * 16);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, y, 14.5, 14.5);
    }
  }

  // Subtle central skylight / rooftop terrace detail
  ctx.fillStyle = '#82a9c4';
  ctx.fillRect(96, 96, 64, 44);
  ctx.strokeStyle = '#f7f1e5';
  ctx.lineWidth = 4;
  ctx.strokeRect(96, 96, 64, 44);

  return configureTexture(canvas);
}

// 3. Vibrant Sunlit Spanish Terracotta Clay-Tile Roof ("Tejas Españolas")
// Bright neutral-warm tile base so per-instance terracotta hues stay luminous orange-apricot (never dark crimson!)
export function createTerracottaRoofTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  // Luminous light-clay base (preserves per-instance warm terracotta/apricot/ochre tints cleanly!)
  ctx.fillStyle = '#f2dfd0';
  ctx.fillRect(0, 0, S, S);

  const courseH = 16;
  const tileW = 16;

  // Draw overlapping scalloped clay barrel tiles with bright sunlit ridges & warm clay grooves
  for (let row = 0; row < S / courseH; row++) {
    const y = row * courseH;
    for (let col = 0; col < S / tileW; col++) {
      const x = col * tileW;
      const n = hash2(col + row * 3.1, row * 7.3);

      // Subtle painterly tile-to-tile organic variation
      const rCol = Math.round(240 + (n - 0.5) * 26);
      const gCol = Math.round(218 + (n - 0.5) * 28);
      const bCol = Math.round(202 + (n - 0.5) * 26);
      ctx.fillStyle = `rgb(${rCol}, ${gCol}, ${bCol})`;
      ctx.fillRect(x, y, tileW, courseH);

      // Curved barrel highlight on sunlit side of each tile
      ctx.fillStyle = 'rgba(255, 248, 236, 0.34)';
      ctx.fillRect(x + 2, y + 1, 6, courseH - 3);

      // Warm sienna channel groove between adjacent barrel tiles
      ctx.fillStyle = 'rgba(138, 76, 46, 0.34)';
      ctx.fillRect(x + tileW - 3, y, 3, courseH);

      // Subtle rounded tile lip highlight
      ctx.fillStyle = 'rgba(255, 245, 228, 0.22)';
      ctx.fillRect(x + 3, y + courseH - 5, tileW - 7, 2);
    }

    // Crisp horizontal overlap shadow between tile courses
    ctx.fillStyle = 'rgba(124, 66, 38, 0.30)';
    ctx.fillRect(0, y + courseH - 3, S, 3);
  }

  // Sunlit ridge highlight near top + subtle eaves shadow near bottom edge
  const edgeGrad = ctx.createLinearGradient(0, 0, 0, S);
  edgeGrad.addColorStop(0, 'rgba(255, 248, 232, 0.26)');
  edgeGrad.addColorStop(0.22, 'rgba(255, 248, 232, 0)');
  edgeGrad.addColorStop(0.84, 'rgba(92, 46, 26, 0)');
  edgeGrad.addColorStop(1, 'rgba(84, 40, 22, 0.28)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, S, S);

  return configureTexture(canvas, { repeatX: 2, repeatY: 2 });
}

// 4. Cool Madrid Slate Roof ("Pizarra") — light silvery-slate base so instance tints stay airy blue-grey!
export function createSlateRoofTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c4d2e0';
  ctx.fillRect(0, 0, S, S);

  const rowH = 16;
  const tileW = 20;
  for (let row = 0; row < S / rowH; row++) {
    const y = row * rowH;
    const offset = (row % 2) * (tileW / 2);
    for (let x = -tileW; x < S + tileW; x += tileW) {
      const n = hash2(x * 0.13 + row, row * 4.7);
      const base = Math.round(190 + (n - 0.5) * 26);
      ctx.fillStyle = `rgb(${base - 8}, ${base + 2}, ${base + 14})`;
      ctx.fillRect(x + offset, y, tileW - 1, rowH - 1);
      ctx.fillStyle = 'rgba(240, 248, 255, 0.22)';
      ctx.fillRect(x + offset + 2, y + 2, tileW - 6, 3);
    }
    ctx.fillStyle = 'rgba(56, 72, 92, 0.26)';
    ctx.fillRect(0, y + rowH - 2, S, 2);
  }

  // Standing-seam zinc ribs (iconic on Madrid mansard roofs & domes!)
  for (let x = 0; x < S; x += 32) {
    ctx.fillStyle = 'rgba(242, 248, 255, 0.30)';
    ctx.fillRect(x, 0, 2, S);
    ctx.fillStyle = 'rgba(56, 72, 92, 0.24)';
    ctx.fillRect(x + 2, 0, 2, S);
  }

  return configureTexture(canvas, { repeatX: 2, repeatY: 2 });
}

// 5. Crisp Luminous Silver-Blue Curtain-Wall Glass (Cuatro Torres & Modern Business District)
export function createGlassTowerTextures() {
  const W = 256;
  const H = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const e = emCanvas.getContext('2d');

  const grad = c.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#c6e4fa');
  grad.addColorStop(0.45, '#8ec2e8');
  grad.addColorStop(1, '#689ec9');
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);

  // Subtle illustrated sky-cloud reflection bands
  c.fillStyle = 'rgba(248, 253, 255, 0.30)';
  c.beginPath();
  c.moveTo(0, 95);
  c.lineTo(W, 18);
  c.lineTo(W, 118);
  c.lineTo(0, 205);
  c.closePath();
  c.fill();

  e.fillStyle = '#000000';
  e.fillRect(0, 0, W, H);

  for (let y = 0; y < H; y += 20) {
    // Crisp architectural steel spandrel band
    c.fillStyle = '#4f7a9e';
    c.fillRect(0, y, W, 3.5);
    c.fillStyle = 'rgba(240, 250, 255, 0.38)';
    c.fillRect(0, y + 3.5, W, 2);

    for (let x = 0; x < W; x += 24) {
      c.fillStyle = 'rgba(235, 247, 255, 0.36)';
      c.fillRect(x, y, 2, 20);
      c.fillStyle = 'rgba(255, 255, 255, 0.16)';
      c.fillRect(x + 3, y + 6, 17, 11);

      if ((x * 3 + y * 5) % 11 < 4) {
        e.fillStyle = (x + y) % 2 === 0 ? '#a8e6ff' : '#ffe3a8';
        e.fillRect(x + 3, y + 6, 17, 11);
      }
    }
  }

  return {
    map: configureTexture(colorCanvas),
    emissiveMap: configureTexture(emCanvas),
  };
}

// 2b. Iconic Madrid Castilian Red-Brick & Cream Trim Facade (Chamberí / Atocha / Neo-Mudéjar)
// 6. Neoclassical Monument Limestone / Granite Texture (Palacio Real, Almudena, Puerta de Alcalá)
export function createMonumentStoneTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f2ece0';
  ctx.fillRect(0, 0, S, S);

  // Subtle ashlar stone blocks
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    const off = (row % 2) * 16;
    for (let x = -16; x < S + 16; x += 32) {
      const n = hash2(x + row, row * 2.7);
      const v = Math.round(234 + (n - 0.5) * 14);
      ctx.fillStyle = `rgb(${v}, ${v - 6}, ${v - 16})`;
      ctx.fillRect(x + off, y, 31, 15);
    }
  }

  // Classical tall arched window rhythm
  for (let r = 0; r < 2; r++) {
    const wy = 32 + r * 116;
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, wy - 14, S, 6);
    ctx.fillStyle = 'rgba(90, 82, 72, 0.22)';
    ctx.fillRect(0, wy - 8, S, 4);

    for (let col = 0; col < 4; col++) {
      const wx = 18 + col * 64;
      ctx.fillStyle = '#384c60';
      ctx.beginPath();
      ctx.roundRect(wx, wy, 28, 56, [12, 12, 0, 0]);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  return configureTexture(canvas, { repeatX: 2, repeatY: 1 });
}

// 7. Castilian Red Brick & Cream Stone Trim (Prado, Plaza Mayor, Puerta del Sol, Atocha)
export function createMonumentBrickTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c85c42';
  ctx.fillRect(0, 0, S, S);

  // Warm brick masonry
  for (let row = 0; row < 32; row++) {
    const y = row * 8;
    const off = (row % 2) * 10;
    for (let x = -10; x < S + 10; x += 20) {
      const n = hash2(x * 0.3 + row, row * 5.1);
      const rr = Math.round(196 + (n - 0.5) * 26);
      const gg = Math.round(88 + (n - 0.5) * 20);
      const bb = Math.round(64 + (n - 0.5) * 16);
      ctx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
      ctx.fillRect(x + off, y, 18.5, 6.5);
    }
  }

  // Cream stone cornices & arched Madrid balcony windows
  for (let r = 0; r < 2; r++) {
    const wy = 34 + r * 116;
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(0, wy - 14, S, 7);
    ctx.fillStyle = 'rgba(72, 34, 24, 0.28)';
    ctx.fillRect(0, wy - 7, S, 4);

    for (let col = 0; col < 4; col++) {
      const wx = 18 + col * 64;
      ctx.fillStyle = '#f8f0e2';
      ctx.fillRect(wx - 4, wy - 4, 36, 62);
      ctx.fillStyle = '#2d3f52';
      ctx.fillRect(wx, wy, 28, 54);
      ctx.fillStyle = '#f4ead8';
      ctx.fillRect(wx + 13, wy, 2, 54);
      ctx.fillRect(wx, wy + 24, 28, 2);
      // Dark wrought-iron balcony bar
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(wx - 4, wy + 44, 36, 3);
      ctx.fillRect(wx - 4, wy + 52, 36, 3);
    }
  }

  return configureTexture(canvas, { repeatX: 2, repeatY: 1 });
}

// 8. Illustrated Turquoise Mediterranean Water Texture (Retiro Pond, Casa de Campo, Madrid Río)
export function createWaterTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#3da8c9');
  g.addColorStop(0.5, '#52bdd8');
  g.addColorStop(1, '#3196b8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Soft painterly sun-glint ripples
  for (let i = 0; i < 64; i++) {
    const x = hash2(i, 10) * S;
    const y = hash2(i, 20) * S;
    const w = 14 + hash2(i, 30) * 34;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(224, 250, 255, 0.34)' : 'rgba(18, 92, 122, 0.16)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 3, 2);
    ctx.fill();
  }

  return configureTexture(canvas, { repeatX: 3, repeatY: 3 });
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
  return new THREE.CanvasTexture(c);
}

// Standing-seam Patinated Copper / Zinc Roof Texture (for Curved Barrel-Vault Roofs!)
export function createCopperVaultRoofTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  // Luminous neutral-cool metallic base (tinted per instance to verdigris-copper, zinc-blue, or warm bronze!)
  ctx.fillStyle = '#d4e2dc';
  ctx.fillRect(0, 0, S, S);

  for (let x = 0; x < S; x += 24) {
    const n = hash2(x * 0.17, 4.2);
    const v = Math.round(206 + (n - 0.5) * 24);
    ctx.fillStyle = `rgb(${v - 8}, ${v + 8}, ${v + 4})`;
    ctx.fillRect(x, 0, 22, S);
    // Crisp standing-seam rib highlight + shadow
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.fillRect(x, 0, 2.5, S);
    ctx.fillStyle = 'rgba(42, 66, 64, 0.34)';
    ctx.fillRect(x + 21.5, 0, 2.5, S);
  }
  // Subtle horizontal sheet lap seams
  for (let y = 0; y < S; y += 64) {
    ctx.fillStyle = 'rgba(48, 72, 68, 0.20)';
    ctx.fillRect(0, y, S, 2);
  }
  return configureTexture(canvas, { repeatX: 2, repeatY: 1 });
}

// Architectural Facade Generator for Styles #6 – #20 (20 total distinct illustrated Spanish facades!)
function buildArchitecturalFacade(spec) {
  const S = 384;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = S;
  colorCanvas.height = S;
  const c = colorCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = S;
  emCanvas.height = S;
  const e = emCanvas.getContext('2d');

  // 1. Base wall substrate
  const grad = c.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, spec.wallTop || '#faf3e6');
  grad.addColorStop(1, spec.wallBot || '#ece0cc');
  c.fillStyle = grad;
  c.fillRect(0, 0, S, S);

  if (spec.substrate === 'brick') {
    for (let row = 0; row < 48; row++) {
      const y = row * 8;
      const off = (row % 2) * 10;
      for (let x = -10; x < S + 10; x += 20) {
        const n = hash2(x * 0.23 + row, row * 4.1 + spec.seed);
        const d = Math.round((n - 0.5) * 26);
        c.fillStyle = `rgb(${spec.bR + d}, ${spec.bG + Math.round(d * 0.8)}, ${spec.bB + Math.round(d * 0.7)})`;
        c.fillRect(x + off, y, 18.6, 6.6);
      }
    }
  } else if (spec.substrate === 'ashlar') {
    c.fillStyle = 'rgba(110, 96, 78, 0.14)';
    for (let y = 0; y < S; y += 18) {
      c.fillRect(0, y, S, 1.5);
      const off = ((y / 18) % 2) * 24;
      for (let x = off; x < S; x += 48) c.fillRect(x, y, 1.5, 18);
    }
  } else if (spec.substrate === 'plaster') {
    for (let i = 0; i < 200; i++) {
      const px = hash2(i, 3 + spec.seed) * S;
      const py = hash2(i, 7 + spec.seed) * S;
      c.fillStyle = i % 2 === 0 ? 'rgba(255,252,245,0.10)' : 'rgba(130,100,72,0.07)';
      c.fillRect(px, py, 20 + hash2(i, 11) * 34, 8 + hash2(i, 13) * 14);
    }
  } else if (spec.substrate === 'stripes') {
    // Bold horizontal Rationalist / striped facade bands
    for (let r = 0; r < spec.rows; r++) {
      const fy = 24 + r * ((308) / spec.rows);
      c.fillStyle = spec.stripeCol || '#e0895c';
      c.fillRect(0, fy - 5, S, 14);
    }
  } else if (spec.substrate === 'grid') {
    // Contemporary concrete grid frame
    c.fillStyle = '#faf6ee';
    c.fillRect(0, 0, S, S);
  }

  // 2. Signature Wall Accents (quoins, fluted Art Deco ribs, timber corrala beams, rusticated 2-story base)
  const groundY = spec.tallBase ? 268 : 312;

  if (spec.rusticatedBase) {
    c.fillStyle = spec.baseCol || '#e8dfd0';
    c.fillRect(0, groundY, S, S - groundY);
    c.fillStyle = 'rgba(92, 82, 70, 0.22)';
    for (let y = groundY; y < S; y += 14) c.fillRect(0, y, S, 2);
  } else {
    c.fillStyle = spec.baseCol || '#dfd5c4';
    c.fillRect(0, groundY, S, S - groundY);
  }
  c.fillStyle = '#fffaf0';
  c.fillRect(0, groundY - 6, S, 7);
  c.fillStyle = 'rgba(70, 56, 44, 0.26)';
  c.fillRect(0, groundY + 1, S, 4);

  if (spec.quoins) {
    for (let y = 16; y < groundY - 6; y += 22) {
      const qW = (Math.floor(y / 22) % 2 === 0) ? 16 : 9;
      c.fillStyle = spec.quoinCol || '#f7f1e5';
      c.fillRect(0, y, qW, 17);
      c.fillRect(S - qW, y, qW, 17);
      c.fillStyle = 'rgba(55, 45, 38, 0.24)';
      c.fillRect(0, y + 17, qW, 2.5);
      c.fillRect(S - qW, y + 17, qW, 2.5);
    }
  }

  if (spec.flutedPiers) {
    const colStep = S / spec.cols;
    for (let col = 0; col <= spec.cols; col++) {
      const px = col === spec.cols ? S - 12 : col * colStep;
      c.fillStyle = '#fffaf0';
      c.fillRect(px, 14, 12, groundY - 14);
      c.fillStyle = 'rgba(84, 74, 62, 0.26)';
      c.fillRect(px + 4, 14, 2, groundY - 14);
      c.fillRect(px + 12, 14, 3, groundY - 14);
    }
  }

  if (spec.timberCorrala) {
    const colStep = S / spec.cols;
    c.fillStyle = '#6b4730';
    for (let col = 0; col <= spec.cols; col++) {
      const px = col === spec.cols ? S - 8 : col * colStep;
      c.fillRect(px, 16, 8, groundY - 16);
    }
  }

  if (spec.dadoCol) {
    // Andalusian golden-ochre lower dado stripe!
    c.fillStyle = spec.dadoCol;
    c.fillRect(0, S - 46, S, 46);
    c.fillStyle = '#fff9ee';
    c.fillRect(0, S - 49, S, 3);
  }

  // Top roof cornice + crisp eave drop shadow
  c.fillStyle = spec.corniceCol || '#fffaf0';
  c.fillRect(0, 0, S, 12);
  c.fillStyle = 'rgba(58, 44, 34, 0.34)';
  c.fillRect(0, 12, S, 10);

  e.fillStyle = '#000000';
  e.fillRect(0, 0, S, S);

  // 3. Upper-floor architectural bays (unique per style!)
  const rows = spec.rows;
  const cols = spec.cols;
  const bandH = (groundY - 26) / rows;
  const cellW = (S - 28) / cols;

  for (let r = 0; r < rows; r++) {
    const wy = 24 + r * bandH;
    const wh = Math.max(24, bandH * (spec.winHFrac || 0.72));

    // Horizontal decorative bands (Mudéjar sawtooth frieze, continuous iron veranda, Haussmann stone cornice)
    if (spec.mudejarFrieze) {
      c.fillStyle = '#f8f0e2';
      c.fillRect(0, wy + wh + 4, S, 5);
      for (let tx = 4; tx < S; tx += 12) {
        c.fillStyle = '#cf6d49';
        c.fillRect(tx, wy + wh + 5, 5, 4);
      }
    } else if (spec.timberCorrala) {
      // Exposed timber gallery walkway + vertical balusters across entire width!
      c.fillStyle = '#6b4730';
      c.fillRect(0, wy + wh - 2, S, 7);
      c.fillRect(0, wy + wh - 18, S, 3);
      for (let bx = 4; bx < S; bx += 9) c.fillRect(bx, wy + wh - 17, 2.5, 16);
    } else if (spec.haussmannBalcony && (r === 0 || r === rows - 2)) {
      c.fillStyle = '#fcf8f0';
      c.fillRect(0, wy + wh - 2, S, 7);
      c.fillStyle = '#252e3a';
      c.fillRect(0, wy + wh - 13, S, 2.5);
      for (let bx = 3; bx < S; bx += 7) c.fillRect(bx, wy + wh - 12, 2, 11);
    } else {
      c.fillStyle = 'rgba(255, 252, 246, 0.65)';
      c.fillRect(0, wy + wh + 4, S, 3);
      c.fillStyle = 'rgba(84, 68, 54, 0.18)';
      c.fillRect(0, wy + wh + 7, S, 2.5);
    }

    for (let col = 0; col < cols; col++) {
      const cx = 14 + col * cellW;
      const ww = Math.max(18, cellW * (spec.winWFrac || 0.52));
      const wx = cx + (cellW - ww) * 0.5;
      const lit = (r * 5 + col * 7 + spec.seed) % 3 !== 0;
      const glassCol = lit ? (spec.glassLit || '#4e6f88') : (spec.glassDark || '#344f66');

      if (spec.winType === 'mirador') {
        // Projecting white wooden glass bay window ("mirador madrileño")!
        const isBay = col === 1 || (cols >= 3 && col === 0 && r < rows - 1);
        if (isBay) {
          c.fillStyle = 'rgba(54, 62, 74, 0.28)';
          c.fillRect(wx - 4, wy + 2, ww + 12, wh + 6);
          c.fillStyle = '#ffffff';
          c.fillRect(wx - 7, wy - 4, ww + 14, wh + 8);
          c.fillStyle = glassCol;
          c.fillRect(wx - 3, wy, ww + 6, wh - 10);
          // Fine white mirador pane grid
          c.fillStyle = '#f8f5ee';
          c.fillRect(wx + ww * 0.33 - 1, wy, 2.5, wh - 10);
          c.fillRect(wx + ww * 0.66 - 1, wy, 2.5, wh - 10);
          c.fillRect(wx - 3, wy + (wh - 10) * 0.48, ww + 6, 2.5);
          // Decorative white lower wood panel of mirador
          c.fillStyle = '#ebe3d4';
          c.fillRect(wx - 4, wy + wh - 9, ww + 8, 10);
          if (lit) {
            e.fillStyle = '#ffe099';
            e.fillRect(wx - 1, wy + 2, ww + 2, wh - 14);
          }
          continue;
        }
      }

      if (spec.winType === 'ribbon') {
        // Sleek 1930s Rationalist rounded horizontal ribbon windows!
        const rw = cellW * 0.86;
        const rx = cx + (cellW - rw) * 0.5;
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.roundRect(rx - 3, wy - 2, rw + 6, wh + 4, 8);
        c.fill();
        c.fillStyle = glassCol;
        c.beginPath();
        c.roundRect(rx, wy, rw, wh, 6);
        c.fill();
        c.fillStyle = '#f2ece0';
        for (let m = 1; m <= 3; m++) c.fillRect(rx + (rw * m) / 4 - 1, wy, 2, wh);
        if (lit) {
          e.fillStyle = '#ffe29c';
          e.fillRect(rx + 3, wy + 3, rw - 6, wh - 6);
        }
        continue;
      }

      if (spec.winType === 'louver') {
        // Contemporary modular concrete frame + sliding warm terracotta louver shutters ("celosías")!
        const lw = cellW * 0.84;
        const lx = cx + (cellW - lw) * 0.5;
        c.fillStyle = '#5a7284';
        c.fillRect(lx, wy, lw, wh);
        c.fillStyle = glassCol;
        c.fillRect(lx + 3, wy + 3, lw - 6, wh - 6);
        // Sliding terracotta louver panel covering half the bay (alternating left/right!)
        const onRight = (r + col) % 2 === 0;
        const sx = onRight ? lx + lw * 0.48 : lx + 2;
        const sw = lw * 0.48;
        c.fillStyle = '#d96f44';
        c.fillRect(sx, wy + 2, sw, wh - 4);
        c.fillStyle = 'rgba(84, 34, 18, 0.34)';
        for (let ly = wy + 6; ly < wy + wh - 4; ly += 6) c.fillRect(sx, ly, sw, 2);
        if (lit) {
          e.fillStyle = '#ffd98a';
          e.fillRect(onRight ? lx + 5 : lx + lw * 0.52, wy + 5, lw * 0.42, wh - 10);
        }
        continue;
      }

      if (spec.winType === 'industrial') {
        // Giant arched multi-pane black-iron factory loft windows + cream stone keystone!
        c.fillStyle = '#f6efe2';
        c.beginPath();
        c.roundRect(wx - 4, wy - 4, ww + 8, wh + 6, [ww * 0.52, ww * 0.52, 0, 0]);
        c.fill();
        c.fillStyle = glassCol;
        c.beginPath();
        c.roundRect(wx, wy, ww, wh, [ww * 0.48, ww * 0.48, 0, 0]);
        c.fill();
        // Multi-pane iron grid
        c.fillStyle = '#202934';
        for (let m = 1; m <= 2; m++) c.fillRect(wx + (ww * m) / 3 - 1, wy + 4, 2, wh - 4);
        for (let m = 1; m <= 3; m++) c.fillRect(wx, wy + (wh * m) / 4 - 1, ww, 2);
        if (lit) {
          e.fillStyle = '#ffcf74';
          e.fillRect(wx + 4, wy + 8, ww - 8, wh - 12);
        }
        continue;
      }

      if (spec.winType === 'twin_arch') {
        // Neo-Mudéjar twin horseshoe arches ("ajimez")!
        const halfW = (ww - 4) * 0.5;
        for (const ox of [0, halfW + 4]) {
          c.fillStyle = '#faf3e5';
          c.beginPath();
          c.roundRect(wx + ox - 2, wy - 3, halfW + 4, wh + 5, [halfW * 0.55, halfW * 0.55, 0, 0]);
          c.fill();
          c.fillStyle = glassCol;
          c.beginPath();
          c.roundRect(wx + ox, wy, halfW, wh, [halfW * 0.5, halfW * 0.5, 0, 0]);
          c.fill();
          if (lit) {
            e.fillStyle = '#ffd278';
            e.fillRect(wx + ox + 2, wy + 5, halfW - 4, wh - 9);
          }
        }
        continue;
      }

      // Standard / Arched / Art Nouveau / Baroque / Pediment window with optional shutters & ironwork
      if (spec.shutterCol) {
        const shW = Math.max(7, ww * 0.24);
        c.fillStyle = spec.shutterCol;
        c.fillRect(wx - shW - 1, wy + 1, shW, wh - 2);
        c.fillRect(wx + ww + 1, wy + 1, shW, wh - 2);
      }

      // Frame / Lintel / Pediment / Granite cap
      c.fillStyle = spec.frameCol || '#fcf8f0';
      if (spec.winType === 'arched' || spec.winType === 'modernista') {
        c.beginPath();
        c.roundRect(wx - 4, wy - 4, ww + 8, wh + 7, [ww * 0.46, ww * 0.46, 0, 0]);
        c.fill();
      } else {
        c.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
      }

      if (spec.graniteCap) {
        c.fillStyle = '#8b929a';
        c.fillRect(wx - 7, wy - 8, ww + 14, 7);
      } else if (spec.pediment) {
        c.fillStyle = '#f4ecde';
        c.beginPath();
        c.moveTo(wx - 6, wy - 3);
        c.lineTo(wx + ww * 0.5, wy - 12);
        c.lineTo(wx + ww + 6, wy - 3);
        c.closePath();
        c.fill();
      } else if (spec.artDecoSpandrel) {
        c.fillStyle = '#b9935c';
        c.fillRect(wx - 2, wy + wh + 1, ww + 4, 8);
      }

      // Window glass
      c.fillStyle = glassCol;
      if (spec.winType === 'arched' || spec.winType === 'modernista') {
        c.beginPath();
        c.roundRect(wx, wy, ww, wh, [ww * 0.42, ww * 0.42, 0, 0]);
        c.fill();
      } else {
        c.fillRect(wx, wy, ww, wh);
      }

      // Mullions
      c.fillStyle = spec.artDecoSpandrel ? '#cfa96e' : '#f6f0e4';
      c.fillRect(wx + ww * 0.5 - 1, wy + 2, 2, wh - 2);
      c.fillRect(wx, wy + wh * 0.36, ww, 2);
      if (wh > 40) c.fillRect(wx, wy + wh * 0.68, ww, 2);

      // Balconies / Balustrades / Flower pots
      if (spec.balcony === 'iron') {
        c.fillStyle = spec.winType === 'modernista' ? '#2c5a5c' : '#232b36';
        c.fillRect(wx - 4, wy + wh - 12, ww + 8, 2.5);
        c.fillRect(wx - 4, wy + wh - 1, ww + 8, 3);
        for (let bx = wx - 2; bx <= wx + ww + 2; bx += 6) c.fillRect(bx, wy + wh - 11, 1.8, 11);
      } else if (spec.balcony === 'stone') {
        c.fillStyle = '#f7f1e5';
        c.fillRect(wx - 5, wy + wh - 11, ww + 10, 12);
        c.fillStyle = 'rgba(84, 72, 60, 0.28)';
        for (let bx = wx - 2; bx <= wx + ww + 2; bx += 7) c.fillRect(bx, wy + wh - 9, 3, 8);
      }

      if (spec.flowerPots && (r + col) % 2 === 0) {
        c.fillStyle = '#d45a3c';
        c.fillRect(wx + 4, wy + wh - 16, 9, 5);
        c.fillStyle = spec.bougainvillea ? '#d9468f' : '#4fa846';
        c.fillRect(wx + 2, wy + wh - 20, 13, 5);
      }

      if (lit) {
        e.fillStyle = (r + col) % 2 === 0 ? '#ffd884' : '#ffb858';
        e.fillRect(wx + 3, wy + 4, ww - 6, wh - 10);
      }
    }

    // Continuous full-width black wrought-iron veranda gallery wrapping every floor!
    if (spec.continuousVeranda) {
      c.fillStyle = '#ebe3d4';
      c.fillRect(0, wy + wh - 1, S, 5);
      c.fillStyle = '#1f2833';
      c.fillRect(0, wy + wh - 14, S, 2.5);
      for (let bx = 3; bx < S; bx += 6) c.fillRect(bx, wy + wh - 13, 1.8, 13);
    }
  }

  // 4. Ground-floor portals / colonnades / storefronts
  const gCols = Math.min(4, Math.max(2, cols));
  const gStep = (S - 24) / gCols;
  for (let col = 0; col < gCols; col++) {
    const dw = gStep * 0.64;
    const dx = 12 + col * gStep + (gStep - dw) * 0.5;
    const dh = S - groundY - 10;
    c.fillStyle = spec.portalCol || '#2b3948';
    c.beginPath();
    c.roundRect(dx, groundY + 10, dw, dh, spec.squarePortal ? 2 : [dw * 0.42, dw * 0.42, 0, 0]);
    c.fill();
    c.strokeStyle = '#f8f2e6';
    c.lineWidth = 3;
    c.stroke();

    if (spec.awningCol) {
      c.fillStyle = col % 2 === 0 ? spec.awningCol : (spec.awningAlt || '#347c64');
      c.fillRect(dx - 4, groundY + 8, dw + 8, 12);
      c.fillStyle = '#fff6e6';
      for (let sx = dx - 1; sx < dx + dw + 2; sx += 11) c.fillRect(sx, groundY + 8, 5, 12);
    }
    e.fillStyle = '#ffda88';
    e.fillRect(dx + 6, groundY + 22, dw - 12, Math.max(16, dh - 18));
  }

  return {
    map: configureTexture(colorCanvas),
    emissiveMap: configureTexture(emCanvas),
  };
}

// All 20 Illustrated Spanish Architectural Facade Styles (5 bespoke + 15 crafted Spanish variations)
export function createAllFacadeStyleTextures() {
  return {
    // Original 5 flagship facades
    classic: createSpanishFacadeTextures(),
    grand: createGrandFacadeTextures(),
    brick: createMadridBrickFacadeTextures(),
    terrace: createTerraceFacadeTextures(),
    townhouse: createTownhouseFacadeTextures(),

    // 15 NEW distinct Spanish architectural facades (20 in total!)
    mudejar: buildArchitecturalFacade({
      seed: 1, substrate: 'brick', bR: 222, bG: 144, bB: 108,
      rows: 4, cols: 4, winType: 'twin_arch', mudejarFrieze: true, quoins: true,
      baseCol: '#e4d5c0', corniceCol: '#faf2e4',
    }),
    mirador: buildArchitecturalFacade({
      seed: 2, substrate: 'plaster', wallTop: '#fae8d4', wallBot: '#edd5bd',
      rows: 4, cols: 3, winType: 'mirador', winWFrac: 0.56, balcony: 'iron',
      awningCol: '#c94c32', awningAlt: '#3b7a62',
    }),
    artdeco: buildArchitecturalFacade({
      seed: 3, substrate: 'ashlar', wallTop: '#fbf6ec', wallBot: '#e8decb',
      rows: 6, cols: 4, winType: 'rect', winWFrac: 0.44, winHFrac: 0.68,
      flutedPiers: true, artDecoSpandrel: true, squarePortal: true, baseCol: '#d6ccb9',
    }),
    baroque: buildArchitecturalFacade({
      seed: 4, substrate: 'plaster', wallTop: '#f8dfaa', wallBot: '#e8c78a',
      rows: 4, cols: 4, winType: 'rect', winWFrac: 0.46, graniteCap: true,
      quoins: true, quoinCol: '#9ea5ad', balcony: 'iron', baseCol: '#adb4bc',
    }),
    corrala: buildArchitecturalFacade({
      seed: 5, substrate: 'plaster', wallTop: '#fbf4e4', wallBot: '#eee1c8',
      rows: 3, cols: 4, winType: 'rect', winWFrac: 0.48, timberCorrala: true,
      flowerPots: true, awningCol: '#d6623a', baseCol: '#d9cbb5',
    }),
    modernista: buildArchitecturalFacade({
      seed: 6, substrate: 'plaster', wallTop: '#fcf5ec', wallBot: '#eedfd2',
      rows: 4, cols: 3, winType: 'modernista', winWFrac: 0.54, balcony: 'iron',
      corniceCol: '#fffdf8', glassLit: '#4b788e',
    }),
    pastel_coral: buildArchitecturalFacade({
      seed: 7, substrate: 'plaster', wallTop: '#f8cfc0', wallBot: '#ebb9a8',
      rows: 4, cols: 5, winType: 'rect', winWFrac: 0.46, shutterCol: '#f7f1e5',
      balcony: 'iron', baseCol: '#f4ede0', tallBase: false,
    }),
    rationalist: buildArchitecturalFacade({
      seed: 8, substrate: 'stripes', wallTop: '#fcf7ee', wallBot: '#f3ebdd',
      stripeCol: '#df8054', rows: 5, cols: 2, winType: 'ribbon', winHFrac: 0.54,
      squarePortal: true, baseCol: '#e4ddd0',
    }),
    salamanca_brick: buildArchitecturalFacade({
      seed: 9, substrate: 'brick', bR: 234, bG: 186, bB: 124,
      rows: 4, cols: 4, winType: 'rect', winWFrac: 0.48, pediment: true,
      balcony: 'iron', rusticatedBase: true, tallBase: true, baseCol: '#f2eadb',
    }),
    veranda: buildArchitecturalFacade({
      seed: 10, substrate: 'ashlar', wallTop: '#f8f2e6', wallBot: '#eae0ce',
      rows: 4, cols: 4, winType: 'rect', winWFrac: 0.50, shutterCol: '#3b6b52',
      continuousVeranda: true, baseCol: '#ded5c4',
    }),
    andaluz_white: buildArchitecturalFacade({
      seed: 11, substrate: 'plaster', wallTop: '#ffffff', wallBot: '#f8f5ee',
      rows: 3, cols: 4, winType: 'arched', winWFrac: 0.48, shutterCol: '#3f7ca6',
      balcony: 'iron', flowerPots: true, bougainvillea: true, dadoCol: '#e3a84f',
      baseCol: '#f7f4ec',
    }),
    industrial_loft: buildArchitecturalFacade({
      seed: 12, substrate: 'brick', bR: 214, bG: 132, bB: 102,
      rows: 3, cols: 4, winType: 'industrial', winWFrac: 0.64, winHFrac: 0.78,
      baseCol: '#c9b7a2', corniceCol: '#e8dfd0',
    }),
    stone_palacete: buildArchitecturalFacade({
      seed: 13, substrate: 'ashlar', wallTop: '#f7e6c4', wallBot: '#e8d0a4',
      rows: 3, cols: 3, winType: 'arched', winWFrac: 0.54, winHFrac: 0.76,
      balcony: 'stone', pediment: true, quoins: true, quoinCol: '#fff8ea', baseCol: '#dfc99e',
    }),
    chevron_terracotta: buildArchitecturalFacade({
      seed: 14, substrate: 'grid', wallTop: '#faf6ee', wallBot: '#f0e9dc',
      rows: 5, cols: 4, winType: 'louver', winHFrac: 0.74, squarePortal: true,
      baseCol: '#e2dbd0',
    }),
    haussmann_sage: buildArchitecturalFacade({
      seed: 15, substrate: 'ashlar', wallTop: '#fcf8ef', wallBot: '#eee6d6',
      rows: 5, cols: 4, winType: 'rect', winWFrac: 0.46, shutterCol: '#567862',
      haussmannBalcony: true, rusticatedBase: true, baseCol: '#e5ddd0',
    }),
  };
}
