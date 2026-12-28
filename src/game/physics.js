import { clamp, distanceMeters, normalizeAngleRad, offsetLatLng } from '../utils/geo.js';

// Snappy Arcade Quadcopter Physics:
// Instant crisp velocity response, effortless auto-hover, dynamic visual banking/tilt,
// and clean building glide-over so kids & adults immediately fly like an ace!

export const DIFFICULTY_PRESETS = {
  easy: {
    label: 'Easy',
    maxSpeed: 68,
    accelRate: 13.0,
    brakeRate: 11.5,
    climbSpeed: 30,
    verticalBrake: 12.0,
    yawRate: 2.6,
    maxVisualTiltRad: (26 * Math.PI) / 180,
    windFactor: 0.22,
    batteryDrainBase: 0.42,
    cargoDamageFactor: 0.35,
    timerMult: 1.6,
    minRouteM: 240,
    maxRouteM: 950,
  },
  medium: {
    label: 'Medium',
    maxSpeed: 88,
    accelRate: 11.5,
    brakeRate: 8.5,
    climbSpeed: 36,
    verticalBrake: 9.5,
    yawRate: 2.85,
    maxVisualTiltRad: (34 * Math.PI) / 180,
    windFactor: 0.65,
    batteryDrainBase: 0.65,
    cargoDamageFactor: 1.0,
    timerMult: 1.1,
    minRouteM: 500,
    maxRouteM: 1850,
  },
  hard: {
    label: 'Hard',
    maxSpeed: 112,
    accelRate: 11.0,
    brakeRate: 6.2,
    climbSpeed: 42,
    verticalBrake: 7.5,
    yawRate: 3.15,
    maxVisualTiltRad: (42 * Math.PI) / 180,
    windFactor: 1.25,
    batteryDrainBase: 0.85,
    cargoDamageFactor: 1.55,
    timerMult: 0.85,
    minRouteM: 1000,
    maxRouteM: 9500,
  },
};

export const LEGAL_CEILING_M = 120;

export class DronePhysics {
  constructor() {
    this.reset(40.4168, -3.7038, 0, 32);
    this.timeAcc = 0;
    this.lastCeilingFineAt = -999;
    this.lastImpactAt = -999;
  }

  reset(lat, lng, groundHeight = 0, agl = 30) {
    this.lat = lat;
    this.lng = lng;
    this.groundHeight = groundHeight;
    this.agl = agl;
    this.vx = 0; // East m/s
    this.vy = 0; // North m/s
    this.vz = 0; // Up m/s
    this.yaw = 0; // 0 = North, +PI/2 = East
    this.pitch = 0; // + = nose tilted forward
    this.roll = 0; // + = banked right
    this.battery = 100;
    this.cargoIntegrity = 100;
    this.rotorAngle = 0;
    this.throttleEffort = 0.45;
    this.speedMs = 0;
    this.isCharging = false;
    this.chargeRate = 0;
    this.inQuietZone = false;
    this.quietZoneName = '';
    this.aboveLegalCeiling = false;
    this.tiltWarning = false;
    this.grounded = false;
    this.outOfBounds = false;
    this.isBoosting = false;
    this.surfaceHeight = 0;
    this.hitBuildingUntil = 0;
    this.activeWind = { east: 0, north: 0 };
  }

  teleportTo(lat, lng, agl = 36) {
    this.lat = lat;
    this.lng = lng;
    this.agl = agl;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.pitch = 0;
    this.roll = 0;
    this.grounded = false;
  }

  step(dt, controls, ctx) {
    const safeDt = clamp(dt, 0.001, 0.05);
    this.timeAcc += safeDt;

    const preset = DIFFICULTY_PRESETS[ctx.difficulty] || DIFFICULTY_PRESETS.easy;
    const stats = ctx.droneStats;
    const isFreeFlight = ctx.gameMode === 'free';
    const infiniteBattery = isFreeFlight && ctx.freeFlightInfiniteBattery;
    const motorScale = stats.motorBoostMult;

    // 1. Crisp Arcade Yaw (Q/E or Left/Right)
    this.yaw = normalizeAngleRad(this.yaw + controls.yaw * preset.yawRate * safeDt);

    // 2. Snappy Directional Velocity (auto-hover when inputs released!)
    const fwdEast = Math.sin(this.yaw);
    const fwdNorth = Math.cos(this.yaw);
    const rightEast = Math.cos(this.yaw);
    const rightNorth = -Math.sin(this.yaw);

    // Normalize diagonal input so W+D isn't 1.41x faster
    let inFwd = controls.pitch;
    let inRight = controls.roll;
    const inMag = Math.hypot(inFwd, inRight);
    if (inMag > 1) {
      inFwd /= inMag;
      inRight /= inMag;
    }

    // Turbo Boost (1.65x speed when holding F / double-tap W / Boost button / RT)
    const wantsBoost = Boolean(controls.boost) && (inMag > 0.05 || Math.abs(controls.throttle) > 0.05);
    const canBoost = !this.grounded && (infiniteBattery || this.battery > 5);
    this.isBoosting = wantsBoost && canBoost;
    const boostMult = this.isBoosting ? 1.65 : 1.0;

    const topSpeed = preset.maxSpeed * motorScale * boostMult;
    let targetVx = (fwdEast * inFwd + rightEast * inRight) * topSpeed;
    let targetVy = (fwdNorth * inFwd + rightNorth * inRight) * topSpeed;

    // Real-time Open-Meteo wind drift (gentle & controllable)
    let windEast = 0;
    let windNorth = 0;
    if (ctx.useLiveWind && ctx.weather?.windVec) {
      const gust = 1 + 0.22 * Math.sin(this.timeAcc * 0.95) * Math.cos(this.timeAcc * 0.45);
      const wScale = preset.windFactor * stats.windDriftMult * gust;
      windEast = ctx.weather.windVec.east * wScale;
      windNorth = ctx.weather.windVec.north * wScale;
      targetVx += windEast * 1.4;
      targetVy += windNorth * 1.4;
    }
    this.activeWind.east = windEast;
    this.activeWind.north = windNorth;

    const hasHorizInput = inMag > 0.04;
    const activeAccel = this.isBoosting ? preset.accelRate * 1.35 : preset.accelRate;
    const blendH = 1 - Math.exp(-(hasHorizInput ? activeAccel : preset.brakeRate) * safeDt);
    this.vx += (targetVx - this.vx) * blendH;
    this.vy += (targetVy - this.vy) * blendH;

    // Juicy visual arcade lean/tilt proportional to commanded & actual motion
    const baseMaxSpd = preset.maxSpeed * motorScale;
    const localFwdSpd = this.vx * fwdEast + this.vy * fwdNorth;
    const localRightSpd = this.vx * rightEast + this.vy * rightNorth;
    const tiltBoost = this.isBoosting ? 1.15 : 1.0;
    const desiredPitch = clamp(
      (inFwd * 0.55 + (localFwdSpd / baseMaxSpd) * 0.45) * preset.maxVisualTiltRad * tiltBoost,
      -preset.maxVisualTiltRad * 1.15,
      preset.maxVisualTiltRad * 1.15
    );
    const desiredRoll = clamp(
      (inRight * 0.55 + (localRightSpd / baseMaxSpd) * 0.35 + controls.yaw * 0.22) * preset.maxVisualTiltRad,
      -preset.maxVisualTiltRad,
      preset.maxVisualTiltRad
    );
    const tiltBlend = 1 - Math.exp(-11 * safeDt);
    this.pitch += (desiredPitch - this.pitch) * tiltBlend;
    this.roll += (desiredRoll - this.roll) * tiltBlend;

    // 3. Effortless Vertical Climb / Descend + Instant Auto-Hover!
    const targetVz = controls.throttle * preset.climbSpeed * motorScale;
    const blendV = 1 - Math.exp(-preset.verticalBrake * safeDt);
    this.vz += (targetVz - this.vz) * blendV;

    // Soft airspace cap above 134m AGL (lets players break 120m to trigger Air DGT!)
    if (this.agl > 134 && this.vz > 0) {
      this.vz -= (this.agl - 134) * 4.5 * safeDt;
    }

    // 4. Sub-stepped Solid Building & Monument Collision (Tunnel-proof at 400+ km/h!)
    // Drone CANNOT cross through buildings — must steer around or climb cleanly above roofs.
    let floorAgl = 1.1;
    let surfaceH = 0;
    const droneRadius = 2.6;
    const droneBottomClearance = 1.2;

    if (ctx.proj && ctx.colliders && ctx.colliders.length > 0) {
      const startXZ = ctx.proj.toXZ(this.lat, this.lng);
      let curX = startXZ.x;
      let curZ = startXZ.z;
      let curY = this.agl;

      const totalDx = this.vx * safeDt;
      const totalDz = -this.vy * safeDt; // North (+vy) = -Z in Three.js!
      const totalDy = this.vz * safeDt;
      const travel = Math.hypot(totalDx, totalDz, totalDy);
      const subSteps = clamp(Math.ceil(travel / 3.2), 1, 14);
      const stepDx = totalDx / subSteps;
      const stepDz = totalDz / subSteps;
      const stepDy = totalDy / subSteps;

      let hitWall = false;
      let impactSpeed = 0;

      for (let s = 0; s < subSteps; s++) {
        const prevY = curY;
        curX += stepDx;
        curZ += stepDz;
        curY += stepDy;

        for (let i = 0; i < ctx.colliders.length; i++) {
          const b = ctx.colliders[i];
          // Quick bounding radius reject for speed
          const maxR = b.hx + b.hz + droneRadius + 2;
          const relX = curX - b.x;
          const relZ = curZ - b.z;
          if (Math.abs(relX) > maxR || Math.abs(relZ) > maxR) continue;

          // Transform into building's oriented local frame (exact match for rotated buildings!)
          const cos = b.cos ?? 1;
          const sin = b.sin ?? 0;
          const lx = relX * cos - relZ * sin;
          const lz = relX * sin + relZ * cos;

          const limX = b.hx + droneRadius;
          const limZ = b.hz + droneRadius;
          if (Math.abs(lx) >= limX || Math.abs(lz) >= limZ) continue;

          const roofTop = b.h + droneBottomClearance;

          // Track roof below drone for crisp rooftop shadow & landing
          if (curY >= roofTop - 0.1) {
            if (b.h > surfaceH) surfaceH = b.h;
            continue;
          }

          // Descending cleanly onto a solid roof from above -> solid rooftop landing!
          if (prevY >= roofTop - 0.85) {
            curY = roofTop;
            if (this.vz < 0) this.vz = 0;
            floorAgl = Math.max(floorAgl, roofTop);
            if (b.h > surfaceH) surfaceH = b.h;
            continue;
          }

          // Solid wall collision! Push drone cleanly out of the nearest OBB face & zero inward velocity.
          const penX = limX - Math.abs(lx);
          const penZ = limZ - Math.abs(lz);

          // Local wall normal (pointing outward from building)
          let nlx = 0;
          let nlz = 0;
          let pushLx = lx;
          let pushLz = lz;
          if (penX < penZ) {
            nlx = lx >= 0 ? 1 : -1;
            pushLx = nlx * (limX + 0.05);
          } else {
            nlz = lz >= 0 ? 1 : -1;
            pushLz = nlz * (limZ + 0.05);
          }

          // Transform pushed position & normal back to world XZ (inverse rotation: cos, -sin)
          curX = b.x + (pushLx * cos + pushLz * sin);
          curZ = b.z + (-pushLx * sin + pushLz * cos);

          const nwx = nlx * cos + nlz * sin;
          const nwz = -nlx * sin + nlz * cos;

          // World velocity in Three.js XZ is (vx, -vy)
          const velX = this.vx;
          const velZ = -this.vy;
          const vn = velX * nwx + velZ * nwz;
          if (vn < 0) {
            impactSpeed = Math.max(impactSpeed, -vn);
            // Cancel inward component + tiny crisp bounce-off while preserving smooth wall slide
            const bounce = 1.12;
            const newVelX = velX - bounce * vn * nwx;
            const newVelZ = velZ - bounce * vn * nwz;
            this.vx = newVelX;
            this.vy = -newVelZ;
          }
          hitWall = true;
        }
      }

      const finalGeo = ctx.proj.toLatLng(curX, curZ);
      if (Number.isFinite(finalGeo.lat) && Number.isFinite(finalGeo.lng) && Number.isFinite(curY)) {
        this.lat = finalGeo.lat;
        this.lng = finalGeo.lng;
        this.agl = curY;
      }
      this.surfaceHeight = Number.isFinite(surfaceH) ? surfaceH : 0;

      if (hitWall) {
        this.hitBuildingUntil = this.timeAcc + 0.75;
        if (impactSpeed > 4 && this.timeAcc - this.lastImpactAt > 0.55) {
          this.lastImpactAt = this.timeAcc;
          const sev = clamp(impactSpeed / 55, 0.22, 0.95);
          if (!isFreeFlight && ctx.hasCargo) {
            const dmg = sev * 15 * preset.cargoDamageFactor * stats.cargoDamageMult;
            this.cargoIntegrity = clamp(this.cargoIntegrity - dmg, 0, 100);
          }
          ctx.onImpact?.(sev);
        }
      }
    } else {
      const nextPos = offsetLatLng(this.lat, this.lng, this.vx * safeDt, this.vy * safeDt);
      this.lat = nextPos.lat;
      this.lng = nextPos.lng;
      this.agl += this.vz * safeDt;
      this.surfaceHeight = 0;
    }

    // 5. City Flight Perimeter Pushback (always encloses all city POIs + margin)
    if (ctx.city) {
      const maxRadiusM = Math.max(
        2400,
        (ctx.city.radiusKm || 3) * 1450,
        ctx.maxPoiRadiusM || 0
      );
      const distFromCenter = distanceMeters(ctx.city.lat, ctx.city.lng, this.lat, this.lng);
      this.outOfBounds = distFromCenter > maxRadiusM * 0.92;
      if (distFromCenter > maxRadiusM) {
        const pull = (distFromCenter - maxRadiusM) * 0.1;
        const dLat = ctx.city.lat - this.lat;
        const dLng = ctx.city.lng - this.lng;
        const mag = Math.hypot(dLat, dLng) || 1;
        this.lat += (dLat / mag) * (pull / 111000);
        this.lng += (dLng / mag) * (pull / 111000);
        this.vx *= 0.65;
        this.vy *= 0.65;
      }
    }

    // 6. Ground / Rooftop Touchdown Detection
    if (this.agl <= floorAgl) {
      if (this.vz < -9.5 && this.timeAcc - this.lastImpactAt > 0.7) {
        this.lastImpactAt = this.timeAcc;
        const severity = clamp((-this.vz - 8.5) / 14, 0.18, 1.0);
        if (!isFreeFlight && ctx.hasCargo) {
          const dmg = severity * 18 * preset.cargoDamageFactor * stats.cargoDamageMult;
          this.cargoIntegrity = clamp(this.cargoIntegrity - dmg, 0, 100);
        }
        ctx.onImpact?.(severity);
      }
      this.agl = floorAgl;
      if (this.vz < 0) this.vz = 0;
      this.grounded = floorAgl < 2.0;
    } else {
      this.grounded = false;
    }

    // 7. Legal 120m AGL Ceiling (Spanish drone law — Air DGT radar)
    this.aboveLegalCeiling = this.agl > LEGAL_CEILING_M;
    if (this.aboveLegalCeiling && this.timeAcc - this.lastCeilingFineAt > 9.5) {
      this.lastCeilingFineAt = this.timeAcc;
      ctx.onCeilingViolation?.();
    }

    // 8. Cyan Charging Pads (Hover ~18%/s, Land ~30%/s, boosted by Fast-Charge Circuit)
    this.isCharging = false;
    this.chargeRate = 0;
    if (ctx.chargers && ctx.chargers.length > 0) {
      for (const pad of ctx.chargers) {
        const d = distanceMeters(this.lat, this.lng, pad.lat, pad.lng);
        if (d < 24 && this.agl < 26) {
          const baseRate = this.agl < 4.5 ? 30 : 18;
          this.isCharging = true;
          this.chargeRate = baseRate * stats.chargeSpeedMult;
          this.battery = clamp(this.battery + this.chargeRate * safeDt, 0, 100);
          break;
        }
      }
    }

    // 9. Quiet Zones ("Siesta Hour") check
    this.speedMs = Math.hypot(this.vx, this.vy, this.vz);
    this.inQuietZone = false;
    this.quietZoneName = '';
    if (ctx.quietZones && this.agl < 34 && Math.hypot(this.vx, this.vy) > 28) {
      for (const qz of ctx.quietZones) {
        const d = distanceMeters(this.lat, this.lng, qz.lat, qz.lng);
        if (d < (qz.radiusM || 180)) {
          this.inQuietZone = true;
          this.quietZoneName = qz.name;
          break;
        }
      }
    }

    // 10. VIP Spillable Soup tilt check (>30 deg pitch or roll)
    const maxTiltDeg = (Math.max(Math.abs(this.pitch), Math.abs(this.roll)) * 180) / Math.PI;
    this.tiltWarning = Boolean(ctx.isSoupVip && ctx.hasCargo && maxTiltDeg > 30);
    if (this.tiltWarning && !isFreeFlight) {
      const spillDmg = 10 * preset.cargoDamageFactor * stats.cargoDamageMult * safeDt;
      this.cargoIntegrity = clamp(this.cargoIntegrity - spillDmg, 0, 100);
    }

    // 11. Battery & Rotor RPM effort
    const moveLoad = clamp(inMag * 0.55 + Math.max(0, controls.throttle) * 0.5, 0, 1);
    this.throttleEffort = clamp(
      (this.grounded ? 0.18 + moveLoad * 0.45 : 0.44 + moveLoad * 0.42) + (this.isBoosting ? 0.25 : 0),
      0.14,
      1.25
    );
    this.rotorAngle = (this.rotorAngle + (22 + this.throttleEffort * 46) * safeDt) % (Math.PI * 2);

    if (!infiniteBattery && !this.isCharging) {
      const boostDrain = this.isBoosting ? 0.9 * stats.batteryDrainMult : 0;
      const drain =
        (preset.batteryDrainBase *
          stats.batteryDrainMult *
          (this.grounded ? 0.1 : 0.6 + moveLoad * 0.65) +
          boostDrain) *
        safeDt;
      this.battery = clamp(this.battery - drain, 0, 100);
      if (this.battery <= 0) {
        ctx.onBatteryDepleted?.();
      }
    } else if (infiniteBattery) {
      this.battery = 100;
    }
  }
}
