import spainSvg from '../data/spainSvgPaths.json';
import { AUTONOMOUS_COMMUNITIES, EASY_CHALLENGE_CLUSTERS } from '../data/landmarks.js';
import { compassDirection, matchesAnswer } from '../utils/geo.js';
import { addEarnings, unlockProvince } from '../state/storage.js';
import { localizeCityHint, t } from '../i18n.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  return n;
}

export class GeographyQuizModal {
  constructor({ modalEl, cities, sound, onUnlocked }) {
    this.modalEl = modalEl;
    this.cities = cities;
    this.cityById = new Map(cities.map((c) => [c.id, c]));
    this.sound = sound;
    this.onUnlocked = onUnlocked;
  }

  open(targetCity, difficulty = 'easy') {
    this.targetCity = targetCity;
    this.difficulty = difficulty;
    this.solved = false;

    const ac = AUTONOMOUS_COMMUNITIES.find((r) => r.id === targetCity.regionId);
    const content = this.modalEl.querySelector('.quiz-body');
    const titleEl = this.modalEl.querySelector('.quiz-title');
    const badgeEl = this.modalEl.querySelector('.quiz-diff-badge');

    const diffKey = difficulty === 'hard' ? 'diffHard' : difficulty === 'medium' ? 'diffMedium' : 'diffEasy';
    badgeEl.textContent = t(diffKey).toUpperCase();
    badgeEl.className = `quiz-diff-badge diff-${difficulty}`;

    if (difficulty === 'easy') {
      titleEl.textContent = t('quizEasyTitle', { region: ac ? ac.name : targetCity.region });
      this._renderEasy(content, targetCity, ac);
    } else if (difficulty === 'medium') {
      titleEl.textContent = t('quizMedTitle');
      this._renderMedium(content, targetCity);
    } else {
      titleEl.textContent = t('quizHardTitle');
      this._renderHard(content, targetCity);
    }

    this.modalEl.classList.remove('hidden');
  }

  close() {
    this.modalEl.classList.add('hidden');
  }

  _computeZoomViewBox(provinceIds) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const id of provinceIds) {
      const p = spainSvg.provinces[id];
      if (!p) continue;
      const [x, y, w, h] = p.bbox;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + w > maxX) maxX = x + w;
      if (y + h > maxY) maxY = y + h;
    }
    const pad = 42;
    const vx = Math.max(0, minX - pad);
    const vy = Math.max(0, minY - pad);
    const vw = Math.max(130, maxX - minX + pad * 2);
    const vh = Math.max(110, maxY - minY + pad * 2);
    return `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`;
  }

  _buildMiniMapSvg({ focusIds, highlightId = null, interactiveIds = [], onTapProvince = null }) {
    const viewBox = this._computeZoomViewBox(focusIds);
    const svg = svgEl('svg', { viewBox, class: 'quiz-mini-svg' });

    // Background context provinces
    const focusSet = new Set(focusIds);
    const interSet = new Set(interactiveIds);

    for (const [id, geo] of Object.entries(spainSvg.provinces)) {
      const inFocus = focusSet.has(id);
      const isHighlight = id === highlightId;
      const isInteractive = interSet.has(id);

      const g = svgEl('g', {
        class: `q-prov ${inFocus ? 'q-focus' : 'q-bg'} ${isHighlight ? 'q-target' : ''} ${isInteractive ? 'q-clickable' : ''}`,
        'data-id': id,
      });
      g.appendChild(svgEl('path', { d: geo.d }));

      if (geo.isTiny && (inFocus || isHighlight || isInteractive)) {
        g.appendChild(svgEl('circle', { cx: geo.cx, cy: geo.cy, r: 9, class: 'q-tiny-ring' }));
      }

      if (isInteractive && onTapProvince) {
        g.addEventListener('click', () => onTapProvince(id, g));
      }
      svg.appendChild(g);
    }

    return svg;
  }

  _renderEasy(container, targetCity, ac) {
    const clusterIds =
      ac && ac.provinces.length >= 2
        ? ac.provinces
        : EASY_CHALLENGE_CLUSTERS[targetCity.id] || [targetCity.id];

    const regionLabel =
      ac && ac.provinces.length >= 2
        ? t('quizEasyInside', { region: ac.name })
        : t('quizEasyRegion', { region: targetCity.region });

    const capInfo = targetCity.capitalDiffers
      ? t('quizEasyCap', { capital: targetCity.name })
      : '';

    container.innerHTML = `
      <p class="quiz-prompt">
        ${t('quizEasyPrompt', { province: targetCity.province, cap: capInfo, where: regionLabel })}
      </p>
      <div class="quiz-map-frame"></div>
      <div class="quiz-feedback" aria-live="polite">${t('quizEasyIdle')}</div>
    `;

    const frame = container.querySelector('.quiz-map-frame');
    const feedback = container.querySelector('.quiz-feedback');

    const svg = this._buildMiniMapSvg({
      focusIds: clusterIds,
      interactiveIds: clusterIds,
      onTapProvince: (tappedId, groupEl) => {
        if (this.solved) return;
        const tapped = this.cityById.get(tappedId);
        if (!tapped) return;

        if (tappedId === targetCity.id) {
          groupEl.classList.add('q-correct');
          this._handleSuccess(feedback, targetCity, 0);
        } else {
          this.sound?.playQuizResult(false);
          groupEl.classList.add('q-wrong');
          const dirKey = `dir_${compassDirection(tapped.lat, tapped.lng, targetCity.lat, targetCity.lng)}`;
          feedback.className = 'quiz-feedback warn';
          feedback.innerHTML = t('quizEasyMiss', {
            tapped: tapped.province,
            dir: t(dirKey),
            target: targetCity.province,
          });
        }
      },
    });
    frame.appendChild(svg);
  }

  _renderMedium(container, targetCity) {
    const ac = AUTONOMOUS_COMMUNITIES.find((r) => r.id === targetCity.regionId);
    const focusIds =
      ac && ac.provinces.length >= 2
        ? ac.provinces
        : EASY_CHALLENGE_CLUSTERS[targetCity.id] || [targetCity.id];

    // Pick 3 plausible distractors (prefer same region or nearby provinces)
    const sameRegion = this.cities.filter((c) => c.id !== targetCity.id && c.regionId === targetCity.regionId);
    const others = this.cities
      .filter((c) => c.id !== targetCity.id && c.regionId !== targetCity.regionId)
      .sort(() => Math.random() - 0.5);
    const distractors = [...sameRegion.sort(() => Math.random() - 0.5), ...others].slice(0, 3);
    const options = [targetCity, ...distractors].sort(() => Math.random() - 0.5);

    container.innerHTML = `
      <div class="quiz-map-frame"></div>
      <div class="quiz-hint-box">${t('quizMedHintPrefix')} ${localizeCityHint(targetCity)}</div>
      <div class="quiz-choices"></div>
      <div class="quiz-feedback" aria-live="polite">${t('quizMedIdle', { region: targetCity.region })}</div>
    `;

    const frame = container.querySelector('.quiz-map-frame');
    const choicesEl = container.querySelector('.quiz-choices');
    const feedback = container.querySelector('.quiz-feedback');

    frame.appendChild(
      this._buildMiniMapSvg({
        focusIds,
        highlightId: targetCity.id,
      })
    );

    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-choice-btn';
      btn.textContent = opt.capitalDiffers ? `${opt.province} (${opt.name})` : opt.province;
      btn.addEventListener('click', () => {
        if (this.solved) return;
        if (opt.id === targetCity.id) {
          btn.classList.add('correct');
          this._handleSuccess(feedback, targetCity, 15);
        } else {
          this.sound?.playQuizResult(false);
          btn.classList.add('wrong');
          btn.disabled = true;
          feedback.className = 'quiz-feedback warn';
          feedback.innerHTML = t('quizMedMiss', { picked: opt.province });
        }
      });
      choicesEl.appendChild(btn);
    }
  }

  _renderHard(container, targetCity) {
    const ac = AUTONOMOUS_COMMUNITIES.find((r) => r.id === targetCity.regionId);
    const focusIds =
      ac && ac.provinces.length >= 2
        ? ac.provinces
        : EASY_CHALLENGE_CLUSTERS[targetCity.id] || [targetCity.id];

    container.innerHTML = `
      <div class="quiz-map-frame"></div>
      <p class="quiz-prompt">${t('quizHardPrompt')}</p>
      <form class="quiz-input-row">
        <input type="text" class="quiz-text-input" placeholder="${t('quizHardPlaceholder')}" autocomplete="off" />
        <button type="submit" class="btn primary">${t('quizHardCheck')}</button>
      </form>
      <div class="quiz-bonus-slot"></div>
      <div class="quiz-feedback" aria-live="polite">${t('quizHardIdle', { region: targetCity.region })}</div>
    `;

    const frame = container.querySelector('.quiz-map-frame');
    const form = container.querySelector('.quiz-input-row');
    const input = container.querySelector('.quiz-text-input');
    const bonusSlot = container.querySelector('.quiz-bonus-slot');
    const feedback = container.querySelector('.quiz-feedback');

    frame.appendChild(
      this._buildMiniMapSvg({
        focusIds,
        highlightId: targetCity.id,
      })
    );

    setTimeout(() => input.focus(), 60);

    const acceptedProvinces = [targetCity.province, ...(targetCity.altNames || [])];
    if (!targetCity.capitalDiffers) acceptedProvinces.push(targetCity.name);

    let attempts = 0;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.solved) return;
      const val = input.value.trim();
      if (!val) return;
      attempts += 1;

      if (matchesAnswer(val, acceptedProvinces)) {
        input.disabled = true;
        form.querySelector('button').disabled = true;

        if (targetCity.capitalDiffers) {
          this.sound?.playQuizResult(true);
          unlockProvince(targetCity.id);
          feedback.className = 'quiz-feedback success';
          feedback.innerHTML = t('quizHardCorrect', { province: targetCity.province });
          this._renderHardCapitalBonus(bonusSlot, targetCity, feedback);
        } else {
          this._handleSuccess(feedback, targetCity, 25);
        }
      } else {
        this.sound?.playQuizResult(false);
        feedback.className = 'quiz-feedback warn';
        const hint = localizeCityHint(targetCity);
        feedback.innerHTML =
          attempts >= 2
            ? t('quizHardMiss2', { letter: targetCity.province[0], hint })
            : t('quizHardMiss1', { hint });
        input.select();
      }
    });
  }

  _renderHardCapitalBonus(slot, targetCity, feedback) {
    slot.innerHTML = `
      <div class="quiz-bonus-card">
        <div class="bonus-title">${t('quizBonusTitle')}</div>
        <p>${t('quizBonusDesc', { province: targetCity.province })}</p>
        <form class="quiz-input-row bonus-form">
          <input type="text" class="quiz-text-input bonus-input" placeholder="${t('quizBonusPlaceholder')}" autocomplete="off" />
          <button type="submit" class="btn accent">${t('quizBonusClaim')}</button>
          <button type="button" class="btn ghost skip-bonus">${t('quizBonusSkip')}</button>
        </form>
      </div>
    `;
    const bForm = slot.querySelector('.bonus-form');
    const bInput = slot.querySelector('.bonus-input');
    const skipBtn = slot.querySelector('.skip-bonus');
    setTimeout(() => bInput.focus(), 60);

    const acceptedCapitals = [targetCity.name, ...(targetCity.altNames || [])];

    const finishUnlock = (bonusAmount) => {
      this.solved = true;
      if (bonusAmount > 0) addEarnings(bonusAmount);
      this.onUnlocked?.(targetCity, bonusAmount);
      setTimeout(() => this.close(), 1250);
    };

    skipBtn.addEventListener('click', () => {
      feedback.innerHTML = t('quizBonusSkipped', { capital: targetCity.name, province: targetCity.province });
      finishUnlock(25);
    });

    bForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.solved) return;
      if (matchesAnswer(bInput.value, acceptedCapitals)) {
        this.sound?.playPayoutSound();
        feedback.className = 'quiz-feedback success';
        feedback.innerHTML = t('quizBonusWin', { province: targetCity.province, capital: targetCity.name });
        finishUnlock(75);
      } else {
        this.sound?.playQuizResult(false);
        feedback.className = 'quiz-feedback warn';
        feedback.innerHTML = t('quizBonusClose', { letter: targetCity.name[0] });
      }
    });
  }

  _handleSuccess(feedback, targetCity, bonusEuro) {
    this.solved = true;
    this.sound?.playQuizResult(true);
    unlockProvince(targetCity.id);
    if (bonusEuro > 0) addEarnings(bonusEuro);

    const bonusText = bonusEuro > 0 ? t('quizBonusText', { amount: bonusEuro }) : '';
    const capText = targetCity.capitalDiffers
      ? `${targetCity.province} (${targetCity.name})`
      : targetCity.province;
    feedback.className = 'quiz-feedback success';
    feedback.innerHTML = t('quizUnlocked', { place: capText, region: targetCity.region, bonus: bonusText });

    this.onUnlocked?.(targetCity, bonusEuro);
    setTimeout(() => this.close(), 1200);
  }
}
