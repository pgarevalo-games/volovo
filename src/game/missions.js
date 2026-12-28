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
    this.recentDropoffIds = [];
    this.recentPickupIds = [];
    this.completedCountThisShift = 0;
  }

  setCity(city, pois) {
    this.city = city;
    this.pois = pois;
    this.activeOrder = null;
    this.lastPickupId = null;
    this.lastDropoffId = null;
    this.recentDropoffIds = [];
    this.recentPickupIds = [];
    this.completedCountThisShift = 0;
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

    // 1. Choose the drop-off landmark FIRST:
    //    - Strictly prioritize undiscovered landmarks so trips never loop downtown while
    //      outer landmarks remain unexplored.
    //    - Once all landmarks are discovered, cycle through every landmark in the city
    //      before repeating any destination.
    const dropoff = this._pickDropoffLandmark({
      landmarks,
      discSet,
      droneLat,
      droneLng,
      difficulty,
      preset,
    });

    // 2. Choose the best pickup hub for this drop-off:
    //    - Avoid repeating recent restaurants, minimize backtracking/detour, and match
    //      the route leg nicely (giving a natural mid-route battery top-up on longer trips!).
    const pickup = this._pickPickupForDropoff({
      pickups,
      dropoff,
      droneLat,
      droneLng,
      difficulty,
      preset,
    });

    const routeDistM = Math.max(220, distanceMeters(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng));

    // Pick authentic Spanish local food item + quantity
    const foods = this.city.localFoods || ['Tapas Variadas', 'Tortilla Española', 'Churros'];
    const food = foods[Math.floor(Math.random() * foods.length)];
    const qty = 1 + Math.floor(Math.random() * 2);

    // ~34% chance of VIP Order (Melting Ice Cream on shorter legs, or Spillable Soup)
    let vipType = null;
    let vipLabel = '';
    let displayItem = `${qty}× ${food}`;
    if (this.completedCountThisShift > 0 && Math.random() < 0.34) {
      const allowIceCream = routeDistM <= 2600;
      if (allowIceCream && Math.random() < 0.5) {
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
    const timeLimitSec = Math.round(clamp(estFlightTime * preset.timerMult, 50, 360));
    const basePay = Math.round((28 + routeDistM * 0.022) * (vipType ? 1.5 : 1.0));

    this.lastPickupId = pickup.id;
    this.lastDropoffId = dropoff.id;
    if (!this.recentDropoffIds.includes(dropoff.id)) {
      this.recentDropoffIds.push(dropoff.id);
    }
    this.recentPickupIds = [
      pickup.id,
      ...this.recentPickupIds.filter((id) => id !== pickup.id),
    ].slice(0, Math.max(1, Math.min(4, pickups.length - 1)));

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

  _pickDropoffLandmark({ landmarks, discSet, droneLat, droneLng, difficulty, preset }) {
    const nonImmediate = landmarks.filter((l) => l.id !== this.lastDropoffId || landmarks.length === 1);

    // Tier 1: any undiscovered landmark (excluding immediate repeat when others exist)
    let pool = nonImmediate.filter((l) => !discSet.has(l.id));
    if (pool.length === 0) {
      pool = landmarks.filter((l) => !discSet.has(l.id));
    }

    // Tier 2: all landmarks already discovered -> cycle through every landmark before repeating
    if (pool.length === 0) {
      const recentSet = new Set(this.recentDropoffIds);
      pool = nonImmediate.filter((l) => !recentSet.has(l.id));
      if (pool.length === 0) {
        // Completed a full city tour cycle -> reset history (nonImmediate still prevents back-to-back repeat)
        this.recentDropoffIds = [];
        pool = nonImmediate;
      }
    }

    const idealDist =
      difficulty === 'hard'
        ? Math.max(preset.minRouteM, 2400)
        : difficulty === 'medium'
          ? (preset.minRouteM + preset.maxRouteM) * 0.55
          : (preset.minRouteM + preset.maxRouteM) * 0.5;

    const ranked = pool
      .map((l) => {
        const dDrone = distanceMeters(droneLat, droneLng, l.lat, l.lng);
        let score = 0;
        if (difficulty === 'easy') {
          // Gently spiral outward: closer undiscovered landmarks first, then further districts
          score = -dDrone / 180 + Math.random() * 4.5;
        } else if (difficulty === 'medium') {
          const distDelta = Math.abs(dDrone - idealDist);
          score = -distDelta / 220 + Math.random() * 6;
        } else {
          // Hard prefers longer cross-city flights
          score = Math.min(45, dDrone / 160) + Math.random() * 8;
        }
        return { l, score };
      })
      .sort((a, b) => b.score - a.score);

    const topN = Math.min(ranked.length, difficulty === 'easy' ? 2 : 3);
    return ranked[Math.floor(Math.random() * topN)].l;
  }

  _pickPickupForDropoff({ pickups, dropoff, droneLat, droneLng, difficulty, preset }) {
    const directDist = distanceMeters(droneLat, droneLng, dropoff.lat, dropoff.lng);
    const candidates = pickups.filter((p) => p.id !== this.lastPickupId || pickups.length === 1);
    const idealLeg = (preset.minRouteM + preset.maxRouteM) * 0.5;

    const ranked = candidates
      .map((p) => {
        const dApproach = distanceMeters(droneLat, droneLng, p.lat, p.lng);
        const dLeg = distanceMeters(p.lat, p.lng, dropoff.lat, dropoff.lng);
        const detour = Math.max(0, dApproach + dLeg - directDist);
        const inBand = dLeg >= preset.minRouteM && dLeg <= preset.maxRouteM;
        const recentIdx = this.recentPickupIds.indexOf(p.id);
        const recentPenalty = recentIdx === -1 ? 0 : (this.recentPickupIds.length - recentIdx) * 28;

        let score = (inBand ? 45 : 0) - detour / 35 - recentPenalty + Math.random() * 18;

        // Avoid placing pickup right on top of drop-off
        if (dLeg < 180) score -= 55;

        // On longer cross-city trips (>2.2km), slightly favor pickups en route for a natural mid-trip charge top-up
        if (directDist > 2200) {
          const progress = dApproach / Math.max(1, directDist);
          if (progress >= 0.2 && progress <= 0.9) score += 28;
        } else if (difficulty === 'easy') {
          // Keep pickup close & snappy on short Easy downtown trips
          score -= dApproach / 95;
        } else {
          score -= Math.abs(dLeg - idealLeg) / 140;
        }

        return { p, score };
      })
      .sort((a, b) => b.score - a.score);

    const topN = Math.min(ranked.length, 2);
    return ranked[Math.floor(Math.random() * topN)].p;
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
