import spainSvg from '../data/spainSvgPaths.json';
import { AUTONOMOUS_COMMUNITIES } from '../data/landmarks.js';
import {
  getDiscoveredLandmarks,
  getMasteredProvinces,
  getRegionalStamps,
  getUnlockedProvinces,
} from '../state/storage.js';
import { t } from '../i18n.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

export class SpainMapView {
  constructor({ svgHost, tooltipEl, regionListEl, cities, onSelectUnlocked, onSelectLocked }) {
    this.svgHost = svgHost;
    this.tooltipEl = tooltipEl;
    this.regionListEl = regionListEl;
    this.cities = cities;
    this.cityById = new Map(cities.map((c) => [c.id, c]));
    this.onSelectUnlocked = onSelectUnlocked;
    this.onSelectLocked = onSelectLocked;

    this.selectedCityId = 'madrid';
    this.unlockAllMode = false;
    this.hoveredRegionId = null;

    this.provincePaths = new Map();
    this.regionOutlines = new Map();
    this._buildSvg();
  }

  setUnlockAllMode(flag) {
    this.unlockAllMode = Boolean(flag);
    this.refresh();
  }

  setSelectedCity(cityId) {
    this.selectedCityId = cityId;
    this.refresh();
  }

  _buildSvg() {
    this.svgHost.innerHTML = '';
    const svg = el('svg', {
      viewBox: spainSvg.viewBox,
      class: 'spain-svg',
      role: 'img',
      'aria-label': 'Interactive map of Spain with 50 provinces plus Ceuta and Melilla',
    });

    // Subtle inset frame for Islas Canarias
    const cb = spainSvg.canaryBox;
    const canaryGroup = el('g', { class: 'canary-inset' });
    canaryGroup.appendChild(
      el('rect', {
        x: cb.x,
        y: cb.y,
        width: cb.width,
        height: cb.height,
        rx: 10,
        class: 'canary-box',
      })
    );
    const canaryLabel = el('text', {
      x: cb.x + 12,
      y: cb.y + 18,
      class: 'map-inset-label',
    });
    canaryLabel.textContent = t('canaryLabel');
    this.canaryLabelEl = canaryLabel;
    canaryGroup.appendChild(canaryLabel);
    svg.appendChild(canaryGroup);

    // Subtle sea compass rose watermark
    const compass = el('text', { x: 740, y: 530, class: 'map-watermark' });
    compass.textContent = t('mapWatermark');
    this.watermarkEl = compass;
    svg.appendChild(compass);

    // Layer 1: Clickable Province Shapes
    const provLayer = el('g', { class: 'provinces-layer' });
    for (const [id, geo] of Object.entries(spainSvg.provinces)) {
      const city = this.cityById.get(id);
      if (!city) continue;

      const g = el('g', { class: 'province-group', 'data-id': id });
      const path = el('path', {
        d: geo.d,
        class: 'province-path',
        'data-id': id,
      });
      g.appendChild(path);

      // Enlarged clickable hit halo + visible dot for tiny autonomous cities Ceuta & Melilla
      if (geo.isTiny) {
        const halo = el('circle', {
          cx: geo.cx,
          cy: geo.cy,
          r: 13,
          class: 'tiny-city-halo',
        });
        const dot = el('circle', {
          cx: geo.cx,
          cy: geo.cy,
          r: 5.5,
          class: 'tiny-city-dot',
        });
        const lbl = el('text', {
          x: geo.cx,
          y: geo.cy + 21,
          class: 'tiny-city-label',
        });
        lbl.textContent = city.name;
        g.appendChild(halo);
        g.appendChild(dot);
        g.appendChild(lbl);
      }

      // Event handlers
      g.addEventListener('mouseenter', (ev) => this._onHover(id, ev));
      g.addEventListener('mousemove', (ev) => this._moveTooltip(ev));
      g.addEventListener('mouseleave', () => this._hideTooltip());
      g.addEventListener('click', () => this._onClickProvince(id));

      provLayer.appendChild(g);
      this.provincePaths.set(id, { g, path, geo, city });
    }
    svg.appendChild(provLayer);

    // Layer 2: Autonomous Community hover highlight outlines
    const regionLayer = el('g', { class: 'regions-outline-layer', 'pointer-events': 'none' });
    for (const [rid, rgeo] of Object.entries(spainSvg.regions)) {
      const rpath = el('path', {
        d: rgeo.d,
        class: 'region-outline',
        'data-region': rid,
      });
      regionLayer.appendChild(rpath);
      this.regionOutlines.set(rid, rpath);
    }
    svg.appendChild(regionLayer);

    // Layer 3: Selected capital pulsing pin + mastered stars
    this.markersLayer = el('g', { class: 'markers-layer', 'pointer-events': 'none' });
    svg.appendChild(this.markersLayer);

    this.svgHost.appendChild(svg);
    this.svg = svg;
  }

  _isAccessible(id) {
    if (this.unlockAllMode) return true;
    return getUnlockedProvinces().includes(id);
  }

  _onClickProvince(id) {
    const city = this.cityById.get(id);
    if (!city) return;
    if (this._isAccessible(id)) {
      this.selectedCityId = id;
      this.refresh();
      this.onSelectUnlocked?.(city);
    } else {
      this.onSelectLocked?.(city);
    }
  }

  _onHover(id, ev) {
    const city = this.cityById.get(id);
    if (!city || !this.tooltipEl) return;

    const unlocked = getUnlockedProvinces().includes(id);
    const accessible = this.unlockAllMode || unlocked;
    const mastered = getMasteredProvinces().includes(id);
    const discCount = getDiscoveredLandmarks(id).length;

    if (!accessible) {
      // Do NOT spoil the exact locked province name so the geography unlock challenge stays educational!
      this.tooltipEl.innerHTML = `
        <div class="tt-title">${t('ttLockedTitle')}</div>
        <div class="tt-sub">${city.region}</div>
        <div class="tt-hint">${t('ttLockedHint')}</div>
      `;
    } else {
      const statusBadge = mastered
        ? `<span class="tt-badge mastered">${t('ttMastered')}</span>`
        : unlocked
          ? `<span class="tt-badge unlocked">${t('ttUnlocked')}</span>`
          : `<span class="tt-badge free">${t('ttFreeMode')}</span>`;
      const capLine = city.capitalDiffers
        ? t('ttCapitalLine', { name: city.name, province: city.province })
        : `${city.name} (${city.province})`;
      this.tooltipEl.innerHTML = `
        <div class="tt-title">${capLine} ${statusBadge}</div>
        <div class="tt-sub">${city.region}</div>
        <div class="tt-hint">${t('ttDiscoveredHint', { count: discCount })}</div>
      `;
    }

    this.tooltipEl.classList.remove('hidden');
    this._moveTooltip(ev);
  }

  _moveTooltip(ev) {
    if (!this.tooltipEl) return;
    const pad = 14;
    const rect = this.svgHost.getBoundingClientRect();
    let x = ev.clientX - rect.left + pad;
    let y = ev.clientY - rect.top + pad;
    if (x + 230 > rect.width) x = ev.clientX - rect.left - 235;
    if (y + 90 > rect.height) y = ev.clientY - rect.top - 95;
    this.tooltipEl.style.left = `${Math.max(8, x)}px`;
    this.tooltipEl.style.top = `${Math.max(8, y)}px`;
  }

  _hideTooltip() {
    this.tooltipEl?.classList.add('hidden');
  }

  highlightRegion(regionId) {
    this.hoveredRegionId = regionId;
    for (const [rid, path] of this.regionOutlines.entries()) {
      path.classList.toggle('active', rid === regionId);
    }
  }

  refresh() {
    if (this.canaryLabelEl) this.canaryLabelEl.textContent = t('canaryLabel');
    if (this.watermarkEl) this.watermarkEl.textContent = t('mapWatermark');
    const unlockedSet = new Set(getUnlockedProvinces());
    const masteredSet = new Set(getMasteredProvinces());
    const regionalStampsSet = new Set(getRegionalStamps());

    this.markersLayer.innerHTML = '';

    for (const [id, rec] of this.provincePaths.entries()) {
      const isUnlocked = unlockedSet.has(id);
      const isAccessible = this.unlockAllMode || isUnlocked;
      const isMastered = masteredSet.has(id);
      const isSelected = id === this.selectedCityId;

      rec.g.classList.toggle('is-locked', !isAccessible);
      rec.g.classList.toggle('is-unlocked', isAccessible && !isMastered);
      rec.g.classList.toggle('is-mastered', isMastered);
      rec.g.classList.toggle('is-selected', isSelected);

      if (isMastered && !rec.geo.isTiny) {
        const star = el('text', {
          x: rec.geo.cx,
          y: rec.geo.cy + 4,
          class: 'mastered-star',
        });
        star.textContent = '★';
        this.markersLayer.appendChild(star);
      }

      if (isSelected) {
        const pulse = el('circle', {
          cx: rec.geo.cx,
          cy: rec.geo.cy,
          r: 8,
          class: 'selected-pin-pulse',
        });
        const pin = el('circle', {
          cx: rec.geo.cx,
          cy: rec.geo.cy,
          r: 4.5,
          class: 'selected-pin-dot',
        });
        this.markersLayer.appendChild(pulse);
        this.markersLayer.appendChild(pin);
      }
    }

    // Update Regional Passport progress list
    if (this.regionListEl) {
      this.regionListEl.innerHTML = '';
      for (const ac of AUTONOMOUS_COMMUNITIES) {
        const total = ac.provinces.length;
        const unlCount = ac.provinces.filter((pid) => unlockedSet.has(pid)).length;
        const mastCount = ac.provinces.filter((pid) => masteredSet.has(pid)).length;
        const stamped = regionalStampsSet.has(ac.id);
        const pct = Math.round(((unlCount * 0.45 + mastCount * 0.55) / total) * 100);

        const row = document.createElement('div');
        row.className = `region-row ${stamped ? 'stamped' : ''}`;
        row.innerHTML = `
          <div class="region-row-top">
            <span class="region-name">${ac.badge} ${ac.shortName}</span>
            <span class="region-meta">${stamped ? t('regionStamped') : `${unlCount}/${total} 🔓 · ${mastCount}/${total} ★`}</span>
          </div>
          <div class="region-bar"><div class="region-bar-fill" style="width:${pct}%"></div></div>
        `;
        row.addEventListener('mouseenter', () => this.highlightRegion(ac.id));
        row.addEventListener('mouseleave', () => this.highlightRegion(null));
        row.addEventListener('click', () => {
          // Click a region in the sidebar to jump to its first unlocked or locked province!
          const targetId =
            ac.provinces.find((pid) => !this._isAccessible(pid)) ||
            ac.provinces[0];
          if (targetId) this._onClickProvince(targetId);
        });
        this.regionListEl.appendChild(row);
      }
    }
  }
}
