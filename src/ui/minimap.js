import { distanceMeters, metersDelta } from '../utils/geo.js';

export class MinimapRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.size = 164;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = this.size * dpr;
    canvas.height = this.size * dpr;
    canvas.style.width = `${this.size}px`;
    canvas.style.height = `${this.size}px`;
    this.ctx.scale(dpr, dpr);
  }

  render({ physics, pois, order, discoveredIds, ghostSample, nowMs }) {
    const ctx = this.ctx;
    const S = this.size;
    const cx = S / 2;
    const cy = S / 2;
    const R = S / 2 - 6;

    ctx.clearRect(0, 0, S, S);

    // Circular radar clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10, 15, 28, 0.84)';
    ctx.fill();
    ctx.clip();

    // Auto-scale radar range so active target is nicely visible (between 750m and 3200m)
    let targetObj = null;
    if (order) {
      targetObj = order.phase === 'pickup' ? order.pickup : order.dropoff;
    }
    let radarRangeM = 1100;
    if (targetObj) {
      const d = distanceMeters(physics.lat, physics.lng, targetObj.lat, targetObj.lng);
      radarRangeM = Math.max(850, Math.min(3500, d * 1.25));
    }
    const pxPerM = R / radarRangeM;

    const toXY = (lat, lng) => {
      const { east, north } = metersDelta(physics.lat, physics.lng, lat, lng);
      return {
        x: cx + east * pxPerM,
        y: cy - north * pxPerM,
      };
    };

    // Subtle concentric radar rings + crosshairs
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (const f of [0.33, 0.66, 1.0]) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * f, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - R, cy);
    ctx.lineTo(cx + R, cy);
    ctx.moveTo(cx, cy - R);
    ctx.lineTo(cx, cy + R);
    ctx.stroke();

    // Quiet Zones ("Siesta Hour")
    for (const qz of pois?.quietZones || []) {
      const p = toXY(qz.lat, qz.lng);
      const qr = Math.max(6, (qz.radiusM || 180) * pxPerM);
      ctx.beginPath();
      ctx.arc(p.x, p.y, qr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.18)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Landmarks (gold = undiscovered, emerald = discovered)
    const discSet = new Set(discoveredIds || []);
    for (const lm of pois?.landmarks || []) {
      const p = toXY(lm.lat, lm.lng);
      const isDisc = discSet.has(lm.id);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = isDisc ? '#10b981' : '#f59e0b';
      ctx.fill();
    }

    // Cyan Charging Pads (highlight nearest strongly when battery < 30%)
    const lowBatt = physics.battery < 30;
    let nearestPad = null;
    let nearestPadDist = Infinity;
    for (const pad of pois?.chargers || []) {
      const d = distanceMeters(physics.lat, physics.lng, pad.lat, pad.lng);
      if (d < nearestPadDist) {
        nearestPadDist = d;
        nearestPad = pad;
      }
      const p = toXY(pad.lat, pad.lng);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(p.x, p.y, lowBatt ? 4.2 : 3.0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (lowBatt && nearestPad) {
      const pp = toXY(nearestPad.lat, nearestPad.lng);
      const pulse = 5 + Math.sin(nowMs / 160) * 3;
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pp.x, pp.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, pulse + 2, 0, Math.PI * 2);
      ctx.strokeStyle = '#67e8f9';
      ctx.stroke();
      ctx.restore();
    }

    // Optional Scenic Fly-By Golden Waypoint
    if (order?.phase === 'deliver' && order.scenicWaypoint && !order.scenicWaypoint.collected) {
      const sp = toXY(order.scenicWaypoint.lat, order.scenicWaypoint.lng);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Active Target & Dashed Guide Line
    if (targetObj) {
      const tp = toXY(targetObj.lat, targetObj.lng);
      const col = order.phase === 'pickup' ? '#fbbf24' : '#f472b6';

      // Clamp marker inside radar rim if farther than max range
      const dx = tp.x - cx;
      const dy = tp.y - cy;
      const distPx = Math.hypot(dx, dy);
      const drawX = distPx > R - 8 ? cx + (dx / distPx) * (R - 8) : tp.x;
      const drawY = distPx > R - 8 ? cy + (dy / distPx) * (R - 8) : tp.y;

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(drawX, drawY);
      ctx.stroke();
      ctx.restore();

      const pulseR = 5.5 + Math.sin(nowMs / 180) * 2.2;
      ctx.beginPath();
      ctx.arc(drawX, drawY, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(drawX, drawY, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    // Ghost Drone Blip
    if (ghostSample) {
      const gp = toXY(ghostSample.lat, ghostSample.lng);
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.9)';
      ctx.fill();
    }

    // Player Drone directional chevron at center
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(physics.yaw);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(5.5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5.5, 6);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Radar rim border
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = lowBatt ? 'rgba(34, 211, 238, 0.7)' : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // North indicator & range scale
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', cx, 16);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.font = '600 9px Inter, system-ui, sans-serif';
    ctx.fillText(`${Math.round(radarRangeM)}m`, cx, S - 10);
  }
}
