import { AUTONOMOUS_COMMUNITIES } from '../data/landmarks.js';

export const STORAGE_KEYS = {
  TOKEN: 'volovo_cesium_token',
  UNLOCKED: 'volovo_unlocked_provinces',
  MASTERED: 'volovo_mastered_provinces',
  REGIONAL_STAMPS: 'volovo_regional_stamps',
  DISCOVERED: 'volovo_discovered_landmarks',
  POSTCARDS: 'volovo_postcards',
  CITY_STAMPS: 'volovo_city_stamps',
  CITY_DELIVERIES: 'volovo_city_deliveries',
  PROFILE: 'volovo_profile',
  SETTINGS: 'volovo_settings',
  POI_PREFIX: 'volovo_pois_',
  GHOST_PREFIX: 'volovo_ghost_',
};

export const UPGRADE_CATALOG = [
  {
    key: 'battery',
    name: 'LiPo Battery Pack',
    icon: '🔋',
    maxLevel: 5,
    costs: [0, 70, 140, 240, 380],
    desc: '+15% effective capacity & slower battery drain per level.',
    effectLabel: (lv) => `+${(lv - 1) * 15}% flight endurance`,
  },
  {
    key: 'charger',
    name: 'Fast-Charge Circuit',
    icon: '⚡',
    maxLevel: 5,
    costs: [0, 60, 125, 220, 350],
    desc: 'Faster cyan pad charging & bigger restaurant top-up (+20% → +40%).',
    effectLabel: (lv) => `+${20 + (lv - 1) * 5}% pickup top-up · ${(1 + (lv - 1) * 0.2).toFixed(1)}× pad speed`,
  },
  {
    key: 'gimbal',
    name: 'Shock-Absorb Gimbal',
    icon: '🛡️',
    maxLevel: 5,
    costs: [0, 65, 135, 230, 360],
    desc: 'Cushions bumps & tilts to protect Cargo Integrity %.',
    effectLabel: (lv) => `-${(lv - 1) * 15}% cargo damage`,
  },
  {
    key: 'motors',
    name: 'Brushless Motors',
    icon: '🌀',
    maxLevel: 5,
    costs: [0, 80, 160, 270, 420],
    desc: 'Boosts cruising speed, responsiveness, and climb rate.',
    effectLabel: (lv) => `+${(lv - 1) * 7}% speed & climb`,
  },
  {
    key: 'stabilizer',
    name: 'Wind Stabilizer',
    icon: '🧭',
    maxLevel: 3,
    costs: [0, 95, 220],
    desc: 'Active IMU gyro compensation reduces real-world wind drift.',
    effectLabel: (lv) => `-${(lv - 1) * 35}% lateral wind drift`,
  },
];

export const COSMETIC_FRAMES = [
  { id: 'matte', name: 'Urban Matte Slate', color: '#1f2937', accent: '#38bdf8', unlockedByDefault: true },
  { id: 'carbon', name: 'Carbon Stealth', color: '#111827', accent: '#22d3ee', reqText: '10 deliveries or €500 earned' },
  { id: 'gold', name: 'Royal Gold Edition', color: '#d4af37', accent: '#fef08a', reqText: '10 deliveries or €500 earned' },
];

export const LED_THEMES = [
  { id: 'classic', name: 'Aviation (Red/Green)', front: [1.0, 0.15, 0.15], back: [0.1, 0.95, 0.35], hex: '#ef4444', unlockedByDefault: true },
  { id: 'cyan', name: 'Cyber Cyan', front: [0.1, 0.9, 1.0], back: [0.35, 0.5, 1.0], hex: '#22d3ee', reqText: '10 deliveries or €500 earned' },
  { id: 'magenta', name: 'Neon Magenta', front: [1.0, 0.15, 0.75], back: [0.65, 0.25, 1.0], hex: '#ec4899', reqText: '10 deliveries or €500 earned' },
  { id: 'solar', name: 'Solar Gold', front: [1.0, 0.78, 0.1], back: [1.0, 0.42, 0.1], hex: '#f59e0b', reqText: '10 deliveries or €500 earned' },
];

const DEFAULT_PROFILE = {
  earnings: 0,
  totalEarned: 0,
  deliveriesCompleted: 0,
  upgrades: {
    battery: 1,
    charger: 1,
    gimbal: 1,
    motors: 1,
    stabilizer: 1,
  },
  cosmeticFrame: 'matte',
  ledColor: 'classic',
};

const DEFAULT_SETTINGS = {
  lang: '', // '' -> auto-detect browser ('es' | 'en')
  difficulty: 'easy', // easy | medium | hard
  gameMode: 'delivery', // delivery | free
  timeOfDay: 'live', // live | day | sunset | night
  mapStyle: 'voyager', // Game Map only
  useLiveWind: true,
  freeFlightInfiniteBattery: true,
  unlockAllMode: false,
  controlMode: 'auto', // auto | touch | keys
  muted: false,
  cameraView: 'far', // far | close | fpv
  showGhost: true,
  mobileLowRes: true,
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return structuredClone(fallback);
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getCesiumToken() {
  try {
    return (localStorage.getItem(STORAGE_KEYS.TOKEN) || '').trim();
  } catch {
    return '';
  }
}

export function setCesiumToken(token) {
  try {
    const cleaned = (token || '').trim();
    if (cleaned) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, cleaned);
    } else {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
    }
  } catch {
    // ignore storage failures
  }
}

export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...safeRead(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS) };
}

export function updateSettings(patch) {
  const next = { ...getSettings(), ...patch };
  safeWrite(STORAGE_KEYS.SETTINGS, next);
  return next;
}

export function getProfile() {
  const saved = safeRead(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
  return {
    ...DEFAULT_PROFILE,
    ...saved,
    upgrades: { ...DEFAULT_PROFILE.upgrades, ...(saved.upgrades || {}) },
  };
}

export function saveProfile(profile) {
  safeWrite(STORAGE_KEYS.PROFILE, profile);
  return profile;
}

export function addEarnings(amount, { countDelivery = false } = {}) {
  const p = getProfile();
  const delta = Math.round(amount);
  p.earnings = Math.max(0, p.earnings + delta);
  if (delta > 0) p.totalEarned += delta;
  if (countDelivery) p.deliveriesCompleted += 1;
  saveProfile(p);
  return p;
}

export function areCosmeticsUnlocked(profile = getProfile()) {
  return profile.deliveriesCompleted >= 10 || profile.totalEarned >= 500;
}

export function getDroneStats(profile = getProfile()) {
  const u = profile.upgrades;
  return {
    batteryDrainMult: 1 / (1 + (u.battery - 1) * 0.15),
    chargeSpeedMult: 1 + (u.charger - 1) * 0.2,
    pickupTopUpPct: 20 + (u.charger - 1) * 5,
    cargoDamageMult: Math.max(0.35, 1 - (u.gimbal - 1) * 0.15),
    motorBoostMult: 1 + (u.motors - 1) * 0.07,
    windDriftMult: Math.max(0.25, 1 - (u.stabilizer - 1) * 0.35),
  };
}

export function purchaseUpgrade(key) {
  const item = UPGRADE_CATALOG.find((c) => c.key === key);
  if (!item) return { ok: false, reason: 'Unknown upgrade' };
  const p = getProfile();
  const curLv = p.upgrades[key] || 1;
  if (curLv >= item.maxLevel) return { ok: false, reason: 'Max level reached' };
  const cost = item.costs[curLv];
  if (p.earnings < cost) return { ok: false, reason: 'Not enough €' };
  p.earnings -= cost;
  p.upgrades[key] = curLv + 1;
  saveProfile(p);
  return { ok: true, profile: p, cost, newLevel: curLv + 1 };
}

export function getUnlockedProvinces() {
  const list = safeRead(STORAGE_KEYS.UNLOCKED, ['madrid']);
  if (!Array.isArray(list) || !list.includes('madrid')) {
    const fixed = Array.from(new Set(['madrid', ...(Array.isArray(list) ? list : [])]));
    safeWrite(STORAGE_KEYS.UNLOCKED, fixed);
    return fixed;
  }
  return list;
}

export function unlockProvince(cityId) {
  const list = getUnlockedProvinces();
  if (!list.includes(cityId)) {
    list.push(cityId);
    safeWrite(STORAGE_KEYS.UNLOCKED, list);
    return { newlyUnlocked: true, list };
  }
  return { newlyUnlocked: false, list };
}

export function getMasteredProvinces() {
  return safeRead(STORAGE_KEYS.MASTERED, []);
}

export function getRegionalStamps() {
  return safeRead(STORAGE_KEYS.REGIONAL_STAMPS, []);
}

export function getDiscoveredMap() {
  return safeRead(STORAGE_KEYS.DISCOVERED, {});
}

export function getDiscoveredLandmarks(cityId) {
  const map = getDiscoveredMap();
  return Array.isArray(map[cityId]) ? map[cityId] : [];
}

export function markLandmarkDiscovered(cityId, landmarkId) {
  const map = getDiscoveredMap();
  const list = Array.isArray(map[cityId]) ? map[cityId] : [];
  if (list.includes(landmarkId)) return { isNew: false, count: list.length };
  list.push(landmarkId);
  map[cityId] = list;
  safeWrite(STORAGE_KEYS.DISCOVERED, map);
  return { isNew: true, count: list.length };
}

export function getCityDeliveriesMap() {
  return safeRead(STORAGE_KEYS.CITY_DELIVERIES, {});
}

export function incrementCityDeliveries(cityId) {
  const map = getCityDeliveriesMap();
  map[cityId] = (map[cityId] || 0) + 1;
  safeWrite(STORAGE_KEYS.CITY_DELIVERIES, map);
  return map[cityId];
}

export const MASTERY_DELIVERIES_REQ = 2;
export const MASTERY_LANDMARKS_REQ = 3;

export function getCityMasteryProgress(cityId) {
  const deliveries = getCityDeliveriesMap()[cityId] || 0;
  const discoveredCount = getDiscoveredLandmarks(cityId).length;
  const mastered = getMasteredProvinces().includes(cityId);
  return {
    deliveries,
    deliveriesReq: MASTERY_DELIVERIES_REQ,
    discoveredCount,
    landmarksReq: MASTERY_LANDMARKS_REQ,
    mastered,
  };
}

// Mastery rule: >= 2 deliveries in city OR >= 3 discovered landmarks in city
export function evaluateMasteryAndRegions(cityId) {
  const unlocked = new Set(getUnlockedProvinces());
  const mastered = getMasteredProvinces();
  const deliveries = getCityDeliveriesMap()[cityId] || 0;
  const discoveredCount = getDiscoveredLandmarks(cityId).length;

  let newlyMasteredProvince = false;
  if (
    !mastered.includes(cityId) &&
    (deliveries >= MASTERY_DELIVERIES_REQ || discoveredCount >= MASTERY_LANDMARKS_REQ)
  ) {
    mastered.push(cityId);
    safeWrite(STORAGE_KEYS.MASTERED, mastered);
    newlyMasteredProvince = true;
  }

  // Check Autonomous Community regional stamps
  const regionalStamps = getRegionalStamps();
  const masteredSet = new Set(mastered);
  const earnedRegions = [];

  for (const ac of AUTONOMOUS_COMMUNITIES) {
    if (regionalStamps.includes(ac.id)) continue;
    const allUnlockedAndMastered = ac.provinces.every(
      (pid) => unlocked.has(pid) && masteredSet.has(pid)
    );
    if (allUnlockedAndMastered) {
      regionalStamps.push(ac.id);
      safeWrite(STORAGE_KEYS.REGIONAL_STAMPS, regionalStamps);
      addEarnings(ac.bonus);
      earnedRegions.push(ac);
    }
  }

  return { newlyMasteredProvince, earnedRegions };
}

export function getCityStamps() {
  return safeRead(STORAGE_KEYS.CITY_STAMPS, []);
}

export function awardCityStamp(cityId) {
  const list = getCityStamps();
  if (list.includes(cityId)) return false;
  list.push(cityId);
  safeWrite(STORAGE_KEYS.CITY_STAMPS, list);
  return true;
}

export function getPostcards() {
  return safeRead(STORAGE_KEYS.POSTCARDS, []);
}

export function savePostcard(card) {
  const cards = getPostcards();
  cards.unshift(card);
  // Keep latest 36 postcards to stay cleanly inside localStorage limits
  while (cards.length > 36) cards.pop();
  if (!safeWrite(STORAGE_KEYS.POSTCARDS, cards)) {
    // Trim oldest thumbnails if storage is tight
    cards.splice(16);
    safeWrite(STORAGE_KEYS.POSTCARDS, cards);
  }
  return cards;
}

export function getCachedPois(cityName) {
  return safeRead(STORAGE_KEYS.POI_PREFIX + cityName, null);
}

export function setCachedPois(cityName, data) {
  safeWrite(STORAGE_KEYS.POI_PREFIX + cityName, data);
}

export function getGhostReplay(cityId) {
  return safeRead(STORAGE_KEYS.GHOST_PREFIX + cityId, null);
}

export function saveGhostReplay(cityId, ghostData) {
  safeWrite(STORAGE_KEYS.GHOST_PREFIX + cityId, ghostData);
}

export function resetAllProgress({ keepToken = true } = {}) {
  const token = keepToken ? getCesiumToken() : '';
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('volovo_')) {
        if (keepToken && k === STORAGE_KEYS.TOKEN) continue;
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) localStorage.removeItem(k);
    if (keepToken && token) setCesiumToken(token);
  } catch {
    // ignore
  }
}
