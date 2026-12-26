import { DIFFICULTY_PRESETS } from './physics.js';
import { distanceMeters, clamp } from '../utils/geo.js';

let orderSeq = 1;

export class MissionManager {
  constructor() {
    this.city = null;
    this.pois = null;
    this.activeOrder = null;
    this.lastPickupId = null;
    this.lastDropoffId = null;
    this.completedCountThisShift = 0;
  }

  setCity(city, pois) {
    this.city = city;
    this.pois = pois;
    this.activeOrder = null;
    this.lastPickupId = null;
    this.lastDropoffId = null;
  }

  clearOrder() {
    this.activeOrder = null;
  }

  generateOrder({ droneLat, droneLng, difficulty = 'easy', discoveredIds = [] }) {
    if (!this.city || !this.pois) return null;
    const { pickups = [], landmarks = [] } = this.pois;
    if (pickups.length === 0 || landmarks.length === 0) return null;

    const preset = DIFFICULTY_PRESETS[difficulty] || DIFFICULTY_PRESETS.easy;
    const discSet = new Set(discoveredIds);

    // Choose a pickup hub reasonably close to the drone (avoiding immediate repeat)
    const pickupPool = pickups
      .filter((p) => p.id !== this.lastPickupId || pickups.length === 1)
      .map((p) => ({
        p,
        dist: distanceMeters(droneLat, droneLng, p.lat, p.lng),
      }))
      .sort((a, b) => a.dist - b.dist);

    const maxPickIdx = Math.min(pickupPool.length, difficulty === 'hard' ? 6 : 3);
    const pickup = pickupPool[Math.floor(Math.random() * maxPickIdx)].p;

    // Choose a landmark drop-off whose distance matches difficulty, prioritizing undiscovered landmarks!
    const candLandmarks = landmarks
      .filter((l) => l.id !== this.lastDropoffId || landmarks.length === 1)
      .map((l) => {
        const d = distanceMeters(pickup.lat, pickup.lng, l.lat, l.lng);
        const inBand = d >= preset.minRouteM && d <= preset.maxRouteM;
        const isUndisc = !discSet.has(l.id);
        // Score prefers distance band & undiscovered cultural destinations
        let score = (inBand ? 100 : 0) + (isUndisc ? 45 : 0) + Math.random() * 35;
        if (difficulty === 'hard') score += Math.min(80, d / 75);
        else if (difficulty === 'easy') score -= Math.max(0, (d - 1100) / 30);
        return { l, d, score };
      })
      .sort((a, b) => b.score - a.score);

    const chosen = candLandmarks[0];
    const dropoff = chosen.l;
    const routeDistM = Math.max(220, chosen.d);

    // Pick authentic Spanish local food item + quantity
    const foods = this.city.localFoods || ['Tapas Variadas', 'Tortilla Española', 'Churros'];
    const food = foods[Math.floor(Math.random() * foods.length)];
    const qty = 1 + Math.floor(Math.random() * 2);

    // ~30% chance of VIP Order (Melting Ice Cream or Spillable Soup)
    let vipType = null;
    let vipLabel = '';
    let displayItem = `${qty}× ${food}`;
    if (this.completedCountThisShift > 0 && Math.random() < 0.34) {
      if (Math.random() < 0.5) {
        vipType = 'ice_cream';
        vipLabel = 'VIP MELTING ICE CREAM';
        displayItem = `🍦 ${qty}× Helado Artesanal`;
      } else {
        vipType = 'soup';
        vipLabel = 'VIP SPILLABLE SOUP (Tilt < 30°)';
        displayItem = `🍲 ${qty}× Sopa / Salmorejo Caliente`;
      }
    }

    // Pick 1 optional Scenic Fly-By Waypoint slightly off-path (preferring an undiscovered landmark)
    const scenicWaypoint = this._pickScenicWaypoint(pickup, dropoff, landmarks, discSet);

    const approachDistM = distanceMeters(droneLat, droneLng, pickup.lat, pickup.lng);
    const estFlightTime = (approachDistM + routeDistM) / (preset.maxSpeed * 0.62) + 28;
    const timeLimitSec = Math.round(clamp(estFlightTime * preset.timerMult, 50, 200));
    const basePay = Math.round((28 + routeDistM * 0.022) * (vipType ? 1.5 : 1.0));

    this.lastPickupId = pickup.id;
    this.lastDropoffId = dropoff.id;

    this.activeOrder = {
      id: `ORD-${orderSeq++}`,
      phase: 'pickup', // pickup | deliver
      pickup,
      dropoff,
      itemText: displayItem,
      vipType,
      vipLabel,
      iceCreamColdPct: 100,
      scenicWaypoint,
      scenicBonusEarned: 0,
      routeDistM,
      timeLimitSec,
      timeRemainingSec: timeLimitSec,
      elapsedDeliverSec: 0,
      basePay,
      quietPenalty: 0,
      airDgtFines: 0,
    };

    return this.activeOrder;
  }

  _pickScenicWaypoint(pickup, dropoff, landmarks, discSet) {
    const others = landmarks.filter((l) => l.id !== dropoff.id);
    if (others.length === 0) return null;

    const midLat = (pickup.lat + dropoff.lat) / 2;
    const midLng = (pickup.lng + dropoff.lng) / 2;
    const directDist = Math.max(250, distanceMeters(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng));

    const ranked = others
      .map((l) => {
        const dMid = distanceMeters(midLat, midLng, l.lat, l.lng);
        const dDrop = distanceMeters(dropoff.lat, dropoff.lng, l.lat, l.lng);
        const isUndisc = !discSet.has(l.id);
        // Prefer slightly off-path landmarks not stacked right on top of dropoff
        const score = (isUndisc ? 90 : 20) - dMid / Math.max(400, directDist) * 40 + (dDrop > 160 ? 25 : -40);
        return { l, score };
      })
      .sort((a, b) => b.score - a.score);

    const best = ranked[0]?.l;
    if (!best) return null;

    return {
      landmarkId: best.id,
      name: best.name,
      fact: best.fact,
      lat: best.lat,
      lng: best.lng,
      agl: 45,
      collected: false,
      bonus: 25,
    };
  }

  step(dt, physics, weather, callbacks) {
    const order = this.activeOrder;
    if (!order) return null;

    order.timeRemainingSec = Math.max(0, order.timeRemainingSec - dt);

    // Quiet zone tip trim
    if (physics.inQuietZone && order.phase === 'deliver') {
      order.quietPenalty = Math.min(18, order.quietPenalty + 2.2 * dt);
    }

    if (order.phase === 'pickup') {
      const d = distanceMeters(physics.lat, physics.lng, order.pickup.lat, order.pickup.lng);
      if (d < 42 && physics.agl < 44) {
        order.phase = 'deliver';
        order.elapsedDeliverSec = 0;
        physics.cargoIntegrity = 100;
        callbacks.onPickedUp?.(order);
      }
      return { target: order.pickup, distM: d };
    }

    // Delivery phase
    order.elapsedDeliverSec += dt;

    // VIP Melting Ice Cream temperature drain
    if (order.vipType === 'ice_cream') {
      const tempFactor = weather?.temperatureC > 26 ? 1.35 : 1.0;
      order.iceCreamColdPct = clamp(order.iceCreamColdPct - 1.55 * tempFactor * dt, 0, 100);
    }

    // Optional Scenic Fly-By Golden Ring check
    if (order.scenicWaypoint && !order.scenicWaypoint.collected) {
      const sw = order.scenicWaypoint;
      const dRing = distanceMeters(physics.lat, physics.lng, sw.lat, sw.lng);
      if (dRing < 42 && Math.abs(physics.agl - sw.agl) < 32) {
        sw.collected = true;
        order.scenicBonusEarned = sw.bonus;
        callbacks.onScenicRingCollected?.(sw);
      }
    }

    // Drop-off destination check (generous radius & altitude so solid tall monuments never block delivery!)
    const dDrop = distanceMeters(physics.lat, physics.lng, order.dropoff.lat, order.dropoff.lng);
    const maxDropAgl = order.dropoff.id === 'mad-cuatro-torres' ? 110 : order.dropoff.id === 'bcn-sagrada' ? 84 : 62;
    if (dDrop < 48 && physics.agl < maxDropAgl) {
      this.completedCountThisShift += 1;

      const onTimeRatio = order.timeRemainingSec / Math.max(1, order.timeLimitSec);
      const speedBonus = order.timeRemainingSec > 0 ? Math.round(onTimeRatio * 24) : 0;
      const cargoBonus = Math.round((physics.cargoIntegrity / 100) * 16);
      let vipBonus = 0;
      if (order.vipType === 'ice_cream' && order.iceCreamColdPct > 10) {
        vipBonus = Math.round(15 + (order.iceCreamColdPct / 100) * 20);
      } else if (order.vipType === 'soup' && physics.cargoIntegrity >= 70) {
        vipBonus = 32;
      }

      const penalties = Math.round(order.quietPenalty);
      const totalPayout = Math.max(
        10,
        order.basePay + speedBonus + cargoBonus + vipBonus + order.scenicBonusEarned - penalties
      );

      const completed = {
        ...order,
        totalPayout,
        breakdown: {
          basePay: order.basePay,
          speedBonus,
          cargoBonus,
          vipBonus,
          scenicBonus: order.scenicBonusEarned,
          penalties,
          late: order.timeRemainingSec <= 0,
        },
        cargoIntegrity: Math.round(physics.cargoIntegrity),
      };

      this.activeOrder = null;
      callbacks.onDelivered?.(completed);
      return null;
    }

    return { target: order.dropoff, distM: dDrop };
  }
}
