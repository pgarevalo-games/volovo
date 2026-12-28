import './styles/main.css';
import cities from './data/cities.json';
import {
  addEarnings,
  awardCityStamp,
  evaluateMasteryAndRegions,
  getCachedPois,
  getCityMasteryProgress,
  getCityStamps,
  getDiscoveredLandmarks,
  getDroneStats,
  getGhostReplay,
  getProfile,
  getSettings,
  getUnlockedProvinces,
  incrementCityDeliveries,
  markLandmarkDiscovered,
  savePostcard,
  updateSettings,
} from './state/storage.js';
import { loadCityPois } from './services/poiLoader.js';
import { fetchCityWeather } from './services/weather.js';
import { ThreeSceneEngine } from './game/threeScene.js';
import { DronePhysics } from './game/physics.js';
import { InputManager, isTouchDevice } from './game/input.js';
import { SoundEngine } from './game/audio.js';
import { MissionManager } from './game/missions.js';
import { GhostReplaySystem } from './game/ghost.js';
import { SpainMapView } from './ui/spainMap.js';
import { GeographyQuizModal } from './ui/quizModal.js';
import { MinimapRenderer } from './ui/minimap.js';
import { GarageModal } from './ui/garageModal.js';
import { AlbumModal } from './ui/albumModal.js';
import { distanceMeters } from './utils/geo.js';
import {
  detectDefaultLang,
  getLang,
  localizeCityHint,
  localizeLandmarkFact,
  setLang,
  t,
} from './i18n.js';

const CAMERA_ORDER = ['far', 'close', 'fpv'];
const cameraLabel = (v) => (v === 'close' ? t('camClose') : v === 'fpv' ? t('camFpv') : t('camFar'));
const diffLabel = (d) => (d === 'hard' ? t('diffHard') : d === 'medium' ? t('diffMedium') : t('diffEasy')).toUpperCase();

class VolovoApp {
  constructor() {
    this.cities = cities;
    this.cityById = new Map(cities.map((c) => [c.id, c]));
    this.settings = getSettings();
    this.profile = getProfile();

    this.selectedCity = this.cityById.get('madrid') || cities[0];
    this.activeCity = null;
    this.activePois = null;
    this.activeWeather = null;
    this.cityFlightRadiusM = 4500;
    this._activeMasteryModal = null;

    this.inFlight = false;
    this.paused = false;
    this.rescuing = false;
    this._launching = false;
    this.landscapeHintDismissed = false;

    this.sound = new SoundEngine();
    this.sound.setMuted(this.settings.muted);

    this.physics = new DronePhysics();
    this.missions = new MissionManager();
    this.ghost = new GhostReplaySystem();
    this.scene = new ThreeSceneEngine(
      document.getElementById('gameViewport'),
      document.getElementById('worldLabelLayer')
    );
    this.minimap = new MinimapRenderer(document.getElementById('minimapCanvas'));

    this._factPillTimer = null;
    this._discCardRemainingMs = 0;
    this._discCardPaused = false;
    this._lastFrameMs = performance.now();
    this._hudAcc = 0;
    this._proxCheckAcc = 0;

    this._bindDom();
    this._initUiComponents();
    this._boot();
  }

  _bindDom() {
    this.el = {
      worldLabelLayer: document.getElementById('worldLabelLayer'),
      startScreen: document.getElementById('startScreen'),
      spainSvgHost: document.getElementById('spainSvgHost'),
      mapTooltip: document.getElementById('mapTooltip'),
      regionsList: document.getElementById('regionsList'),
      startWallet: document.getElementById('startWallet'),
      startProgress: document.getElementById('startProgress'),
      selCityRegion: document.getElementById('selCityRegion'),
      selCityName: document.getElementById('selCityName'),
      selCityProv: document.getElementById('selCityProv'),
      selCityStamp: document.getElementById('selCityStamp'),
      selCityMastery: document.getElementById('selCityMastery'),
      selCityLandmarks: document.getElementById('selCityLandmarks'),
      selCityGhost: document.getElementById('selCityGhost'),
      modeSelector: document.getElementById('modeSelector'),
      diffSelector: document.getElementById('diffSelector'),
      timeSelector: document.getElementById('timeSelector'),
      flyNowBtn: document.getElementById('flyNowBtn'),
      launchStatus: document.getElementById('launchStatus'),

      startGarageBtn: document.getElementById('startGarageBtn'),
      startLangBtn: document.getElementById('startLangBtn'),
      hudLangBtn: document.getElementById('hudLangBtn'),
      btnBackHub: document.getElementById('btn-back-hub'),
      installAppWrap: document.getElementById('install-app-wrap'),
      btnInstallApp: document.getElementById('btn-install-app'),
      installIosModal: document.getElementById('installIosModal'),
      installIosCloseX: document.getElementById('installIosCloseX'),
      installIosCloseBtn: document.getElementById('installIosCloseBtn'),
      hudLayer: document.getElementById('hudLayer'),
      hudCityName: document.getElementById('hudCityName'),
      hudCitySub: document.getElementById('hudCitySub'),
      hudExplorerBtn: document.getElementById('hudExplorerBtn'),
      hudDiscCount: document.getElementById('hudDiscCount'),
      hudMasteryChip: document.getElementById('hudMasteryChip'),
      hudMasteryIcon: document.getElementById('hudMasteryIcon'),
      hudMasteryText: document.getElementById('hudMasteryText'),
      hudWeatherIcon: document.getElementById('hudWeatherIcon'),
      hudWindText: document.getElementById('hudWindText'),
      hudWindArrow: document.getElementById('hudWindArrow'),

      hudOrderCard: document.getElementById('hudOrderCard'),
      hudOrderPhase: document.getElementById('hudOrderPhase'),
      hudOrderVip: document.getElementById('hudOrderVip'),
      hudOrderScenic: document.getElementById('hudOrderScenic'),
      hudOrderDist: document.getElementById('hudOrderDist'),
      hudOrderTimer: document.getElementById('hudOrderTimer'),
      hudOrderToggleBtn: document.getElementById('hudOrderToggleBtn'),
      hudOrderTarget: document.getElementById('hudOrderTarget'),
      hudOrderTitle: document.getElementById('hudOrderTitle'),
      hudOrderSub: document.getElementById('hudOrderSub'),
      hudVipMeter: document.getElementById('hudVipMeter'),
      hudVipMeterLabel: document.getElementById('hudVipMeterLabel'),
      hudVipMeterFill: document.getElementById('hudVipMeterFill'),

      hudFreeFlightCard: document.getElementById('hudFreeFlightCard'),
      teleportSelect: document.getElementById('teleportSelect'),
      teleportGoBtn: document.getElementById('teleportGoBtn'),

      hudEarnings: document.getElementById('hudEarnings'),
      hudDiffBadge: document.getElementById('hudDiffBadge'),
      hudCameraBtn: document.getElementById('hudCameraBtn'),
      hudCameraLabel: document.getElementById('hudCameraLabel'),
      hudPhotoBtn: document.getElementById('hudPhotoBtn'),
      hudMuteBtn: document.getElementById('hudMuteBtn'),
      hudGarageBtn: document.getElementById('hudGarageBtn'),
      hudAlbumBtn: document.getElementById('hudAlbumBtn'),
      hudPauseBtn: document.getElementById('hudPauseBtn'),

      explorerDrawer: document.getElementById('explorerDrawer'),
      explorerTitle: document.getElementById('explorerTitle'),
      explorerGoalBox: document.getElementById('explorerGoalBox'),
      explorerList: document.getElementById('explorerList'),
      explorerCloseBtn: document.getElementById('explorerCloseBtn'),

      masteryModal: document.getElementById('masteryModal'),
      masteryKicker: document.getElementById('masteryKicker'),
      masteryTitle: document.getElementById('masteryTitle'),
      masteryLead: document.getElementById('masteryLead'),
      masteryDeliveryNote: document.getElementById('masteryDeliveryNote'),
      masteryRegionBanner: document.getElementById('masteryRegionBanner'),
      masteryStats: document.getElementById('masteryStats'),
      masteryStampTip: document.getElementById('masteryStampTip'),
      masteryCloseBtn: document.getElementById('masteryCloseBtn'),
      masteryGoMapBtn: document.getElementById('masteryGoMapBtn'),
      masteryKeepFlyingBtn: document.getElementById('masteryKeepFlyingBtn'),

      flightWarnings: document.getElementById('flightWarnings'),
      hudBattFill: document.getElementById('hudBattFill'),
      hudBattNum: document.getElementById('hudBattNum'),
      hudCargoRow: document.getElementById('hudCargoRow'),
      hudCargoFill: document.getElementById('hudCargoFill'),
      hudCargoNum: document.getElementById('hudCargoNum'),
      hudAltNum: document.getElementById('hudAltNum'),
      hudSpdNum: document.getElementById('hudSpdNum'),
      hudGamepadTag: document.getElementById('hudGamepadTag'),

      fpvReticle: document.getElementById('fpvReticle'),
      fpvHorizonWrap: document.getElementById('fpvHorizonWrap'),
      fpvHeading: document.getElementById('fpvHeading'),

      factPill: document.getElementById('factPill'),
      cameraFlash: document.getElementById('cameraFlash'),
      boostVignette: document.getElementById('boostVignette'),
      rescueOverlay: document.getElementById('rescueOverlay'),
      rescueMsg: document.getElementById('rescueMsg'),

      discoveryCard: document.getElementById('discoveryCard'),
      discCloseBtn: document.getElementById('discCloseBtn'),
      discBadge: document.getElementById('discBadge'),
      discLandmark: document.getElementById('discLandmark'),
      discGeo: document.getElementById('discGeo'),
      discFact: document.getElementById('discFact'),
      discPayout: document.getElementById('discPayout'),
      discTimerFill: document.getElementById('discTimerFill'),

      touchControls: document.getElementById('touchControls'),
      leftStick: document.getElementById('leftStick'),
      rightStick: document.getElementById('rightStick'),
      touchBoostBtn: document.getElementById('touchBoostBtn'),
      landscapeHint: document.getElementById('landscapeHint'),
      dismissLandscapeBtn: document.getElementById('dismissLandscapeBtn'),

      settingsModal: document.getElementById('settingsModal'),
      settingsModalTitle: document.getElementById('settingsModalTitle'),
      settingsCloseBtn: document.getElementById('settingsCloseBtn'),
      setTimeOfDay: document.getElementById('setTimeOfDay'),
      setLiveWind: document.getElementById('setLiveWind'),
      setInfBattery: document.getElementById('setInfBattery'),
      setShowGhost: document.getElementById('setShowGhost'),
      setControlMode: document.getElementById('setControlMode'),
      setMobileLowRes: document.getElementById('setMobileLowRes'),
      setUnlockAll: document.getElementById('setUnlockAll'),
      inFlightPauseActions: document.getElementById('inFlightPauseActions'),
      resumeFlightBtn: document.getElementById('resumeFlightBtn'),
      returnToMapBtn: document.getElementById('returnToMapBtn'),
    };
  }

  _initUiComponents() {
    this.input = new InputManager({
      onCameraCycle: () => {
        if (this.inFlight && !this.paused) this.cycleCameraView();
      },
      onPostcard: () => {
        if (this.inFlight && !this.paused) this.capturePostcard();
      },
      onMuteToggle: () => this.toggleMute(),
      onPauseToggle: () => {
        if (this.el.masteryModal && !this.el.masteryModal.classList.contains('hidden')) {
          this.closeAllModalsAndResume();
          return;
        }
        if (!this.el.discoveryCard.classList.contains('hidden')) {
          this.hideDiscoveryCard();
          return;
        }
        if (this.inFlight) {
          if (this.paused) this.closeAllModalsAndResume();
          else this.openSettingsModal(true);
        }
      },
    });
    this.input.bindTouchSticks(
      this.el.leftStick,
      this.el.rightStick,
      this.el.touchControls,
      this.el.touchBoostBtn
    );
    this.input.setControlMode(this.settings.controlMode);

    this.spainMap = new SpainMapView({
      svgHost: this.el.spainSvgHost,
      tooltipEl: this.el.mapTooltip,
      regionListEl: this.el.regionsList,
      cities: this.cities,
      onSelectUnlocked: (city) => {
        this.selectedCity = city;
        this._refreshStartScreenCard();
        this.scene.previewCity(city);
      },
      onSelectLocked: (city) => {
        this.sound.unlock();
        this.quizModal.open(city, this.settings.difficulty);
      },
    });
    this.spainMap.setUnlockAllMode(this.settings.unlockAllMode);

    this.quizModal = new GeographyQuizModal({
      modalEl: document.getElementById('quizModal'),
      cities: this.cities,
      sound: this.sound,
      onUnlocked: (city, bonusAmount) => {
        this.profile = getProfile();
        this.selectedCity = city;
        this.spainMap.setSelectedCity(city.id);
        this._refreshStartScreenCard();
        this.scene.previewCity(city);
        this.trackEvent('province_unlock', {
          city: city.id,
          province: city.province,
          region: city.region,
          difficulty: this.settings.difficulty,
          bonus: bonusAmount || 0,
        });
      },
    });

    this.garageModal = new GarageModal({
      modalEl: document.getElementById('garageModal'),
      sound: this.sound,
      onProfileChanged: (profile) => {
        this.profile = profile;
        this._syncWalletUi();
        this.scene.rebuildDroneModel(profile);
      },
      onUpgradePurchased: ({ key, newLevel, cost }) => {
        this.trackEvent('upgrade_purchase', {
          upgrade: key,
          level: newLevel,
          cost,
        });
      },
      onResetDone: () => {
        this.profile = getProfile();
        this.settings = getSettings();
        this.selectedCity = this.cityById.get('madrid') || this.cities[0];
        this.spainMap.setUnlockAllMode(this.settings.unlockAllMode);
        this.spainMap.setSelectedCity('madrid');
        this.returnToStartScreen();
      },
    });

    this.albumModal = new AlbumModal({
      modalEl: document.getElementById('albumModal'),
      cities: this.cities,
    });

    this._wireStartEvents();
    this._wireHudEvents();
    this._wireModalEvents();
    this._wireOrientationHint();
  }

  _wireStartEvents() {
    this._bindSegControl(this.el.modeSelector, this.settings.gameMode, (val) => {
      this.settings = updateSettings({ gameMode: val });
      this._refreshStartScreenCard();
    });
    this._bindSegControl(this.el.diffSelector, this.settings.difficulty, (val) => {
      this.settings = updateSettings({ difficulty: val });
    });
    this._bindSegControl(this.el.timeSelector, this.settings.timeOfDay, (val) => {
      this.settings = updateSettings({ timeOfDay: val });
      this.scene.setTimeOfDay(val, this.activeWeather, this.profile);
    });

    this.el.flyNowBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.launchCityFlight(this.selectedCity);
    });

    document.getElementById('startGarageBtn').addEventListener('click', () => {
      this.sound.unlock();
      this.garageModal.open();
    });
    document.getElementById('startAlbumBtn').addEventListener('click', () => {
      this.sound.unlock();
      this.albumModal.open('postcards');
    });
    document.getElementById('startSettingsBtn').addEventListener('click', () => {
      this.sound.unlock();
      this.openSettingsModal(false);
    });

    const toggleLang = () => {
      const next = getLang() === 'es' ? 'en' : 'es';
      this.settings = updateSettings({ lang: next });
      setLang(next, { persistShared: true });
      this._refreshLanguageEverywhere();
      this.trackEvent('language_change', { lang: next });
    };
    this.el.startLangBtn?.addEventListener('click', toggleLang);
    this.el.hudLangBtn?.addEventListener('click', toggleLang);

    // Mobile PWA install button & iOS home-screen guide modal
    this.el.btnInstallApp?.addEventListener('click', () => {
      this._handleInstallAppClick();
    });
    this.el.installIosCloseX?.addEventListener('click', () => this._closeInstallIosModal());
    this.el.installIosCloseBtn?.addEventListener('click', () => this._closeInstallIosModal());
    this.el.installIosModal?.addEventListener('click', (e) => {
      if (e.target === this.el.installIosModal) this._closeInstallIosModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.el.installIosModal && !this.el.installIosModal.classList.contains('hidden')) {
        this._closeInstallIosModal();
      }
    });
  }

  trackEvent(name, params) {
    if (typeof window.pgTrack === 'function') {
      window.pgTrack(name, Object.assign({ game: 'volovo', lang: getLang() }, params));
    }
  }

  _isStandaloneMode() {
    const mqStandalone =
      typeof window.matchMedia === 'function' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches);
    const iosStandalone = typeof window.navigator !== 'undefined' && window.navigator.standalone === true;
    return Boolean(mqStandalone || iosStandalone);
  }

  _isIosMobileBrowser() {
    if (typeof window.navigator === 'undefined') return false;
    const ua = String(window.navigator.userAgent || '');
    const isIosUa = /iphone|ipad|ipod/i.test(ua);
    const isIpadOs = window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
    return isIosUa || isIpadOs;
  }

  _updateHubBackLinkVisibility() {
    if (!this.el.btnBackHub) return;
    this.el.btnBackHub.classList.toggle('hidden', this._isStandaloneMode());
  }

  _updateInstallButtonVisibility() {
    if (!this.el.installAppWrap) return;
    if (this._isStandaloneMode()) {
      this.el.installAppWrap.classList.add('hidden');
      return;
    }
    const canInstall = Boolean(this._deferredInstallPrompt) || this._isIosMobileBrowser();
    this.el.installAppWrap.classList.toggle('hidden', !canInstall);
  }

  _updateStandaloneUI() {
    this._updateHubBackLinkVisibility();
    this._updateInstallButtonVisibility();
  }

  _openInstallIosModal() {
    this.el.installIosModal?.classList.remove('hidden');
  }

  _closeInstallIosModal() {
    this.el.installIosModal?.classList.add('hidden');
  }

  async _handleInstallAppClick() {
    if (this._deferredInstallPrompt) {
      const promptEvent = this._deferredInstallPrompt;
      this._deferredInstallPrompt = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        this.trackEvent('pwa_install', {
          platform: 'native_prompt',
          outcome: choice && choice.outcome ? choice.outcome : 'unknown',
        });
      } catch {}
      this._updateInstallButtonVisibility();
      return;
    }

    if (this._isIosMobileBrowser()) {
      this.trackEvent('pwa_install', {
        platform: 'ios_guide',
        outcome: 'guide_opened',
      });
      this._openInstallIosModal();
    }
  }

  _initPwaSupport() {
    this._deferredInstallPrompt = null;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this._deferredInstallPrompt = e;
      this._updateInstallButtonVisibility();
    });

    window.addEventListener('appinstalled', () => {
      this._deferredInstallPrompt = null;
      this._closeInstallIosModal();
      this._updateStandaloneUI();
      this.trackEvent('pwa_install', {
        platform: 'native_prompt',
        outcome: 'installed',
      });
    });

    if (typeof window.matchMedia === 'function') {
      ['(display-mode: standalone)', '(display-mode: fullscreen)', '(display-mode: minimal-ui)'].forEach((query) => {
        const mq = window.matchMedia(query);
        if (mq && typeof mq.addEventListener === 'function') {
          mq.addEventListener('change', () => this._updateStandaloneUI());
        }
      });
    }

    this._updateStandaloneUI();

    const isSecureHost =
      window.location &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');
    if (isSecureHost && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const registerSw = () => {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
      };
      if (document.readyState === 'complete') {
        registerSw();
      } else {
        window.addEventListener('load', registerSw, { once: true });
      }
    }
  }

  _refreshLanguageEverywhere() {
    this._refreshStartScreenCard();
    if (this.inFlight) {
      this._syncFlightHudStatic();
      if (!this.el.explorerDrawer.classList.contains('hidden')) {
        this._renderExplorerDrawer();
      }
      if (this.missions.activeOrder) {
        this.scene.updateMissionBeacons(this.missions.activeOrder);
      }
      // Refresh world charge pad tags
      this.scene.activeLabels.forEach((rec) => {
        if (rec.el.classList.contains('tag-charge')) rec.el.textContent = t('worldChargePad');
      });
      if (this.scene.ghostLabelEl) this.scene.ghostLabelEl.textContent = t('worldGhost');
    }
    if (!document.getElementById('garageModal').classList.contains('hidden')) {
      this.garageModal.render();
    }
    if (!document.getElementById('albumModal').classList.contains('hidden')) {
      this.albumModal.render();
    }
    if (!this.el.settingsModal.classList.contains('hidden')) {
      this.el.settingsModalTitle.textContent = this.inFlight ? t('settingsPausedTitle') : t('settingsTitle');
    }
    if (this._activeMasteryModal && this.el.masteryModal && !this.el.masteryModal.classList.contains('hidden')) {
      this._renderMasteryModal();
    }
  }

  _bindSegControl(container, initialVal, onChange) {
    const btns = container.querySelectorAll('button');
    const sync = (val) => btns.forEach((b) => b.classList.toggle('active', b.dataset.val === val));
    sync(initialVal);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        sync(btn.dataset.val);
        onChange(btn.dataset.val);
      });
    });
  }

  _wireHudEvents() {
    // Blur HUD buttons after click so Space (climb) NEVER re-clicks a focused button!
    this.el.hudLayer.addEventListener('click', (e) => {
      if (e.target.closest('button')) {
        document.activeElement?.blur?.();
      }
    });

    this.el.hudCameraBtn.addEventListener('click', () => this.cycleCameraView());
    this.el.hudPhotoBtn.addEventListener('click', () => this.capturePostcard());
    this.el.hudMuteBtn.addEventListener('click', () => this.toggleMute());
    this.el.hudGarageBtn.addEventListener('click', () => {
      this.paused = true;
      this.input.keys.clear();
      this.garageModal.open();
    });
    this.el.hudAlbumBtn.addEventListener('click', () => {
      this.paused = true;
      this.input.keys.clear();
      this.albumModal.open('postcards');
    });
    this.el.hudPauseBtn.addEventListener('click', () => this.openSettingsModal(true));

    this.el.hudMasteryChip?.addEventListener('click', () => {
      if (!this.activeCity) return;
      const prog = getCityMasteryProgress(this.activeCity.id);
      if (prog.mastered) {
        this.openMasteryModal({ mode: 'summary' });
      } else {
        this.el.explorerDrawer.classList.toggle('hidden');
        if (!this.el.explorerDrawer.classList.contains('hidden')) {
          this._renderExplorerDrawer();
        }
      }
    });

    this.el.hudOrderCard.addEventListener('click', () => {
      this._setOrderCardExpanded(!this.el.hudOrderCard.classList.contains('is-expanded'));
    });

    this.el.hudExplorerBtn.addEventListener('click', () => {
      this.el.explorerDrawer.classList.toggle('hidden');
      if (!this.el.explorerDrawer.classList.contains('hidden')) {
        this._renderExplorerDrawer();
      }
    });
    this.el.explorerCloseBtn.addEventListener('click', () => {
      this.el.explorerDrawer.classList.add('hidden');
    });

    this.el.teleportGoBtn.addEventListener('click', () => {
      const id = this.el.teleportSelect.value;
      const lm = this.activePois?.landmarks?.find((l) => l.id === id);
      if (!lm) return;
      const safeAlt = lm.id === 'mad-cuatro-torres' ? 98 : lm.id === 'bcn-sagrada' ? 72 : lm.id === 'pal-cristo' ? 56 : 44;
      this.physics.teleportTo(lm.lat, lm.lng, safeAlt);
      this.showFactPill(t('pillTeleport', { name: lm.name, fact: localizeLandmarkFact(lm, this.activeCity) }), 4500);
    });

    this.el.discCloseBtn.addEventListener('click', () => this.hideDiscoveryCard());
    this.el.discoveryCard.addEventListener('mouseenter', () => { this._discCardPaused = true; });
    this.el.discoveryCard.addEventListener('mouseleave', () => { this._discCardPaused = false; });
  }

  _wireModalEvents() {
    document.getElementById('quizCloseBtn').addEventListener('click', () => this.quizModal.close());
    document.getElementById('garageCloseBtn').addEventListener('click', () => {
      this.garageModal.close();
      if (this.inFlight) this.paused = false;
    });
    document.getElementById('albumCloseBtn').addEventListener('click', () => {
      this.albumModal.close();
      if (this.inFlight) this.paused = false;
    });
    this.el.settingsCloseBtn.addEventListener('click', () => this.closeAllModalsAndResume());
    this.el.resumeFlightBtn.addEventListener('click', () => this.closeAllModalsAndResume());
    this.el.returnToMapBtn.addEventListener('click', () => {
      this.el.settingsModal.classList.add('hidden');
      this.returnToStartScreen();
    });

    this.el.masteryCloseBtn?.addEventListener('click', () => this.closeAllModalsAndResume());
    this.el.masteryKeepFlyingBtn?.addEventListener('click', () => this.closeAllModalsAndResume());
    this.el.masteryGoMapBtn?.addEventListener('click', () => {
      this.el.masteryModal?.classList.add('hidden');
      this._activeMasteryModal = null;
      this.returnToStartScreen();
    });
    this.el.masteryModal?.addEventListener('click', (e) => {
      if (e.target === this.el.masteryModal) this.closeAllModalsAndResume();
    });

    this.el.setTimeOfDay.addEventListener('change', () => {
      this.settings = updateSettings({ timeOfDay: this.el.setTimeOfDay.value });
      this.scene.setTimeOfDay(this.settings.timeOfDay, this.activeWeather, this.profile);
      this._syncStartSelectors();
    });
    this.el.setLiveWind.addEventListener('change', () => {
      this.settings = updateSettings({ useLiveWind: this.el.setLiveWind.checked });
    });
    this.el.setInfBattery.addEventListener('change', () => {
      this.settings = updateSettings({ freeFlightInfiniteBattery: this.el.setInfBattery.checked });
    });
    this.el.setShowGhost.addEventListener('change', () => {
      this.settings = updateSettings({ showGhost: this.el.setShowGhost.checked });
      if (!this.settings.showGhost) this.scene.updateGhostPose(null);
    });
    this.el.setControlMode.addEventListener('change', () => {
      this.settings = updateSettings({ controlMode: this.el.setControlMode.value });
      this.input.setControlMode(this.settings.controlMode);
    });
    this.el.setMobileLowRes.addEventListener('change', () => {
      this.settings = updateSettings({ mobileLowRes: this.el.setMobileLowRes.checked });
      this.scene.applyMobileResolution(this.settings.mobileLowRes);
    });
    this.el.setUnlockAll.addEventListener('change', () => {
      this.settings = updateSettings({ unlockAllMode: this.el.setUnlockAll.checked });
      this.spainMap.setUnlockAllMode(this.settings.unlockAllMode);
      this._refreshStartScreenCard();
    });
  }

  _wireOrientationHint() {
    const check = () => {
      const show =
        !this.landscapeHintDismissed &&
        isTouchDevice() &&
        window.innerHeight > window.innerWidth &&
        window.innerWidth < 760;
      this.el.landscapeHint.classList.toggle('hidden', !show);
    };
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    this.el.dismissLandscapeBtn.addEventListener('click', () => {
      this.landscapeHintDismissed = true;
      this.el.landscapeHint.classList.add('hidden');
    });
    check();
  }

  _boot() {
    const initialLang = detectDefaultLang(this.settings.lang);
    setLang(initialLang);
    this._initPwaSupport();
    this._syncMuteIcon();
    this.scene.init({
      mapStyle: 'voyager',
      mobileLowRes: this.settings.mobileLowRes,
    });
    this.scene.rebuildDroneModel(this.profile);
    this.scene.setTimeOfDay(this.settings.timeOfDay, null, this.profile);
    this.scene.previewCity(this.selectedCity);
    this.returnToStartScreen();
    requestAnimationFrame((t) => this._loop(t));
  }

  returnToStartScreen() {
    this.inFlight = false;
    this.paused = false;
    this._activeMasteryModal = null;
    this.el.masteryModal?.classList.add('hidden');
    this.missions.clearOrder();
    this.ghost.stopRecording();
    this.scene.updateGhostPose(null);
    this.hideDiscoveryCard();
    this.el.hudLayer.classList.add('hidden');
    this.el.worldLabelLayer.classList.add('hidden');
    this.el.fpvReticle.classList.add('hidden');
    this.el.boostVignette.classList.add('hidden');
    this.el.explorerDrawer.classList.add('hidden');
    this._setOrderCardExpanded(false);
    this.el.startScreen.classList.remove('hidden');
    this.spainMap.setSelectedCity(this.selectedCity.id);
    this._syncStartSelectors();
    this._refreshStartScreenCard();
    this.sound.updateRotor(0, 0, false);
  }

  _syncStartSelectors() {
    const sync = (el, val) => el.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.val === val));
    sync(this.el.modeSelector, this.settings.gameMode);
    sync(this.el.diffSelector, this.settings.difficulty);
    sync(this.el.timeSelector, this.settings.timeOfDay);
  }

  _refreshStartScreenCard() {
    this.profile = getProfile();
    const city = this.selectedCity;
    const unlocked = getUnlockedProvinces();
    const disc = getDiscoveredLandmarks(city.id);
    const hasStamp = getCityStamps().includes(city.id);
    const ghost = getGhostReplay(city.id);

    this.el.startWallet.textContent = `€${this.profile.earnings}`;
    this.el.startProgress.textContent = this.settings.unlockAllMode
      ? t('startFreeMode')
      : `${unlocked.length}/52`;

    this.el.selCityRegion.textContent = city.region;
    this.el.selCityName.textContent = city.name;
    this.el.selCityProv.textContent = city.capitalDiffers
      ? t('capitalOf', { province: city.province })
      : t('provOf', { province: city.province });

    this.el.selCityStamp.textContent = hasStamp ? t('cityStamped') : t('noStamp');
    this.el.selCityStamp.classList.toggle('earned', hasStamp);
    this.el.selCityStamp.title = t('cityStampTip');

    const prog = getCityMasteryProgress(city.id);
    if (this.el.selCityMastery) {
      this.el.selCityMastery.textContent = prog.mastered
        ? t('masteryCardDone')
        : t('masteryCardTodo', { d: prog.deliveries, req: prog.deliveriesReq });
      this.el.selCityMastery.classList.toggle('is-mastered', prog.mastered);
    }

    const cachedPois = getCachedPois(city.name);
    const expectedTotal =
      city.id === 'madrid'
        ? 17
        : city.id === 'palencia' || city.id === 'barcelona'
          ? 6
          : Math.max(6, cachedPois?.landmarks?.length || 0, disc.length);
    this.el.selCityLandmarks.textContent = `${disc.length} / ${expectedTotal}`;
    this.el.selCityGhost.textContent = ghost ? `${ghost.duration}s PB` : t('noRecordYet');

    this.el.flyNowBtn.textContent =
      this.settings.gameMode === 'free'
        ? t('ctaFreeFlight', { city: city.name })
        : t('ctaDelivery', { city: city.name });
    this.el.launchStatus.textContent = '';

    this.spainMap.refresh();
  }

  async launchCityFlight(city) {
    if (this._launching || !city) return;
    this._launching = true;
    this.el.flyNowBtn.disabled = true;
    document.activeElement?.blur?.();
    this.el.launchStatus.textContent = t('statusBuilding', { city: city.name });

    try {
      const [pois, weather] = await Promise.all([
        loadCityPois(city, (msg) => { this.el.launchStatus.textContent = msg; }),
        fetchCityWeather(city.lat, city.lng),
      ]);

      this.activeCity = city;
      this.activePois = pois;
      this.activeWeather = weather;

      // Ensure city flight perimeter always encloses every landmark, pickup, and charger + margin
      let farthestPoiM = 0;
      for (const list of [pois.landmarks, pois.pickups, pois.chargers]) {
        for (const pt of list || []) {
          const d = distanceMeters(city.lat, city.lng, pt.lat, pt.lng);
          if (d > farthestPoiM) farthestPoiM = d;
        }
      }
      this.cityFlightRadiusM = Math.max(2400, (city.radiusKm || 3) * 1450, farthestPoiM + 1600);

      const discIds = getDiscoveredLandmarks(city.id);
      this.scene.setMapStyle('voyager');
      this.scene.loadCityWorld(city, pois, discIds);
      this.scene.setTimeOfDay(this.settings.timeOfDay, weather, this.profile);
      this.scene.rebuildDroneModel(this.profile);

      const spawnPt = pois.chargers?.[0] || city;
      this.physics.reset(spawnPt.lat, spawnPt.lng, 0, 30);
      this.scene.setCameraView(this.settings.cameraView || 'far');

      this.ghost.loadCity(city.id);
      this.missions.setCity(city, pois);

      if (this.settings.gameMode === 'delivery') {
        this._spawnNextOrder();
      } else {
        this.missions.clearOrder();
        this.scene.updateMissionBeacons(null);
        this._populateTeleportSelect();
      }

      this.el.startScreen.classList.add('hidden');
      this.el.hudLayer.classList.remove('hidden');
      this.el.worldLabelLayer.classList.remove('hidden');
      this._setOrderCardExpanded(false);
      this._syncFlightHudStatic();
      this._updateLiveHud(null);
      this.inFlight = true;
      this.paused = false;
      this.rescuing = false;
      this._lastFrameMs = performance.now();

      this.showFactPill(
        t('pillWelcome', {
          city: city.name,
          province: city.province,
          region: city.region,
          icon: weather.icon,
          wind: Math.round(weather.windSpeedKmh),
        }),
        4000
      );

      this.trackEvent('game_start', {
        city: city.id,
        province: city.province,
        region: city.region,
        mode: this.settings.gameMode,
        difficulty: this.settings.difficulty,
        map_style: 'voyager',
        time_of_day: this.settings.timeOfDay,
      });
    } catch (err) {
      console.error('Flight launch failed:', err);
      this.el.launchStatus.textContent = t('statusError');
    } finally {
      this._launching = false;
      this.el.flyNowBtn.disabled = false;
    }
  }

  _spawnNextOrder() {
    if (!this.activeCity || !this.activePois) return;
    const discIds = getDiscoveredLandmarks(this.activeCity.id);
    const order = this.missions.generateOrder({
      droneLat: this.physics.lat,
      droneLng: this.physics.lng,
      difficulty: this.settings.difficulty,
      discoveredIds: discIds,
    });
    this.scene.updateMissionBeacons(order);
    this.ghost.stopRecording();
  }

  _populateTeleportSelect() {
    const sel = this.el.teleportSelect;
    sel.innerHTML = '';
    for (const lm of this.activePois?.landmarks || []) {
      const opt = document.createElement('option');
      opt.value = lm.id;
      opt.textContent = `★ ${lm.name}`;
      sel.appendChild(opt);
    }
  }

  _syncFlightHudStatic() {
    const c = this.activeCity;
    if (!c) return;
    this.el.hudCityName.textContent = c.name;
    this.el.hudCitySub.textContent = c.capitalDiffers
      ? `${c.province} · ${c.region}`
      : c.region;

    const w = this.activeWeather;
    if (w) {
      this.el.hudWeatherIcon.textContent = w.icon;
      this.el.hudWindText.textContent = `${Math.round(w.windSpeedKmh)} km/h`;
      this.el.hudWindArrow.style.transform = `rotate(${Math.round((w.windDirectionDeg + 180) % 360)}deg)`;
    }

    const isFree = this.settings.gameMode === 'free';
    this.el.hudOrderCard.classList.toggle('hidden', isFree);
    this.el.hudFreeFlightCard.classList.toggle('hidden', !isFree);
    this.el.hudCargoRow.classList.toggle('hidden', isFree);

    this.el.hudDiffBadge.textContent = diffLabel(this.settings.difficulty);
    this.el.hudCameraLabel.textContent = cameraLabel(this.scene.cameraView);
    this.el.fpvReticle.classList.toggle('hidden', this.scene.cameraView !== 'fpv');

    this._syncWalletUi();
    this._syncDiscoveredCountUi();
    this._syncMasteryHudUi();
    this._syncOrderToggleUi();
  }

  _setOrderCardExpanded(expanded) {
    if (!this.el.hudOrderCard) return;
    this.el.hudOrderCard.classList.toggle('is-expanded', Boolean(expanded));
    this._syncOrderToggleUi();
  }

  _syncOrderToggleUi() {
    if (!this.el.hudOrderToggleBtn || !this.el.hudOrderCard) return;
    const expanded = this.el.hudOrderCard.classList.contains('is-expanded');
    this.el.hudOrderToggleBtn.setAttribute('aria-expanded', String(expanded));
    this.el.hudOrderToggleBtn.setAttribute('aria-label', t(expanded ? 'orderCollapseAria' : 'orderExpandAria'));
    this.el.hudOrderToggleBtn.textContent = expanded ? '▴' : '▾';
  }

  _syncWalletUi() {
    this.el.hudEarnings.textContent = `€${this.profile.earnings}`;
    this.el.startWallet.textContent = `€${this.profile.earnings}`;
  }

  _syncDiscoveredCountUi() {
    if (!this.activeCity || !this.activePois) return;
    const total = this.activePois.landmarks.length;
    const disc = getDiscoveredLandmarks(this.activeCity.id);
    const matched = this.activePois.landmarks.filter((l) => disc.includes(l.id)).length;
    this.el.hudDiscCount.textContent = `${matched}/${total}`;
  }

  _syncMasteryHudUi() {
    if (!this.activeCity || !this.el.hudMasteryChip) return;
    const prog = getCityMasteryProgress(this.activeCity.id);
    this.el.hudMasteryChip.classList.toggle('is-mastered', prog.mastered);
    if (prog.mastered) {
      this.el.hudMasteryIcon.textContent = '★';
      this.el.hudMasteryText.textContent = t('hudMasteryDone');
      this.el.hudMasteryChip.title = t('hudMasteryTitleDone');
    } else if (this.settings.gameMode === 'free') {
      this.el.hudMasteryIcon.textContent = '🏁';
      this.el.hudMasteryText.textContent = t('hudMasteryFree', {
        l: Math.min(prog.discoveredCount, prog.landmarksReq),
        req: prog.landmarksReq,
      });
      this.el.hudMasteryChip.title = t('hudMasteryTitleTodo', {
        dReq: prog.deliveriesReq,
        lReq: prog.landmarksReq,
      });
    } else {
      this.el.hudMasteryIcon.textContent = '🏁';
      this.el.hudMasteryText.textContent = t('hudMasteryDelivery', {
        d: Math.min(prog.deliveries, prog.deliveriesReq),
        req: prog.deliveriesReq,
      });
      this.el.hudMasteryChip.title = t('hudMasteryTitleTodo', {
        dReq: prog.deliveriesReq,
        lReq: prog.landmarksReq,
      });
    }
  }

  _renderExplorerDrawer() {
    if (!this.activeCity || !this.activePois) return;
    const discSet = new Set(getDiscoveredLandmarks(this.activeCity.id));
    const prog = getCityMasteryProgress(this.activeCity.id);
    const hasStamp = getCityStamps().includes(this.activeCity.id);

    this.el.explorerTitle.textContent = t('explorerTitle', { city: this.activeCity.name });
    if (this.el.explorerGoalBox) {
      this.el.explorerGoalBox.innerHTML = `
        <div class="exp-goal-row">
          <span class="exp-goal-badge ${prog.mastered ? 'done' : ''}">
            ${prog.mastered ? t('explorerGoalMastered') : t('explorerGoalTodo')}
          </span>
          <small>${prog.deliveries}/${prog.deliveriesReq} 📦 · ${prog.discoveredCount}/${prog.landmarksReq} ★</small>
        </div>
        <div class="exp-goal-sub">
          ${prog.mastered ? (hasStamp ? t('explorerStampEarned') : t('explorerStampTodo')) : t('explorerGoalDetail', {
            d: prog.deliveries,
            dReq: prog.deliveriesReq,
            l: prog.discoveredCount,
            lReq: prog.landmarksReq,
          })}
        </div>
        <button type="button" class="btn small ${prog.mastered ? 'primary' : 'ghost'} exp-map-btn" id="expBackMapBtn">
          ${t('explorerBackMapBtn')}
        </button>
      `;
      this.el.explorerGoalBox.querySelector('#expBackMapBtn')?.addEventListener('click', () => {
        this.returnToStartScreen();
      });
    }

    this.el.explorerList.innerHTML = this.activePois.landmarks
      .map((lm) => {
        const isD = discSet.has(lm.id);
        return `
          <div class="exp-item ${isD ? 'discovered' : ''}">
            <span>${isD ? '✓' : '★'} ${lm.name}</span>
            <small>${isD ? t('explorerFound') : t('explorerGoldRing')}</small>
          </div>
        `;
      })
      .join('');
  }

  openMasteryModal({ mode = 'mastered', earnedRegions = [], delivery = null } = {}) {
    if (!this.activeCity || !this.el.masteryModal) return;
    this._activeMasteryModal = { mode, earnedRegions, delivery };
    this.paused = true;
    this.input.keys.clear();
    this.el.explorerDrawer.classList.add('hidden');
    this.hideDiscoveryCard();
    if (mode !== 'summary') {
      this.sound.playMasteryFanfare();
    }
    this._renderMasteryModal();
    this.el.masteryModal.classList.remove('hidden');
  }

  _renderMasteryModal() {
    if (!this.activeCity || !this._activeMasteryModal) return;
    const { mode, earnedRegions = [], delivery = null } = this._activeMasteryModal;
    const city = this.activeCity;
    const prog = getCityMasteryProgress(city.id);
    const totalLm = this.activePois?.landmarks?.length || Math.max(6, prog.discoveredCount);
    const discIds = getDiscoveredLandmarks(city.id);
    const matchedLm = this.activePois?.landmarks
      ? this.activePois.landmarks.filter((l) => discIds.includes(l.id)).length
      : prog.discoveredCount;
    const hasStamp = getCityStamps().includes(city.id);

    const isComplete = mode === 'complete';
    const isSummary = mode === 'summary';

    this.el.masteryKicker.textContent = isComplete
      ? t('masteryKickerComplete')
      : isSummary
        ? t('masteryKickerSummary')
        : t('masteryKickerDone');
    this.el.masteryKicker.classList.toggle('is-complete', isComplete);

    this.el.masteryTitle.textContent = isComplete
      ? t('masteryTitleComplete', { city: city.name })
      : t('masteryTitleDone', { city: city.name });

    this.el.masteryLead.innerHTML = isComplete
      ? t('masteryLeadComplete', { city: city.name, total: totalLm })
      : isSummary
        ? t('masteryLeadSummary', { province: city.province, city: city.name })
        : t('masteryLeadDone', { province: city.province, city: city.name });

    if (delivery) {
      this.el.masteryDeliveryNote.innerHTML = t('masteryDeliveryLine', {
        dropoff: delivery.dropoff.name,
        payout: delivery.totalPayout,
      });
      this.el.masteryDeliveryNote.classList.remove('hidden');
    } else {
      this.el.masteryDeliveryNote.classList.add('hidden');
    }

    if (earnedRegions && earnedRegions.length > 0) {
      const ac = earnedRegions[0];
      this.el.masteryRegionBanner.innerHTML = t('masteryRegionBonus', {
        badge: ac.badge,
        name: ac.name,
        bonus: ac.bonus,
      });
      this.el.masteryRegionBanner.classList.remove('hidden');
    } else {
      this.el.masteryRegionBanner.classList.add('hidden');
    }

    this.el.masteryStats.innerHTML = `
      <div class="mastery-stat-box ${prog.deliveries >= prog.deliveriesReq ? 'earned' : ''}">
        <span>${t('masteryStatDeliveries')}</span>
        <strong>${prog.deliveries}</strong>
      </div>
      <div class="mastery-stat-box ${matchedLm >= totalLm ? 'earned' : ''}">
        <span>${t('masteryStatLandmarks')}</span>
        <strong>${matchedLm}/${totalLm}</strong>
      </div>
      <div class="mastery-stat-box ${hasStamp ? 'earned' : ''}">
        <span>${t('masteryStatStamp')}</span>
        <strong>${hasStamp ? t('masteryStatStampYes') : t('masteryStatStampNo')}</strong>
      </div>
    `;

    this.el.masteryStampTip.innerHTML = hasStamp
      ? t('masteryStampEarnedTip', { city: city.name })
      : t('masteryStampTodoTip', { city: city.name });
    this.el.masteryStampTip.classList.toggle('earned', hasStamp);

    this.el.masteryGoMapBtn.textContent = t('masteryBtnGoMap');
    this.el.masteryKeepFlyingBtn.textContent = t('masteryBtnKeepFlying', { city: city.name });
  }

  cycleCameraView() {
    const idx = CAMERA_ORDER.indexOf(this.scene.cameraView);
    const next = CAMERA_ORDER[(idx + 1) % CAMERA_ORDER.length];
    this.scene.setCameraView(next);
    this.settings = updateSettings({ cameraView: next });
    this.el.hudCameraLabel.textContent = cameraLabel(next);
    this.el.fpvReticle.classList.toggle('hidden', !this.inFlight || next !== 'fpv');
  }

  toggleMute() {
    const muted = !this.settings.muted;
    this.settings = updateSettings({ muted });
    this.sound.setMuted(muted);
    this._syncMuteIcon();
  }

  _syncMuteIcon() {
    this.el.hudMuteBtn.textContent = this.settings.muted ? '🔇' : '🔊';
  }

  openSettingsModal(inFlight) {
    if (inFlight) {
      this.paused = true;
      this.input.keys.clear();
    }
    this.el.settingsModalTitle.textContent = inFlight ? t('settingsPausedTitle') : t('settingsTitle');
    this.el.inFlightPauseActions.classList.toggle('hidden', !inFlight);

    this.el.setTimeOfDay.value = this.settings.timeOfDay;
    this.el.setLiveWind.checked = this.settings.useLiveWind;
    this.el.setInfBattery.checked = this.settings.freeFlightInfiniteBattery;
    this.el.setShowGhost.checked = this.settings.showGhost;
    this.el.setControlMode.value = this.settings.controlMode;
    this.el.setMobileLowRes.checked = this.settings.mobileLowRes;
    this.el.setUnlockAll.checked = this.settings.unlockAllMode;

    this.el.settingsModal.classList.remove('hidden');
  }

  closeAllModalsAndResume() {
    this.el.settingsModal.classList.add('hidden');
    this.el.masteryModal?.classList.add('hidden');
    this._activeMasteryModal = null;
    this.garageModal.close();
    this.albumModal.close();
    document.activeElement?.blur?.();
    if (this.inFlight) this.paused = false;
  }

  showFactPill(html, durationMs = 4200) {
    this.el.factPill.innerHTML = html;
    this.el.factPill.classList.remove('hidden');
    clearTimeout(this._factPillTimer);
    this._factPillTimer = setTimeout(() => {
      this.el.factPill.classList.add('hidden');
    }, durationMs);
  }

  showDiscoveryCard({ badge, landmarkName, city, fact, payoutLine }) {
    this.el.discBadge.textContent = badge;
    this.el.discLandmark.textContent = landmarkName;
    this.el.discGeo.textContent = city.capitalDiffers
      ? `${city.name} (Prov. ${city.province}) · ${city.region}`
      : `${city.name} · ${city.region}`;
    this.el.discFact.textContent = fact;
    this.el.discPayout.textContent = payoutLine;

    this.el.discoveryCard.classList.remove('hidden');
    this._discCardRemainingMs = 3800;
    this._discCardPaused = false;
    this.el.discTimerFill.style.width = '100%';
  }

  hideDiscoveryCard() {
    this.el.discoveryCard.classList.add('hidden');
    this._discCardRemainingMs = 0;
  }

  triggerAirDgtFine() {
    this.sound.playSpeedCameraShutter();
    this.el.cameraFlash.classList.remove('hidden');
    this.el.cameraFlash.style.animation = 'none';
    void this.el.cameraFlash.offsetWidth;
    this.el.cameraFlash.style.animation = '';
    setTimeout(() => this.el.cameraFlash.classList.add('hidden'), 460);

    const fine = this.settings.gameMode === 'free' ? 0 : 15;
    if (fine > 0) {
      this.profile = addEarnings(-fine);
      this._syncWalletUi();
    }
    this.showFactPill(
      fine > 0 ? t('pillAirDgtFine', { fine }) : t('pillAirDgtFree'),
      3800
    );
  }

  triggerBatteryRescue() {
    if (this.rescuing || !this.activePois) return;
    this.rescuing = true;

    let bestPad = this.activePois.chargers?.[0] || this.activeCity;
    let bestDist = Infinity;
    for (const pad of this.activePois.chargers || []) {
      const d = distanceMeters(this.physics.lat, this.physics.lng, pad.lat, pad.lng);
      if (d < bestDist) {
        bestDist = d;
        bestPad = pad;
      }
    }

    const towFee = Math.min(15, this.profile.earnings);
    if (towFee > 0) {
      this.profile = addEarnings(-towFee);
      this._syncWalletUi();
    }

    this.el.rescueMsg.textContent = t('rescueMsg', {
      pad: bestPad.name,
      fee: towFee > 0 ? t('rescueFee', { fee: towFee }) : '',
    });
    this.el.rescueOverlay.classList.remove('hidden');
    this.sound.playBumpThud(0.45);

    setTimeout(() => {
      this.el.rescueOverlay.classList.add('hidden');
      this.rescuing = false;
      if (!this.inFlight) return;
      this.physics.teleportTo(bestPad.lat, bestPad.lng, 12);
      this.physics.battery = 35;
      this.showFactPill(t('pillRescued', { pad: bestPad.name }), 4000);
    }, 1850);
  }

  capturePostcard() {
    if (!this.activeCity || !this.activePois) return;
    this.sound.playPostcardShutter();

    let nearestLm = null;
    let nearestDist = Infinity;
    for (const lm of this.activePois.landmarks || []) {
      const d = distanceMeters(this.physics.lat, this.physics.lng, lm.lat, lm.lng);
      if (d < nearestDist) {
        nearestDist = d;
        nearestLm = lm;
      }
    }

    const insideRing = Boolean(nearestLm && nearestDist < 70 && this.physics.agl < 88);
    const landmarkName = insideRing ? nearestLm.name : t('aerialViewOf', { city: this.activeCity.name });
    const fact = insideRing ? localizeLandmarkFact(nearestLm, this.activeCity) : localizeCityHint(this.activeCity);

    const dataUrl = this.scene.capturePostcardDataUrl({
      city: this.activeCity,
      landmarkName,
      fact,
      stamped: insideRing,
    });
    if (!dataUrl) return;

    savePostcard({
      id: Date.now().toString(36),
      cityId: this.activeCity.id,
      cityName: this.activeCity.name,
      province: this.activeCity.province,
      region: this.activeCity.region,
      landmarkName,
      fact,
      stamped: insideRing,
      timestamp: Date.now(),
      dataUrl,
    });

    if (insideRing) {
      const newStamp = awardCityStamp(this.activeCity.id);
      this._discoverLandmark(nearestLm, false);
      if (newStamp && !this.el.explorerDrawer.classList.contains('hidden')) {
        this._renderExplorerDrawer();
      }
      this.showFactPill(
        newStamp
          ? t('pillPostcardStamp', { city: this.activeCity.name, name: nearestLm.name })
          : t('pillPostcardRing', { name: nearestLm.name }),
        4200
      );
    } else {
      this.showFactPill(t('pillPostcardTip', { city: this.activeCity.name }), 3800);
    }

    this.trackEvent('postcard_capture', {
      city: this.activeCity.id,
      stamped: Boolean(insideRing),
    });
  }

  _discoverLandmark(lm, showPillOrOpts = true) {
    if (!this.activeCity || !lm) return { isNew: false, allExploredNow: false };
    const opts =
      typeof showPillOrOpts === 'object' && showPillOrOpts !== null
        ? showPillOrOpts
        : { showPill: Boolean(showPillOrOpts), deferMasteryCheck: false };
    const { showPill = true, deferMasteryCheck = false } = opts;

    const res = markLandmarkDiscovered(this.activeCity.id, lm.id);
    if (!res.isNew) return { isNew: false, allExploredNow: false };

    this.scene.markLandmarkDiscovered(lm.id);
    this._syncDiscoveredCountUi();

    const totalLm = this.activePois?.landmarks?.length || 0;
    const discIds = getDiscoveredLandmarks(this.activeCity.id);
    const matchedLm = this.activePois?.landmarks
      ? this.activePois.landmarks.filter((l) => discIds.includes(l.id)).length
      : discIds.length;
    const allExploredNow = totalLm > 0 && matchedLm >= totalLm;

    this.trackEvent('landmark_discover', {
      city: this.activeCity.id,
      landmark_id: lm.id,
    });

    if (!deferMasteryCheck) {
      const { newlyMasteredProvince, earnedRegions } = evaluateMasteryAndRegions(this.activeCity.id);
      this._syncMasteryHudUi();
      if (!this.el.explorerDrawer.classList.contains('hidden')) {
        this._renderExplorerDrawer();
      }
      if (newlyMasteredProvince || allExploredNow) {
        this._handleCityMilestone({
          newlyMasteredProvince,
          allExploredNow,
          earnedRegions,
        });
        return { isNew: true, allExploredNow };
      }
    }

    if (showPill) {
      this.sound.playDiscoveryChime();
      this.showFactPill(
        t('pillDiscovered', { name: lm.name, fact: localizeLandmarkFact(lm, this.activeCity) }),
        4500
      );
    }
    return { isNew: true, allExploredNow };
  }

  _handleCityMilestone({ newlyMasteredProvince, allExploredNow, earnedRegions = [], delivery = null }) {
    if (earnedRegions && earnedRegions.length > 0) {
      this.profile = getProfile();
      this._syncWalletUi();
    }
    this._syncMasteryHudUi();
    if (!this.el.explorerDrawer.classList.contains('hidden')) {
      this._renderExplorerDrawer();
    }
    const mode = newlyMasteredProvince ? 'mastered' : 'complete';
    this.openMasteryModal({ mode, earnedRegions, delivery });
  }

  _loop(nowMs) {
    // Always reschedule rAF first so a transient error can NEVER freeze or crash the game loop!
    requestAnimationFrame((t) => this._loop(t));

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this._lastFrameMs) / 1000));
    this._lastFrameMs = nowMs;

    try {
      if (this.inFlight && !this.paused && !this.rescuing) {
        const controls = this.input.poll();
        const droneStats = getDroneStats(this.profile);
        const order = this.missions.activeOrder;
        const hasCargo = Boolean(order && order.phase === 'deliver');

        // 1. Snappy Arcade Physics step
        this.physics.step(dt, controls, {
          difficulty: this.settings.difficulty,
          gameMode: this.settings.gameMode,
          freeFlightInfiniteBattery: this.settings.freeFlightInfiniteBattery,
          useLiveWind: this.settings.useLiveWind,
          weather: this.activeWeather,
          droneStats,
          city: this.activeCity,
          maxPoiRadiusM: this.cityFlightRadiusM,
          proj: this.scene.proj,
          colliders: this.scene.colliders,
          chargers: this.activePois?.chargers,
          quietZones: this.activePois?.quietZones,
          hasCargo,
          isSoupVip: order?.vipType === 'soup',
          onImpact: (sev) => this.sound.playBumpThud(sev),
          onCeilingViolation: () => this.triggerAirDgtFine(),
          onBatteryDepleted: () => this.triggerBatteryRescue(),
        });

        // 2. Delivery Missions step
        let missionInfo = null;
        if (this.settings.gameMode === 'delivery' && order) {
          missionInfo = this.missions.step(dt, this.physics, this.activeWeather, {
            onPickedUp: (ord) => {
              this.sound.playPickupChime();
              const topUp = droneStats.pickupTopUpPct;
              this.physics.battery = Math.min(100, this.physics.battery + topUp);
              this.scene.updateMissionBeacons(ord);
              this.ghost.startRecording();
              this.showFactPill(
                t('pillPickedUp', { item: ord.itemText, topUp, dropoff: ord.dropoff.name }),
                3600
              );
            },
            onScenicRingCollected: (sw) => {
              this.sound.playDiscoveryChime();
              this.scene.hideScenicRing();
              const lmObj = { id: sw.landmarkId, name: sw.name, fact: sw.fact };
              this._discoverLandmark(lmObj, false);
              this.showFactPill(
                t('pillScenic', { bonus: sw.bonus, name: sw.name, fact: localizeLandmarkFact(lmObj, this.activeCity) }),
                4600
              );
            },
            onDelivered: (completed) => {
              this.sound.playPayoutSound();
              this.profile = addEarnings(completed.totalPayout, { countDelivery: true });
              incrementCityDeliveries(this.activeCity.id);
              this._syncWalletUi();

              const discRes = this._discoverLandmark(completed.dropoff, {
                showPill: false,
                deferMasteryCheck: true,
              });
              const isNewDisc = discRes.isNew;
              const ghostRes = this.ghost.finishAndMaybeSave(`${completed.pickup.name} → ${completed.dropoff.name}`);
              const { newlyMasteredProvince, earnedRegions } = evaluateMasteryAndRegions(this.activeCity.id);
              this._syncMasteryHudUi();
              if (!this.el.explorerDrawer.classList.contains('hidden')) {
                this._renderExplorerDrawer();
              }

              this.trackEvent('delivery_complete', {
                city: this.activeCity.id,
                difficulty: this.settings.difficulty,
                payout: completed.totalPayout,
                vip_type: completed.vipType || 'standard',
                scenic_collected: Boolean(completed.breakdown.scenicBonus > 0),
                is_new_pb: Boolean(ghostRes.isNewPB),
              });

              this._spawnNextOrder();

              if (newlyMasteredProvince || discRes.allExploredNow) {
                this._handleCityMilestone({
                  newlyMasteredProvince,
                  allExploredNow: discRes.allExploredNow,
                  earnedRegions,
                  delivery: completed,
                });
                return;
              }

              const b = completed.breakdown;
              const extras = [];
              if (b.speedBonus > 0) extras.push(t('payoutSpeed', { v: b.speedBonus }));
              if (b.vipBonus > 0) extras.push(t('payoutVip', { v: b.vipBonus }));
              if (b.scenicBonus > 0) extras.push(t('payoutScenic', { v: b.scenicBonus }));
              if (b.penalties > 0) extras.push(t('payoutQuiet', { v: b.penalties }));
              if (ghostRes.isNewPB) extras.push(t('payoutGhost', { s: ghostRes.duration }));

              this.showDiscoveryCard({
                badge: isNewDisc ? t('discNew') : t('discDone'),
                landmarkName: completed.dropoff.name,
                city: this.activeCity,
                fact: localizeLandmarkFact(completed.dropoff, this.activeCity),
                payoutLine: `+€${completed.totalPayout}${extras.length ? `  (${extras.join(' · ')})` : ''}`,
              });
            },
          });
        }

        // 3. Proximity landmark discovery in BOTH Delivery & Free Flight modes
        this._proxCheckAcc += dt;
        if (this._proxCheckAcc >= 0.3 && this.activePois?.landmarks) {
          this._proxCheckAcc = 0;
          for (const lm of this.activePois.landmarks) {
            if (this.physics.agl < 72 && distanceMeters(this.physics.lat, this.physics.lng, lm.lat, lm.lng) < 48) {
              this._discoverLandmark(lm, true);
            }
          }
        }

        // 4. Ghost Drone Replay
        const ghostSample = this.ghost.step(dt, this.physics, this.settings.showGhost);
        this.scene.updateGhostPose(ghostSample);

        // 5. Render 60 FPS Three.js World (Real Map + Toy-City + Drone + Living Traffic)
        this.scene.updateFrame(this.physics, hasCargo, dt, true);

        // 6. Procedural Web Audio
        this.sound.updateRotor(this.physics.throttleEffort, this.physics.speedMs, true, {
          lowBattery: this.physics.battery < 20,
          charging: this.physics.isCharging,
        });

        // 7. HUD & Minimap (~20 Hz)
        this._hudAcc += dt;
        if (this._hudAcc >= 0.05) {
          this._hudAcc = 0;
          this._updateLiveHud(missionInfo);
          this.minimap.render({
            physics: this.physics,
            pois: this.activePois,
            order: this.missions.activeOrder,
            discoveredIds: getDiscoveredLandmarks(this.activeCity.id),
            ghostSample,
            nowMs,
          });
        }

        // 8. Discovery card auto-dismiss
        if (this._discCardRemainingMs > 0 && !this._discCardPaused) {
          this._discCardRemainingMs -= dt * 1000;
          const pct = Math.max(0, (this._discCardRemainingMs / 3800) * 100);
          this.el.discTimerFill.style.width = `${pct.toFixed(1)}%`;
          if (this._discCardRemainingMs <= 0) this.hideDiscoveryCard();
        }
      } else if (!this.inFlight) {
        this.scene.updateFrame(this.physics, false, dt, false);
      } else {
        this.sound.updateRotor(0, 0, false);
      }
    } catch (err) {
      window.__volovoLastError = String(err?.stack || err);
      console.error('Volovo frame guard caught error:', err);
    }
  }

  _updateLiveHud(missionInfo) {
    const p = this.physics;

    const batt = Math.round(p.battery);
    this.el.hudBattNum.textContent = `${batt}%`;
    this.el.hudBattFill.style.width = `${batt}%`;
    this.el.hudBattFill.className = `bar-fill batt ${batt < 20 ? 'crit' : batt < 40 ? 'warn' : ''}`;

    const cargo = Math.round(p.cargoIntegrity);
    this.el.hudCargoNum.textContent = `${cargo}%`;
    this.el.hudCargoFill.style.width = `${cargo}%`;
    this.el.hudCargoFill.className = `bar-fill cargo ${cargo < 55 ? 'warn' : ''}`;

    this.el.hudAltNum.textContent = Math.round(p.agl);
    this.el.hudSpdNum.textContent = Math.round(p.speedMs * 3.6);
    this.el.hudGamepadTag.classList.toggle('hidden', !this.input.gamepadName);
    this.el.boostVignette.classList.toggle('hidden', !p.isBoosting);

    if (this.scene.cameraView === 'fpv') {
      const rollDeg = (-p.roll * 180) / Math.PI;
      const pitchPx = ((p.pitch * 180) / Math.PI) * 1.4;
      this.el.fpvHorizonWrap.style.transform = `translateY(${pitchPx.toFixed(1)}px) rotate(${rollDeg.toFixed(1)}deg)`;
      const hdg = Math.round(((p.yaw * 180) / Math.PI + 360) % 360);
      const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      this.el.fpvHeading.textContent = `${String(hdg).padStart(3, '0')}° ${dirs[Math.round(hdg / 45) % 8]}`;
    }

    const order = this.missions.activeOrder;
    if (order && this.settings.gameMode === 'delivery') {
      const isDeliver = order.phase === 'deliver';
      this.el.hudOrderPhase.textContent = isDeliver ? t('phaseDeliver') : t('phasePickup');
      this.el.hudOrderPhase.classList.toggle('deliver', isDeliver);

      this.el.hudOrderVip.classList.toggle('hidden', !order.vipType);
      const tiltDeg = Math.round((Math.max(Math.abs(p.pitch), Math.abs(p.roll)) * 180) / Math.PI);
      if (order.vipType === 'ice_cream') {
        this.el.hudOrderVip.textContent = isDeliver ? `🍦 ${Math.round(order.iceCreamColdPct)}%` : '🍦 VIP';
      } else if (order.vipType === 'soup') {
        this.el.hudOrderVip.textContent = isDeliver ? `🍲 ${tiltDeg}°` : '🍲 VIP';
      }

      const hasScenic = Boolean(isDeliver && order.scenicWaypoint && !order.scenicWaypoint.collected);
      this.el.hudOrderScenic?.classList.toggle('hidden', !hasScenic);

      const distM = missionInfo ? Math.round(missionInfo.distM) : 0;
      this.el.hudOrderDist.textContent = distM >= 1000 ? `${(distM / 1000).toFixed(2)} km` : `${distM} m`;

      const sec = Math.ceil(order.timeRemainingSec);
      const mm = Math.floor(sec / 60);
      const ss = String(sec % 60).padStart(2, '0');
      this.el.hudOrderTimer.textContent = `${mm}:${ss}`;
      this.el.hudOrderTimer.classList.toggle('urgent', sec <= 20);

      if (isDeliver) {
        if (this.el.hudOrderTarget) {
          this.el.hudOrderTarget.textContent = `🎯 ${order.dropoff.name}`;
        }
        this.el.hudOrderTitle.textContent = t('orderDeliverTitle', {
          item: order.itemText,
          dropoff: order.dropoff.name,
        });
        this.el.hudOrderSub.textContent =
          hasScenic
            ? t('orderDeliverScenic', { name: order.scenicWaypoint.name })
            : t('orderDeliverSub', { pay: order.basePay });
      } else {
        if (this.el.hudOrderTarget) {
          this.el.hudOrderTarget.textContent = `📍 ${order.pickup.name}`;
        }
        this.el.hudOrderTitle.textContent = t('orderPickupTitle', {
          item: order.itemText,
          pickup: order.pickup.name,
        });
        this.el.hudOrderSub.textContent = t('orderPickupSub', { dropoff: order.dropoff.name });
      }

      if (isDeliver && order.vipType === 'ice_cream') {
        this.el.hudVipMeter.classList.remove('hidden');
        this.el.hudVipMeterLabel.textContent = t('vipIceCream', { pct: Math.round(order.iceCreamColdPct) });
        this.el.hudVipMeterFill.style.width = `${order.iceCreamColdPct}%`;
      } else if (isDeliver && order.vipType === 'soup') {
        this.el.hudVipMeter.classList.remove('hidden');
        this.el.hudVipMeterLabel.textContent = t('vipSoupTilt', { deg: tiltDeg });
        this.el.hudVipMeterFill.style.width = `${Math.min(100, (tiltDeg / 35) * 100)}%`;
      } else {
        this.el.hudVipMeter.classList.add('hidden');
      }
    }

    const pills = [];
    if (p.isBoosting) {
      pills.push(`<div class="warn-pill charging">${t('warnBoost', { kmh: Math.round(p.speedMs * 3.6) })}</div>`);
    }
    if (p.isCharging) {
      pills.push(`<div class="warn-pill charging">${t('warnCharging', { rate: Math.round(p.chargeRate) })}</div>`);
    } else if (p.battery < 20) {
      pills.push(`<div class="warn-pill">${t('warnLowBatt', { batt })}</div>`);
    }
    if (p.inQuietZone) {
      pills.push(`<div class="warn-pill quiet">${t('warnQuiet', { name: p.quietZoneName })}</div>`);
    }
    if (p.tiltWarning) {
      pills.push(`<div class="warn-pill">${t('warnSoup')}</div>`);
    }
    if (p.aboveLegalCeiling) {
      pills.push(`<div class="warn-pill">${t('warnCeiling')}</div>`);
    }
    if (p.timeAcc < p.hitBuildingUntil) {
      pills.push(`<div class="warn-pill">${t('warnBuilding')}</div>`);
    }
    if (p.outOfBounds) {
      pills.push(`<div class="warn-pill">${t('warnBounds', { city: this.activeCity?.name })}</div>`);
    }
    this.el.flightWarnings.innerHTML = pills.join('');
  }
}

function bootVolovo() {
  if (!window.__volovo) {
    window.__volovo = new VolovoApp();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootVolovo, { once: true });
} else {
  bootVolovo();
}
