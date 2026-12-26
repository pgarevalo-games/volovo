import { getGhostReplay, saveGhostReplay } from '../state/storage.js';
import { lerp, normalizeAngleRad } from '../utils/geo.js';

export class GhostReplaySystem {
  constructor() {
    this.cityId = null;
    this.bestGhost = null;
    this.recording = [];
    this.isRecording = false;
    this.elapsed = 0;
    this._sampleAcc = 0;
  }

  loadCity(cityId) {
    this.cityId = cityId;
    this.bestGhost = getGhostReplay(cityId);
    this.stopRecording();
  }

  startRecording() {
    this.recording = [];
    this.elapsed = 0;
    this._sampleAcc = 0;
    this.isRecording = true;
  }

  stopRecording() {
    this.isRecording = false;
    this.recording = [];
    this.elapsed = 0;
  }

  step(dt, physics, showGhost = true) {
    if (this.isRecording) {
      this.elapsed += dt;
      this._sampleAcc += dt;
      if (this._sampleAcc >= 0.16 && this.recording.length < 1200) {
        this._sampleAcc = 0;
        this.recording.push([
          Number(this.elapsed.toFixed(2)),
          Number(physics.lat.toFixed(6)),
          Number(physics.lng.toFixed(6)),
          Number(physics.agl.toFixed(1)),
          Number(physics.yaw.toFixed(3)),
          Number(physics.pitch.toFixed(3)),
          Number(physics.roll.toFixed(3)),
        ]);
      }
    }

    if (!showGhost || !this.bestGhost || !Array.isArray(this.bestGhost.samples) || this.bestGhost.samples.length < 2) {
      return null;
    }

    const samples = this.bestGhost.samples;
    const totalDur = samples[samples.length - 1][0] || 1;
    const t = this.isRecording ? this.elapsed : (performance.now() / 1000) % totalDur;
    if (t > totalDur) return null;

    // Find segment [a, b] containing t
    let lo = 0;
    let hi = samples.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (samples[mid][0] <= t) lo = mid;
      else hi = mid;
    }

    const a = samples[lo];
    const b = samples[hi];
    const span = Math.max(0.001, b[0] - a[0]);
    const f = Math.max(0, Math.min(1, (t - a[0]) / span));
    const dyaw = normalizeAngleRad(b[4] - a[4]);

    return {
      lat: lerp(a[1], b[1], f),
      lng: lerp(a[2], b[2], f),
      agl: lerp(a[3], b[3], f),
      yaw: a[4] + dyaw * f,
      pitch: lerp(a[5], b[5], f),
      roll: lerp(a[6], b[6], f),
    };
  }

  finishAndMaybeSave(orderLabel) {
    if (!this.isRecording || !this.cityId || this.recording.length < 4) {
      this.stopRecording();
      return { isNewPB: false, duration: 0 };
    }
    const duration = Number(this.elapsed.toFixed(1));
    const prevBest = this.bestGhost?.duration;
    const isNewPB = !prevBest || duration < prevBest;

    if (isNewPB) {
      const data = {
        duration,
        orderLabel,
        savedAt: Date.now(),
        samples: this.recording,
      };
      saveGhostReplay(this.cityId, data);
      this.bestGhost = data;
    }

    this.stopRecording();
    return { isNewPB, duration, prevBest };
  }
}
