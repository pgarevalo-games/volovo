import { AUTONOMOUS_COMMUNITIES } from '../data/landmarks.js';
import {
  getCityStamps,
  getMasteredProvinces,
  getPostcards,
  getRegionalStamps,
  getUnlockedProvinces,
} from '../state/storage.js';
import { t } from '../i18n.js';

export class AlbumModal {
  constructor({ modalEl, cities }) {
    this.modalEl = modalEl;
    this.cities = cities;
    this.activeTab = 'postcards'; // postcards | passport
  }

  open(tab = 'postcards') {
    this.activeTab = tab;
    this.render();
    this.modalEl.classList.remove('hidden');
  }

  close() {
    this.modalEl.classList.add('hidden');
  }

  render() {
    const body = this.modalEl.querySelector('.album-body');
    const postcards = getPostcards();
    const cityStamps = new Set(getCityStamps());
    const regionalStamps = new Set(getRegionalStamps());
    const unlocked = new Set(getUnlockedProvinces());
    const mastered = new Set(getMasteredProvinces());

    const tabsHtml = `
      <div class="album-tabs">
        <button class="tab-btn ${this.activeTab === 'postcards' ? 'active' : ''}" data-tab="postcards">
          ${t('albumTabPostcards', { n: postcards.length })}
        </button>
        <button class="tab-btn ${this.activeTab === 'passport' ? 'active' : ''}" data-tab="passport">
          ${t('albumTabPassport', { c: cityStamps.size, r: regionalStamps.size })}
        </button>
      </div>
    `;

    let contentHtml = '';
    if (this.activeTab === 'postcards') {
      if (postcards.length === 0) {
        contentHtml = `
          <div class="empty-state">
            <div class="empty-icon">📸</div>
            <h4>${t('albumEmptyTitle')}</h4>
            <p>${t('albumEmptyDesc')}</p>
          </div>
        `;
      } else {
        contentHtml = `
          <div class="postcard-grid">
            ${postcards
              .map(
                (card) => `
              <div class="postcard-item">
                <img src="${card.dataUrl}" alt="${card.landmarkName}" loading="lazy" />
                <div class="postcard-meta">
                  <div class="pc-title">${card.landmarkName} ${card.stamped ? `<span class="pc-stamp">${t('albumStampBadge')}</span>` : ''}</div>
                  <div class="pc-loc">${card.cityName} (${card.province}) · ${card.region}</div>
                  ${card.fact ? `<div class="pc-fact">${card.fact}</div>` : ''}
                  <div class="pc-foot">
                    <span>${new Date(card.timestamp).toLocaleDateString()}</span>
                    <a href="${card.dataUrl}" download="volovo-${card.cityId}-${card.id}.jpg" class="pc-dl">${t('albumSaveJpg')}</a>
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `;
      }
    } else {
      const regHtml = AUTONOMOUS_COMMUNITIES.map((ac) => {
        const isStamped = regionalStamps.has(ac.id);
        const uCount = ac.provinces.filter((id) => unlocked.has(id)).length;
        const mCount = ac.provinces.filter((id) => mastered.has(id)).length;
        return `
          <div class="passport-region ${isStamped ? 'earned' : ''}">
            <div class="pr-badge">${ac.badge}</div>
            <div class="pr-info">
              <div class="pr-name">${ac.name}</div>
              <div class="pr-sub">${t('albumRegSub', { u: uCount, m: mCount, t: ac.provinces.length })}</div>
            </div>
            <div class="pr-reward">${isStamped ? t('albumEarned') : `+€${ac.bonus}`}</div>
          </div>
        `;
      }).join('');

      const cityStampChips = this.cities
        .map((c) => {
          const has = cityStamps.has(c.id);
          return `<span class="stamp-chip ${has ? 'earned' : ''}" title="${c.province}, ${c.region}">${has ? '🏅' : '○'} ${c.name}</span>`;
        })
        .join('');

      contentHtml = `
        <h4 class="passport-heading">${t('albumRegHeading', { n: regionalStamps.size })}</h4>
        <div class="passport-region-grid">${regHtml}</div>
        <h4 class="passport-heading">${t('albumCityHeading', { n: cityStamps.size })}</h4>
        <div class="city-stamp-grid">${cityStampChips}</div>
      `;
    }

    body.innerHTML = tabsHtml + contentHtml;
    body.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.tab;
        this.render();
      });
    });
  }
}
