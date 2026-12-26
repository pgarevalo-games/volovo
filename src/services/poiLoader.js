import { FLAGSHIP_POIS } from '../data/landmarks.js';
import { FLAGSHIP_ROADS, buildFallbackRoads } from '../data/roads.js';
import { getCachedPois, setCachedPois } from '../state/storage.js';
import { distanceMeters, offsetLatLng, seededRandom } from '../utils/geo.js';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

function buildFactFromOsmTags(tags, city) {
  const name = tags.name || 'Local Landmark';
  if (tags.description && tags.description.length < 140) {
    return tags.description;
  }
  const year = tags.start_date ? ` dating from ${tags.start_date}` : '';
  if (tags.historic === 'cathedral' || /catedral|bas[ií]lica/i.test(name)) {
    return `A historic cathedral landmark in ${city.name} (${city.province}), part of ${city.region}'s architectural heritage${year}.`;
  }
  if (tags.historic === 'castle' || /castillo|alc[aá]zar|alcazaba/i.test(name)) {
    return `An iconic historic fortress watching over ${city.name} in ${city.province}, ${city.region}${year}.`;
  }
  if (tags.tourism === 'museum') {
    return `A cultural museum in ${city.name} preserving art, science, and local stories of ${city.province}.`;
  }
  if (tags.historic === 'monument') {
    return `A celebrated historic monument in ${city.name}, capital of ${city.province} (${city.region})${year}.`;
  }
  if (tags.place === 'square' || /plaza|pla[çc]a/i.test(name)) {
    return `A lively gathering square in the heart of ${city.name} (${city.province}, ${city.region}).`;
  }
  if (tags.leisure === 'park') {
    return `A green urban park where locals stroll and relax in ${city.name}, ${city.region}.`;
  }
  return `A notable landmark in ${city.name}, capital of ${city.province} in ${city.region}.`;
}

function classifyOsmLandmark(tags) {
  if (tags.tourism === 'museum') return 'museum';
  if (tags.historic === 'cathedral') return 'cathedral';
  if (tags.historic === 'monument' || tags.historic === 'castle') return 'monument';
  if (tags.place === 'square') return 'square';
  if (tags.leisure === 'park') return 'park';
  return 'attraction';
}

function buildChargingPadsAndQuietZones(city, landmarks, pickups) {
  const rand = seededRandom(`pads:${city.id}`);
  const rMeters = Math.min(2400, (city.radiusKm || 2.8) * 520);
  const chargers = [
    {
      id: `${city.id}-c0`,
      name: `${city.name} Central Sky Pad`,
      ...offsetLatLng(city.lat, city.lng, 45, 35),
    },
  ];
  const directions = [
    { label: 'North Pad', dx: 0, dy: rMeters * 0.65 },
    { label: 'East Pad', dx: rMeters * 0.65, dy: 0 },
    { label: 'South Pad', dx: 0, dy: -rMeters * 0.65 },
    { label: 'West Pad', dx: -rMeters * 0.65, dy: 0 },
  ];
  directions.forEach((d, idx) => {
    const jitterX = (rand() - 0.5) * 180;
    const jitterY = (rand() - 0.5) * 180;
    const pt = offsetLatLng(city.lat, city.lng, d.dx + jitterX, d.dy + jitterY);
    chargers.push({
      id: `${city.id}-c${idx + 1}`,
      name: `${city.name} ${d.label}`,
      lat: pt.lat,
      lng: pt.lng,
    });
  });

  // Pick up to 2 parks/squares for Quiet Zones ("Siesta Hour")
  const quietZones = [];
  const parkLike = landmarks.filter((l) => l.category === 'park' || l.category === 'cathedral');
  for (let i = 0; i < Math.min(2, parkLike.length); i++) {
    quietZones.push({
      id: `${city.id}-q${i + 1}`,
      name: `${parkLike[i].name} Siesta Zone`,
      lat: parkLike[i].lat,
      lng: parkLike[i].lng,
      radiusM: 185,
    });
  }
  if (quietZones.length === 0) {
    const qPt = offsetLatLng(city.lat, city.lng, -240, 260);
    quietZones.push({
      id: `${city.id}-q1`,
      name: `${city.name} Historic Siesta Zone`,
      lat: qPt.lat,
      lng: qPt.lng,
      radiusM: 190,
    });
  }

  return { chargers, quietZones };
}

function generateProceduralFallbackPois(city) {
  const rand = seededRandom(`fallback:${city.id}`);
  const r = Math.min(1800, (city.radiusKm || 2.5) * 480);

  const landmarks = [];
  if (city.signatureLandmark) {
    landmarks.push({
      id: `${city.id}-sig`,
      name: city.signatureLandmark.name,
      category: 'monument',
      lat: city.signatureLandmark.lat,
      lng: city.signatureLandmark.lng,
      fact: city.signatureLandmark.fact,
    });
  }

  const templates = [
    {
      suffix: 'Plaza Mayor',
      category: 'square',
      fact: `The lively historic main square of ${city.name}, gathering spot of ${city.province}.`,
    },
    {
      suffix: `Museo Provincial de ${city.province}`,
      category: 'museum',
      fact: `Showcases the archaeology, art, and regional traditions of ${city.province} in ${city.region}.`,
    },
    {
      suffix: `Parque Central de ${city.name}`,
      category: 'park',
      fact: `A shaded green retreat where residents of ${city.name} escape the midday Spanish sun.`,
    },
    {
      suffix: `Mirador de ${city.name}`,
      category: 'attraction',
      fact: `A scenic viewpoint offering panoramic views across ${city.name} and surrounding ${city.region}.`,
    },
    {
      suffix: `Casco Antiguo de ${city.name}`,
      category: 'monument',
      fact: `Centuries-old winding streets revealing the layered history of ${city.province}.`,
    },
    {
      suffix: `Alameda de ${city.name}`,
      category: 'park',
      fact: `A classic tree-lined Spanish promenade famous for evening paseos in ${city.name}.`,
    },
  ];

  templates.forEach((tpl, i) => {
    const angle = (i / templates.length) * Math.PI * 2 + rand() * 0.45;
    const dist = r * (0.28 + rand() * 0.62);
    const pt = offsetLatLng(city.lat, city.lng, Math.cos(angle) * dist, Math.sin(angle) * dist);
    const name = tpl.suffix.includes(city.name) || tpl.suffix.includes(city.province)
      ? tpl.suffix
      : `${tpl.suffix} de ${city.name}`;
    landmarks.push({
      id: `${city.id}-lm-${i}`,
      name,
      category: tpl.category,
      lat: pt.lat,
      lng: pt.lng,
      fact: tpl.fact,
    });
  });

  const hubPrefixes = [
    'Mesón',
    'Taberna',
    'Pastelería',
    'Café',
    'Mercado',
    'Churrería',
  ];
  const hubSuffixes = [
    `del Centro`,
    `de ${city.name}`,
    `Mayor`,
    `del Sol`,
    `La Plaza`,
    `San Marcos`,
  ];
  const pickups = hubPrefixes.map((pref, i) => {
    const angle = ((i + 0.5) / hubPrefixes.length) * Math.PI * 2 + rand() * 0.35;
    const dist = r * (0.18 + rand() * 0.55);
    const pt = offsetLatLng(city.lat, city.lng, Math.cos(angle) * dist, Math.sin(angle) * dist);
    return {
      id: `${city.id}-p-${i}`,
      name: `${pref} ${hubSuffixes[i]}`,
      cuisine: city.localFoods?.[i % (city.localFoods?.length || 1)] || 'Tapas',
      lat: pt.lat,
      lng: pt.lng,
    };
  });

  const { chargers, quietZones } = buildChargingPadsAndQuietZones(city, landmarks, pickups);
  const roads = buildFallbackRoads(city, landmarks);
  return {
    source: 'procedural-offline',
    fetchedAt: Date.now(),
    landmarks,
    pickups,
    chargers,
    quietZones,
    roads,
  };
}

function dedupeByDistance(items, minDistM = 120) {
  const out = [];
  for (const item of items) {
    const dup = out.some(
      (e) =>
        e.name.toLowerCase() === item.name.toLowerCase() ||
        distanceMeters(e.lat, e.lng, item.lat, item.lng) < minDistM
    );
    if (!dup) out.push(item);
  }
  return out;
}

async function queryOverpass(city) {
  const spanLat = Math.min(0.032, (city.radiusKm || 2.8) / 111);
  const spanLng = spanLat / Math.cos((city.lat * Math.PI) / 180);
  const s = (city.lat - spanLat).toFixed(4);
  const n = (city.lat + spanLat).toFixed(4);
  const w = (city.lng - spanLng).toFixed(4);
  const e = (city.lng + spanLng).toFixed(4);
  const bbox = `${s},${w},${n},${e}`;

  // Tight inner bbox for real drivable/walkable street polylines around the city center
  const rSpanLat = Math.min(0.011, spanLat * 0.55);
  const rSpanLng = rSpanLat / Math.cos((city.lat * Math.PI) / 180);
  const roadBbox = `${(city.lat - rSpanLat).toFixed(4)},${(city.lng - rSpanLng).toFixed(4)},${(city.lat + rSpanLat).toFixed(4)},${(city.lng + rSpanLng).toFixed(4)}`;

  const query = `[out:json][timeout:8];
(
  node["amenity"~"^(restaurant|cafe|fast_food)$"]["name"](${bbox});
  node["tourism"~"^(museum|attraction)$"]["name"](${bbox});
  way["tourism"~"^(museum|attraction)$"]["name"](${bbox});
  node["historic"~"^(monument|cathedral|castle)$"]["name"](${bbox});
  way["historic"~"^(monument|cathedral|castle)$"]["name"](${bbox});
  node["place"="square"]["name"](${bbox});
  way["place"="square"]["name"](${bbox});
  way["leisure"="park"]["name"](${bbox});
);
out center 90;
(
  way["highway"~"^(primary|secondary|tertiary|residential|pedestrian|living_street)$"](${roadBbox});
);
out geom 45;`;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: 'data=' + encodeURIComponent(query),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const json = await res.json();
      if (json && Array.isArray(json.elements)) {
        return json.elements;
      }
    } catch {
      clearTimeout(timer);
    }
  }
  return null;
}

export async function loadCityPois(city, onStatus) {
  // 1. Flagship handcrafted cities always load instantaneously with curated real-world roads!
  if (FLAGSHIP_POIS[city.id]) {
    const flagship = {
      ...FLAGSHIP_POIS[city.id],
      roads: FLAGSHIP_ROADS[city.id] || buildFallbackRoads(city, FLAGSHIP_POIS[city.id].landmarks),
    };
    setCachedPois(city.name, flagship);
    onStatus?.(`Loaded flagship landmarks for ${city.name}`);
    return flagship;
  }

  // 2. Offline-first cache check (localStorage under volovo_pois_<cityName>)
  const cached = getCachedPois(city.name);
  if (
    cached &&
    Array.isArray(cached.landmarks) &&
    cached.landmarks.length >= 4 &&
    Array.isArray(cached.pickups) &&
    cached.pickups.length >= 3
  ) {
    if (!Array.isArray(cached.roads) || cached.roads.length < 3) {
      cached.roads = buildFallbackRoads(city, cached.landmarks);
      setCachedPois(city.name, cached);
    }
    onStatus?.(`Loaded cached POIs for ${city.name} (${cached.source})`);
    return cached;
  }

  // 3. Universal Dynamic POI & Real Street Loader via OpenStreetMap Overpass API
  onStatus?.(`Fetching real OpenStreetMap POIs for ${city.name}…`);
  const elements = await queryOverpass(city);

  if (elements && elements.length > 0) {
    const rawLandmarks = [];
    const rawPickups = [];
    const osmRoads = [];

    if (city.signatureLandmark) {
      rawLandmarks.push({
        id: `${city.id}-sig`,
        name: city.signatureLandmark.name,
        category: 'monument',
        lat: city.signatureLandmark.lat,
        lng: city.signatureLandmark.lng,
        fact: city.signatureLandmark.fact,
      });
    }

    for (const el of elements) {
      const tags = el.tags || {};

      // Extract real OSM road polylines!
      if (el.type === 'way' && tags.highway && Array.isArray(el.geometry) && el.geometry.length >= 2) {
        const pts = [];
        for (const g of el.geometry) {
          if (typeof g.lat !== 'number' || typeof g.lon !== 'number') continue;
          if (pts.length === 0 || distanceMeters(pts[pts.length - 1][0], pts[pts.length - 1][1], g.lat, g.lon) >= 12) {
            pts.push([Number(g.lat.toFixed(5)), Number(g.lon.toFixed(5))]);
          }
        }
        if (pts.length >= 2) {
          const isPed = tags.highway === 'pedestrian' || tags.highway === 'living_street';
          osmRoads.push({
            name: tags.name || tags.highway,
            type: isPed ? 'pedestrian' : 'road',
            pts,
          });
        }
        continue;
      }

      const name = (tags.name || '').trim();
      const lat = el.lat ?? el.center?.lat;
      const lng = el.lon ?? el.center?.lon;
      if (!name || typeof lat !== 'number' || typeof lng !== 'number') continue;

      if (tags.amenity && /^(restaurant|cafe|fast_food)$/.test(tags.amenity)) {
        rawPickups.push({
          id: `${city.id}-osm-p-${el.id}`,
          name,
          cuisine: tags.cuisine || tags.amenity,
          lat,
          lng,
        });
      } else {
        rawLandmarks.push({
          id: `${city.id}-osm-l-${el.id}`,
          name,
          category: classifyOsmLandmark(tags),
          lat,
          lng,
          fact: buildFactFromOsmTags(tags, city),
        });
      }
    }

    const landmarks = dedupeByDistance(rawLandmarks, 140).slice(0, 12);
    const pickups = dedupeByDistance(rawPickups, 110).slice(0, 12);

    // Ensure minimums by blending procedural fallback if Overpass returned sparse data
    const fallback = generateProceduralFallbackPois(city);
    while (landmarks.length < 6 && fallback.landmarks.length) {
      const next = fallback.landmarks.shift();
      if (!landmarks.some((l) => l.name === next.name)) landmarks.push(next);
    }
    while (pickups.length < 5 && fallback.pickups.length) {
      pickups.push(fallback.pickups.shift());
    }

    const { chargers, quietZones } = buildChargingPadsAndQuietZones(city, landmarks, pickups);
    const roads = osmRoads.length >= 4 ? osmRoads.slice(0, 40) : buildFallbackRoads(city, landmarks);
    const result = {
      source: 'overpass-osm',
      fetchedAt: Date.now(),
      landmarks,
      pickups,
      chargers,
      quietZones,
      roads,
    };
    setCachedPois(city.name, result);
    onStatus?.(`Cached ${landmarks.length} real OSM landmarks for ${city.name}`);
    return result;
  }

  // 4. Offline procedural fallback (still cached so routes stay consistent)
  onStatus?.(`Offline mode — generated local landmarks for ${city.name}`);
  const fallback = generateProceduralFallbackPois(city);
  setCachedPois(city.name, fallback);
  return fallback;
}
