// 100% Procedural Web Audio API sound engine (zero external audio files)

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.running = false;
    this.masterGain = null;
    this.rotorGain = null;
    this.rotorOsc1 = null;
    this.rotorOsc2 = null;
    this.rotorNoiseGain = null;
    this.rotorFilter = null;
    this._lastLowBattBeep = 0;
    this._lastChargePulse = 0;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.42;
    this.masterGain.connect(this.ctx.destination);

    // Continuous quadcopter rotor hum synth
    this.rotorGain = this.ctx.createGain();
    this.rotorGain.gain.value = 0;
    this.rotorGain.connect(this.masterGain);

    this.rotorFilter = this.ctx.createBiquadFilter();
    this.rotorFilter.type = 'bandpass';
    this.rotorFilter.frequency.value = 260;
    this.rotorFilter.Q.value = 1.4;
    this.rotorFilter.connect(this.rotorGain);

    this.rotorOsc1 = this.ctx.createOscillator();
    this.rotorOsc1.type = 'sawtooth';
    this.rotorOsc1.frequency.value = 95;

    this.rotorOsc2 = this.ctx.createOscillator();
    this.rotorOsc2.type = 'triangle';
    this.rotorOsc2.frequency.value = 192;

    const oscMix = this.ctx.createGain();
    oscMix.gain.value = 0.22;
    this.rotorOsc1.connect(oscMix);
    this.rotorOsc2.connect(oscMix);
    oscMix.connect(this.rotorFilter);

    // Filtered air-whoosh noise for propellers
    const bufLen = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    this.rotorNoiseGain = this.ctx.createGain();
    this.rotorNoiseGain.gain.value = 0.16;
    noiseSrc.connect(this.rotorNoiseGain);
    this.rotorNoiseGain.connect(this.rotorFilter);

    this.rotorOsc1.start();
    this.rotorOsc2.start();
    noiseSrc.start();
    this.running = true;
  }

  updateRotor(throttleEffort, speedMs, active, { lowBattery = false, charging = false } = {}) {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    if (!active || this.muted) {
      this.rotorGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    const safeThr = Number.isFinite(throttleEffort) ? Math.max(0.05, Math.min(1.5, throttleEffort)) : 0.4;
    const safeSpd = Number.isFinite(speedMs) ? Math.max(0, Math.min(250, speedMs)) : 0;
    const speedFactor = Math.min(1.4, safeSpd / 72);
    const pitchBase = 88 + safeThr * 110 + speedFactor * 52;
    this.rotorOsc1.frequency.setTargetAtTime(pitchBase, now, 0.06);
    this.rotorOsc2.frequency.setTargetAtTime(pitchBase * 2.02, now, 0.06);
    this.rotorFilter.frequency.setTargetAtTime(240 + safeThr * 480 + speedFactor * 340, now, 0.07);
    this.rotorGain.gain.setTargetAtTime(0.08 + Math.min(0.24, safeThr * 0.15), now, 0.08);

    // Periodic low-battery cockpit warning beep (<20%)
    if (lowBattery && !charging && now - this._lastLowBattBeep > 2.3) {
      this._lastLowBattBeep = now;
      this.playLowBatteryBeep();
    }

    // Subtle charging crystal hum
    if (charging && now - this._lastChargePulse > 0.9) {
      this._lastChargePulse = now;
      this._tone(640, 0.12, 'sine', 0.07, 0);
      this._tone(960, 0.14, 'sine', 0.05, 0.07);
    }
  }

  _tone(freq, dur, type = 'sine', vol = 0.25, delay = 0, endFreq = null) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noiseBurst(dur, filterFreq, filterType = 'bandpass', vol = 0.25, delay = 0) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(f);
    f.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  playPickupChime() {
    this.unlock();
    this._tone(523.25, 0.16, 'triangle', 0.28, 0);
    this._tone(659.25, 0.18, 'triangle', 0.28, 0.09);
    this._tone(783.99, 0.22, 'sine', 0.3, 0.18);
    this._tone(1046.5, 0.32, 'sine', 0.24, 0.27);
  }

  playPayoutSound() {
    this.unlock();
    // Cash-register ding + coin cascade
    this._tone(1318.5, 0.18, 'sine', 0.3, 0);
    this._tone(1760.0, 0.35, 'sine', 0.32, 0.08);
    this._tone(2093.0, 0.42, 'triangle', 0.22, 0.16);
    this._noiseBurst(0.08, 4200, 'highpass', 0.14, 0);
  }

  playDiscoveryChime() {
    this.unlock();
    this._tone(587.33, 0.2, 'sine', 0.24, 0);
    this._tone(739.99, 0.22, 'sine', 0.24, 0.08);
    this._tone(880.0, 0.25, 'sine', 0.24, 0.16);
    this._tone(1174.66, 0.42, 'triangle', 0.26, 0.24);
  }

  playMasteryFanfare() {
    this.unlock();
    // Bright triumphant C-major celebratory fanfare
    this._tone(523.25, 0.18, 'triangle', 0.28, 0);
    this._tone(659.25, 0.18, 'triangle', 0.28, 0.09);
    this._tone(783.99, 0.2, 'triangle', 0.3, 0.18);
    this._tone(1046.5, 0.36, 'sine', 0.32, 0.28);
    this._tone(1318.5, 0.44, 'sine', 0.24, 0.38);
    this._tone(1567.98, 0.52, 'triangle', 0.22, 0.46);
  }

  playBumpThud(severity = 0.5) {
    this.unlock();
    const vol = 0.25 + severity * 0.35;
    this._tone(125, 0.18, 'sine', vol, 0, 38);
    this._noiseBurst(0.14, 240, 'lowpass', vol * 0.85, 0);
  }

  playSpeedCameraShutter() {
    this.unlock();
    // Crisp camera shutter snap + radar warning chirp
    this._noiseBurst(0.045, 3200, 'bandpass', 0.36, 0);
    this._noiseBurst(0.045, 2200, 'bandpass', 0.3, 0.06);
    this._tone(980, 0.12, 'square', 0.14, 0.12, 740);
  }

  playPostcardShutter() {
    this.unlock();
    this._noiseBurst(0.04, 3400, 'bandpass', 0.32, 0);
    this._noiseBurst(0.05, 1900, 'bandpass', 0.26, 0.055);
    this._tone(880, 0.14, 'sine', 0.16, 0.11);
  }

  playLowBatteryBeep() {
    this._tone(920, 0.09, 'square', 0.12, 0);
    this._tone(920, 0.09, 'square', 0.12, 0.13);
  }

  playQuizResult(correct) {
    this.unlock();
    if (correct) {
      this._tone(523.25, 0.15, 'triangle', 0.26, 0);
      this._tone(659.25, 0.15, 'triangle', 0.26, 0.1);
      this._tone(783.99, 0.2, 'triangle', 0.28, 0.2);
      this._tone(1046.5, 0.38, 'sine', 0.28, 0.3);
    } else {
      this._tone(280, 0.18, 'triangle', 0.22, 0, 210);
    }
  }
}
