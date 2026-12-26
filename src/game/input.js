import { clamp } from '../utils/geo.js';

export function isTouchDevice() {
  return (
    'ontouchstart' in window ||
    (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
    window.matchMedia?.('(pointer: coarse)')?.matches
  );
}

export class InputManager {
  constructor({ onCameraCycle, onPostcard, onMuteToggle, onPauseToggle }) {
    this.callbacks = { onCameraCycle, onPostcard, onMuteToggle, onPauseToggle };
    this.keys = new Set();
    this.controlMode = 'auto'; // auto | touch | keys
    this.touchActive = false;
    this.gamepadName = '';

    // Mode 2 virtual thumbstick states: left (throttle/yaw), right (pitch/roll)
    this.leftStick = { x: 0, y: 0, pointerId: null };
    this.rightStick = { x: 0, y: 0, pointerId: null };
    this.touchBoostHeld = false;
    this._lastWDownAt = 0;
    this._doubleTapWBoost = false;
    this._prevGpButtons = {};

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = () => this.keys.clear();

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }

  setControlMode(mode) {
    this.controlMode = mode || 'auto';
    this._syncTouchVisibility();
  }

  bindTouchSticks(leftEl, rightEl, containerEl, boostBtnEl = null) {
    this.touchContainer = containerEl;
    this._setupStick(leftEl, this.leftStick);
    this._setupStick(rightEl, this.rightStick);
    if (boostBtnEl) {
      const start = (e) => {
        e.preventDefault();
        this.touchBoostHeld = true;
        boostBtnEl.classList.add('active');
      };
      const end = () => {
        this.touchBoostHeld = false;
        boostBtnEl.classList.remove('active');
      };
      boostBtnEl.addEventListener('pointerdown', start);
      boostBtnEl.addEventListener('pointerup', end);
      boostBtnEl.addEventListener('pointercancel', end);
      boostBtnEl.addEventListener('pointerleave', end);
    }
    this._syncTouchVisibility();
  }

  _syncTouchVisibility() {
    const show =
      this.controlMode === 'touch' ||
      (this.controlMode === 'auto' && isTouchDevice());
    this.touchActive = show;
    if (this.touchContainer) {
      this.touchContainer.classList.toggle('hidden', !show);
    }
  }

  _setupStick(baseEl, state) {
    if (!baseEl) return;
    const knob = baseEl.querySelector('.stick-knob');
    const maxR = 44;

    const updateKnob = (clientX, clientY) => {
      const rect = baseEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      state.x = clamp(dx / maxR, -1, 1);
      state.y = clamp(-dy / maxR, -1, 1); // Up = +1
      if (knob) {
        knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      }
    };

    const resetKnob = () => {
      state.x = 0;
      state.y = 0;
      state.pointerId = null;
      if (knob) knob.style.transform = 'translate(0px, 0px)';
    };

    baseEl.addEventListener('pointerdown', (e) => {
      if (state.pointerId !== null) return;
      e.preventDefault();
      state.pointerId = e.pointerId;
      baseEl.setPointerCapture?.(e.pointerId);
      updateKnob(e.clientX, e.clientY);
    });

    baseEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== state.pointerId) return;
      e.preventDefault();
      updateKnob(e.clientX, e.clientY);
    });

    const endHandler = (e) => {
      if (e.pointerId !== state.pointerId) return;
      resetKnob();
    };
    baseEl.addEventListener('pointerup', endHandler);
    baseEl.addEventListener('pointercancel', endHandler);
  }

  _isTypingTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  _onKeyDown(e) {
    if (this._isTypingTarget(e.target)) return;

    const code = e.code;
    if (
      code === 'Space' ||
      code === 'Tab' ||
      code === 'Backspace' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (code === 'KeyW') {
        const now = performance.now();
        if (now - this._lastWDownAt < 270) {
          this._doubleTapWBoost = true;
        }
        this._lastWDownAt = now;
      }
      if (code === 'KeyC' || code === 'KeyV') this.callbacks.onCameraCycle?.();
      else if (code === 'KeyP') this.callbacks.onPostcard?.();
      else if (code === 'KeyM') this.callbacks.onMuteToggle?.();
      else if (code === 'Escape') this.callbacks.onPauseToggle?.();
    }
    this.keys.add(code);
  }

  _onKeyUp(e) {
    if (!this._isTypingTarget(e.target) && (e.code === 'Space' || e.code === 'Tab')) {
      e.preventDefault();
    }
    this.keys.delete(e.code);
    if (e.code === 'KeyW') this._doubleTapWBoost = false;
  }

  _deadzone(v, dz = 0.12) {
    if (Math.abs(v) < dz) return 0;
    return ((Math.abs(v) - dz) / (1 - dz)) * Math.sign(v);
  }

  poll() {
    let pitch = 0;
    let roll = 0;
    let yaw = 0;
    let throttle = 0;
    let boost = Boolean(
      this.keys.has('KeyF') ||
      this.keys.has('Tab') ||
      this._doubleTapWBoost ||
      this.touchBoostHeld
    );

    // 1. Desktop Keyboard
    if (this.keys.has('KeyW')) pitch += 1;
    if (this.keys.has('KeyS')) pitch -= 1;
    if (this.keys.has('KeyD')) roll += 1;
    if (this.keys.has('KeyA')) roll -= 1;
    if (this.keys.has('KeyE') || this.keys.has('ArrowRight')) yaw += 1;
    if (this.keys.has('KeyQ') || this.keys.has('ArrowLeft')) yaw -= 1;
    if (this.keys.has('Space') || this.keys.has('ArrowUp')) throttle += 1;
    if (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('ArrowDown')) {
      throttle -= 1;
    }

    // 2. Virtual Dual Touch Thumbsticks (Mode 2)
    if (Math.abs(this.leftStick.y) > 0.04) throttle += this.leftStick.y;
    if (Math.abs(this.leftStick.x) > 0.04) yaw += this.leftStick.x;
    if (Math.abs(this.rightStick.y) > 0.04) pitch += this.rightStick.y;
    if (Math.abs(this.rightStick.x) > 0.04) roll += this.rightStick.x;

    // 3. Gamepad API (Xbox / PlayStation / USB FPV Mode 2)
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let activePad = null;
    for (const p of pads) {
      if (p && p.connected) {
        activePad = p;
        break;
      }
    }
    if (activePad) {
      this.gamepadName = activePad.id.slice(0, 28);
      const ax = activePad.axes || [];
      // Mode 2 standard mapping: Left stick = Yaw (0) & Throttle (-1), Right stick = Roll (2) & Pitch (-3)
      const gpYaw = this._deadzone(ax[0] || 0);
      const gpThr = this._deadzone(-(ax[1] || 0));
      const gpRoll = this._deadzone(ax[2] || 0);
      const gpPitch = this._deadzone(-(ax[3] || 0));

      yaw += gpYaw;
      throttle += gpThr;
      roll += gpRoll;
      pitch += gpPitch;

      // Edge-triggered Gamepad buttons: Y/Triangle (3) or R1 (5) = Camera, X/Square (2) = Postcard, Start (9) = Pause
      // Hold R2/RT (7) or A/Cross (0) = Turbo Boost!
      if (activePad.buttons[7]?.pressed || activePad.buttons[0]?.pressed) {
        boost = true;
      }
      const camBtn = Boolean(activePad.buttons[3]?.pressed || activePad.buttons[5]?.pressed);
      const picBtn = Boolean(activePad.buttons[2]?.pressed);
      const pauseBtn = Boolean(activePad.buttons[9]?.pressed);

      if (camBtn && !this._prevGpButtons.cam) this.callbacks.onCameraCycle?.();
      if (picBtn && !this._prevGpButtons.pic) this.callbacks.onPostcard?.();
      if (pauseBtn && !this._prevGpButtons.pause) this.callbacks.onPauseToggle?.();

      this._prevGpButtons = { cam: camBtn, pic: picBtn, pause: pauseBtn };
    } else {
      this.gamepadName = '';
    }

    return {
      pitch: clamp(pitch, -1, 1),
      roll: clamp(roll, -1, 1),
      yaw: clamp(yaw, -1, 1),
      throttle: clamp(throttle, -1, 1),
      boost,
    };
  }
}
