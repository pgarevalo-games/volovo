import {
  COSMETIC_FRAMES,
  LED_THEMES,
  UPGRADE_CATALOG,
  areCosmeticsUnlocked,
  getProfile,
  purchaseUpgrade,
  resetAllProgress,
  saveProfile,
} from '../state/storage.js';
import { t } from '../i18n.js';

export class GarageModal {
  constructor({ modalEl, sound, onProfileChanged, onUpgradePurchased, onResetDone }) {
    this.modalEl = modalEl;
    this.sound = sound;
    this.onProfileChanged = onProfileChanged;
    this.onUpgradePurchased = onUpgradePurchased;
    this.onResetDone = onResetDone;
    this._resetArmed = false;
  }

  open() {
    this._resetArmed = false;
    this.render();
    this.modalEl.classList.remove('hidden');
  }

  close() {
    this.modalEl.classList.add('hidden');
  }

  render() {
    const profile = getProfile();
    const cosmeticsOpen = areCosmeticsUnlocked(profile);
    const body = this.modalEl.querySelector('.garage-body');
    const walletEl = this.modalEl.querySelector('.garage-wallet');
    walletEl.textContent = `€${profile.earnings}`;

    const effectText = (u, lv) => {
      if (u.key === 'battery') return t('up_battery_eff', { pct: (lv - 1) * 15 });
      if (u.key === 'charger') return t('up_charger_eff', { top: 20 + (lv - 1) * 5, mult: (1 + (lv - 1) * 0.2).toFixed(1) });
      if (u.key === 'gimbal') return t('up_gimbal_eff', { pct: (lv - 1) * 15 });
      if (u.key === 'motors') return t('up_motors_eff', { pct: (lv - 1) * 7 });
      return t('up_stabilizer_eff', { pct: (lv - 1) * 35 });
    };

    const upgradesHtml = UPGRADE_CATALOG.map((u) => {
      const lv = profile.upgrades[u.key] || 1;
      const isMax = lv >= u.maxLevel;
      const cost = isMax ? 0 : u.costs[lv];
      const canAfford = !isMax && profile.earnings >= cost;
      const pips = Array.from({ length: u.maxLevel }, (_, i) =>
        `<span class="lvl-pip ${i < lv ? 'filled' : ''}"></span>`
      ).join('');

      return `
        <div class="garage-card">
          <div class="garage-card-head">
            <span class="garage-icon">${u.icon}</span>
            <div class="garage-info">
              <div class="garage-name">${t(`up_${u.key}_name`)} <span class="garage-lv">Lv ${lv}/${u.maxLevel}</span></div>
              <div class="garage-desc">${t(`up_${u.key}_desc`)}</div>
              <div class="garage-stat">${effectText(u, lv)}</div>
            </div>
          </div>
          <div class="garage-card-foot">
            <div class="lvl-pips">${pips}</div>
            <button class="btn ${isMax ? 'ghost' : canAfford ? 'primary' : 'disabled'} buy-upgrade-btn"
              data-key="${u.key}" ${isMax || !canAfford ? 'disabled' : ''}>
              ${isMax ? t('garageMaxed') : t('garageUpgradeBtn', { cost })}
            </button>
          </div>
        </div>
      `;
    }).join('');

    const framesHtml = COSMETIC_FRAMES.map((f) => {
      const unlocked = f.unlockedByDefault || cosmeticsOpen;
      const active = profile.cosmeticFrame === f.id;
      return `
        <button class="cosmetic-chip ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}"
          data-frame="${f.id}" ${unlocked ? '' : 'disabled'}>
          <span class="swatch" style="background:${f.color}; border-color:${f.accent}"></span>
          <span>${t(`frame_${f.id}`)}</span>
          ${unlocked ? (active ? `<small>${t('garageEquipped')}</small>` : '') : '<small>🔒</small>'}
        </button>
      `;
    }).join('');

    const ledsHtml = LED_THEMES.map((l) => {
      const unlocked = l.unlockedByDefault || cosmeticsOpen;
      const active = profile.ledColor === l.id;
      return `
        <button class="cosmetic-chip ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}"
          data-led="${l.id}" ${unlocked ? '' : 'disabled'}>
          <span class="swatch led" style="background:${l.hex}; box-shadow:0 0 8px ${l.hex}"></span>
          <span>${t(`led_${l.id}`)}</span>
          ${unlocked ? (active ? `<small>${t('garageEquipped')}</small>` : '') : '<small>🔒</small>'}
        </button>
      `;
    }).join('');

    const progressNote = cosmeticsOpen
      ? t('garageCosmeticsOpen')
      : t('garageCosmeticsLocked', { d: profile.deliveriesCompleted, e: profile.totalEarned });

    body.innerHTML = `
      <div class="garage-stats-strip">
        <span>${t('garageDeliveries')} <strong>${profile.deliveriesCompleted}</strong></span>
        <span>${t('garageEarned')} <strong>€${profile.totalEarned}</strong></span>
      </div>
      <div class="garage-grid">${upgradesHtml}</div>

      <div class="garage-section">
        <h4>${t('garageCosmeticsTitle')}</h4>
        <p class="garage-note">${progressNote}</p>
        <div class="cosmetic-row">${framesHtml}</div>
        <div class="cosmetic-row">${ledsHtml}</div>
      </div>

      <div class="garage-danger">
        <div>
          <strong>${t('garageResetTitle')}</strong>
          <div class="garage-note">${t('garageResetDesc')}</div>
        </div>
        <div class="danger-actions">
          <button type="button" class="btn danger" id="resetSaveBtn">
            ${this._resetArmed ? t('garageResetConfirm') : t('garageResetBtn')}
          </button>
        </div>
      </div>
    `;

    body.querySelectorAll('.buy-upgrade-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        const res = purchaseUpgrade(key);
        if (res.ok) {
          this.sound?.playPayoutSound();
          this.onProfileChanged?.(res.profile);
          this.onUpgradePurchased?.({ key, newLevel: res.newLevel, cost: res.cost });
          this.render();
        }
      });
    });

    body.querySelectorAll('[data-frame]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = getProfile();
        p.cosmeticFrame = btn.dataset.frame;
        saveProfile(p);
        this.sound?.playPickupChime();
        this.onProfileChanged?.(p);
        this.render();
      });
    });

    body.querySelectorAll('[data-led]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = getProfile();
        p.ledColor = btn.dataset.led;
        saveProfile(p);
        this.sound?.playPickupChime();
        this.onProfileChanged?.(p);
        this.render();
      });
    });

    const resetBtn = body.querySelector('#resetSaveBtn');
    resetBtn.addEventListener('click', () => {
      if (!this._resetArmed) {
        this._resetArmed = true;
        resetBtn.textContent = t('garageResetConfirm');
        return;
      }
      resetAllProgress({ keepToken: false });
      this._resetArmed = false;
      this.close();
      this.onResetDone?.();
    });
  }
}
