import { CITY_HINTS_ES, LANDMARK_FACTS_ES } from './data/contentEs.js';

export const SHARED_LANG_KEY = 'pgarevalo_games_lang';

let currentLang = 'es';

const DICT = {
  en: {
    pageTitle: 'Volovo — 3D Spain Drone Delivery',
    brandSubtitle: 'Stylized 3D Toy-City Drone Delivery over Real Maps of Spain',
    backHubBtn: '← All Games',
    backHubAria: 'Back to pgarevalo-games hub',
    installAppBtn: 'Install as App',
    installAppAria: 'Add shortcut to home screen',
    installIosTitle: '📲 Install Volovo',
    installIosSubtitle: 'Add a shortcut to your home screen to open Volovo full-screen like an app:',
    installIosStep1: 'Tap the Share button (⬆) in your browser toolbar.',
    installIosStep2: 'Choose "Add to Home Screen" and tap "Add".',
    installIosCloseBtn: 'Got it',
    albumStampBadge: '🏅 STAMP',
    startUnlocked: 'Unlocked',
    startFreeMode: '52/52 (Free Mode)',
    btnGarage: '🔧 Garage',
    btnPassportAlbum: '🛂 Passport & Album',
    btnSettings: '⚙️ Settings',
    legendLocked: 'Locked',
    legendUnlocked: 'Unlocked',
    legendMastered: 'Mastered ★',
    mapTip: 'Tap any locked province to take a quick geography challenge!',
    mapWatermark: 'SPAIN · 50 PROVINCES + CEUTA & MELILLA',
    canaryLabel: 'CANARY ISLANDS',
    noStamp: '○ No Stamp',
    cityStamped: '🏅 City Stamped',
    cityStampTip: 'Fly inside any glowing landmark ring and press P (or tap 📷) to earn this City Photo Stamp!',
    provOf: 'Province of {province}',
    capitalOf: 'Capital of {province}',
    labelMastery: 'Mastery',
    masteryCardDone: '★ Mastered',
    masteryCardTodo: '{d}/{req} trips',
    labelLandmarks: 'Landmarks',
    labelBestGhost: 'Best Ghost',
    noRecordYet: 'No record yet',
    labelMode: 'Mode',
    modeDelivery: '📦 Delivery Shift',
    modeFree: '🕊️ Free Flight',
    labelDiff: 'Difficulty & Quiz Level',
    diffEasy: 'Easy',
    diffMedium: 'Medium',
    diffHard: 'Hard',
    labelMapLight: 'Lighting',
    mapShort: '🗺️ Map',
    satShort: '🛰️ Sat',
    timeLive: 'Live',
    timeDay: 'Day',
    timeDusk: 'Dusk',
    timeNight: 'Night',
    ctaFreeFlight: '🕊️ Free Flight over {city}',
    ctaDelivery: '🚁 Start Delivery Shift in {city}',
    statusBuilding: 'Building stylized {city} over real map…',
    statusError: 'Error initializing city — please try again.',
    regionsHeading: 'Regional Passports (19)',
    regionsHint: 'Master all provinces → € Bonus',
    regionStamped: '🏅 STAMPED',

    // Map Tooltip
    ttLockedTitle: '🔒 Locked Province',
    ttLockedHint: 'Click to take the geography challenge & unlock!',
    ttMastered: '★ Mastered',
    ttUnlocked: 'Unlocked',
    ttFreeMode: 'Free Mode',
    ttCapitalLine: 'Capital: <strong>{name}</strong> · Prov. {province}',
    ttDiscoveredHint: 'Landmarks discovered: {count} · Click to select',

    // Geography Quiz
    quizEasyTitle: 'Unlock Flight Access · {region}',
    quizMedTitle: 'Identify This Spanish Province',
    quizHardTitle: 'Geography Master Challenge',
    quizEasyPrompt: 'Tap <strong>{province}</strong>{cap} {where} to unlock flight access!',
    quizEasyCap: ' (Capital: <strong>{capital}</strong>)',
    quizEasyInside: 'inside <strong>{region}</strong>',
    quizEasyRegion: 'in this highlighted region (<strong>{region}</strong>)',
    quizEasyIdle: 'Tap one of the highlighted provinces above.',
    quizEasyMiss: "That's <strong>{tapped}</strong>! Try looking a little <strong>{dir}</strong> to find <strong>{target}</strong>.",
    quizMedHintPrefix: '💡 <strong>Hint:</strong>',
    quizMedIdle: 'Choose the highlighted province in <strong>{region}</strong>.',
    quizMedMiss: 'Not quite! <strong>{picked}</strong> is elsewhere — check the hint and try again!',
    quizHardPrompt: 'Type the name of the highlighted Spanish province:',
    quizHardPlaceholder: 'e.g. Palencia, Vizcaya, Sevilla…',
    quizHardCheck: 'Check',
    quizHardIdle: 'Region clue: <strong>{region}</strong>',
    quizHardCorrect: '🎉 Correct! <strong>{province}</strong> is unlocked!',
    quizHardMiss1: 'Not quite! Hint: {hint}',
    quizHardMiss2: 'Not quite! First letter: <strong>{letter}…</strong> — {hint}',
    quizBonusTitle: '🌟 Capital Bonus (+€50)!',
    quizBonusDesc: 'The capital of <strong>{province}</strong> has a different name. What is it?',
    quizBonusPlaceholder: 'Type capital city…',
    quizBonusClaim: 'Claim +€50',
    quizBonusSkip: 'Skip',
    quizBonusSkipped: '✈️ Capital is <strong>{capital}</strong>! Ready to fly to {province}.',
    quizBonusWin: '🏆 Spot on! <strong>{province} → {capital}</strong>! +€75 Geography Bonus!',
    quizBonusClose: 'Close! Starts with <strong>{letter}…</strong> (or press Skip to fly right away).',
    quizUnlocked: '🎉 Unlocked <strong>{place}</strong> in {region}!{bonus}',
    quizBonusText: ' (+€{amount} bonus!)',
    dir_north: 'north',
    'dir_north-east': 'north-east',
    dir_east: 'east',
    'dir_south-east': 'south-east',
    dir_south: 'south',
    'dir_south-west': 'south-west',
    dir_west: 'west',
    'dir_north-west': 'north-west',

    // HUD
    hudLandmarks: 'Landmarks',
    hudMasteryDone: 'Mastered · Map',
    hudMasteryDelivery: '{d}/{req} trips',
    hudMasteryFree: '{l}/{req} spots',
    hudMasteryTitleDone: 'City Mastered! Tap to return to the Spain Map or view summary',
    hudMasteryTitleTodo: 'Complete {dReq} deliveries or discover {lReq} landmarks to master this city',
    hudGameMap: 'Game Map',
    hudSatellite: 'Satellite',
    phasePickup: 'PICKUP',
    phaseDeliver: 'DELIVER',
    freeFlightBadge: 'FREE FLIGHT',
    teleportBtn: 'Teleport',
    camFar: 'Far',
    camClose: 'Close',
    camFpv: 'FPV',
    lblBatt: '⚡ BATT',
    lblCargo: '📦 CARGO',
    lblAlt: 'ALT',
    lblSpd: 'SPD',
    keysHint: 'WASD Fly · F / 2×W Turbo · Q/E Turn · Space/Shift Alt · C Cam · P Photo',
    touchBoost: '🚀 BOOST',
    stickUp: 'UP',
    stickDn: 'DN',
    stickFwd: 'FWD',
    stickRev: 'REV',
    landscapeHint: '📱 Rotate to <strong>Landscape</strong> for best dual-stick flight control!',
    explorerTitle: '{city} Explorer',
    explorerFound: 'Found',
    explorerGoldRing: 'Gold Ring',
    explorerGoalMastered: '★ City Mastered!',
    explorerGoalTodo: '🎯 City Goal',
    explorerGoalDetail: '{d}/{dReq} deliveries · {l}/{lReq} landmarks (reach either to master)',
    explorerStampEarned: '🏅 City Photo Stamp earned!',
    explorerStampTodo: '📷 Photo Stamp: press P or tap 📷 inside a landmark ring',
    explorerBackMapBtn: '🗺️ Spain Map / Switch City',

    // City Mastered / 100% Explored Celebration Modal
    masteryKickerDone: '★ CITY MASTERED',
    masteryKickerComplete: '🏆 100% EXPLORED',
    masteryKickerSummary: '★ CITY MASTERED',
    masteryTitleDone: '{city} Completed!',
    masteryTitleComplete: 'All {city} Landmarks Found!',
    masteryLeadDone: 'Awesome flying! <strong>{province}</strong> is now tagged <strong>Mastered ★</strong> on your Spain map. You can head back to unlock a new province, or keep flying here anytime!',
    masteryLeadComplete: 'Incredible explorer! You discovered every single landmark in <strong>{city}</strong> ({total}/{total})!',
    masteryLeadSummary: '<strong>{province}</strong> is already <strong>Mastered ★</strong> on your Spain map. Ready to unlock another province, or keep exploring {city}?',
    masteryDeliveryLine: '✓ Delivered to <strong>{dropoff}</strong> · <strong>+€{payout}</strong>',
    masteryRegionBonus: '🏅 Regional Passport Complete: {badge} <strong>{name}</strong> (+€{bonus} added to Garage!)',
    masteryStatDeliveries: 'Deliveries',
    masteryStatLandmarks: 'Landmarks',
    masteryStatStamp: 'Photo Stamp',
    masteryStatStampYes: '🏅 Earned',
    masteryStatStampNo: '○ Optional',
    masteryStampEarnedTip: '🏅 You already earned the official <strong>{city} Photo Stamp</strong> in your Passport!',
    masteryStampTodoTip: '💡 Optional bonus: fly inside any landmark ring and press <strong>P</strong> (or tap <strong>📷</strong>) to collect the <strong>{city} Photo Stamp</strong>.',
    masteryBtnGoMap: '🗺️ Spain Map — Next City',
    masteryBtnKeepFlying: '🚁 Keep Flying in {city}',

    // Orders & World Labels
    orderPickupTitle: 'Pick up {item} at {pickup}',
    orderPickupSub: 'Then deliver to {dropoff} (+battery top-up at pickup)',
    orderDeliverTitle: 'Deliver {item} → {dropoff}',
    orderDeliverScenic: '✨ Optional gold ring: {name} (+€25)',
    orderDeliverSub: 'Base €{pay} · Descend into the pink beacon',
    orderExpandAria: 'Show order details',
    orderCollapseAria: 'Hide order details',
    vipIceCream: '🍦 Cold {pct}%',
    vipSoupTilt: '🍲 Tilt {deg}°/30°',
    worldChargePad: '⚡ CHARGE PAD',
    worldPickup: '📦 PICKUP: {name}',
    worldDeliver: '🎯 DELIVER: {name}',
    worldFlyBy: '✨ FLY-BY +€25: {name}',
    worldGhost: '👻 GHOST PB',

    // Warnings & Pills
    warnBoost: '🚀 TURBO BOOST ({kmh} km/h)',
    warnCharging: '⚡ CHARGING +{rate}%/s',
    warnLowBatt: '🔋 LOW BATTERY ({batt}%) — Follow cyan pad on radar!',
    warnQuiet: '🤫 Siesta Quiet Zone ({name}) — Slow down or climb!',
    warnSoup: '🍲 SOUP SPILLING! Keep pitch & roll under 30°!',
    warnCeiling: '📸 AIR DGT: Above 120m Legal Ceiling! Descend!',
    warnBuilding: '🧱 Blocked by building! Fly around or climb over the roof!',
    warnBounds: '⚠️ Turning back toward {city} airspace',
    pillWelcome: '🚁 Welcome to <strong>{city}</strong> ({province}, {region})! {icon} {wind} km/h wind',
    pillTeleport: '✈️ Teleported to <strong>{name}</strong> — {fact}',
    pillPickedUp: '📦 Picked up <strong>{item}</strong> (+{topUp}% ⚡)! Deliver to <strong>{dropoff}</strong>',
    pillScenic: '✨ <strong>Scenic Fly-By +€{bonus}!</strong> {name}: {fact}',
    pillDiscovered: '★ Discovered <strong>{name}</strong>! {fact}',
    pillMastered: '⭐ <strong>{province} Mastered!</strong> Check your Regional Passport on the Spain map!',
    pillRegionStamp: '🏅 <strong>REGIONAL STAMP EARNED: {badge} {name}!</strong> +€{bonus} bonus added to your Garage!',
    pillAirDgtFine: '📸 <strong>AIR DGT Radar!</strong> Exceeded Spain\'s 120m drone altitude ceiling — <strong>-€{fine} fine</strong>. Descend below 120m!',
    pillAirDgtFree: '📸 <strong>AIR DGT Notice:</strong> Spanish drone law sets a <strong>120m</strong> altitude ceiling!',
    pillRescued: '⚡ Rescued at <strong>{pad}</strong> (35% battery). Hover or land on the cyan pad to top up!',
    pillPostcardStamp: '📷🏅 <strong>Postcard Saved + {city} City Stamp Earned!</strong> ({name})',
    pillPostcardRing: '📷 <strong>Postcard Saved!</strong> {name} added to your Album.',
    pillPostcardTip: '📷 Postcard saved to Album! Tip: fly inside a glowing landmark ring to earn the <strong>{city} City Stamp</strong>.',
    rescueTitle: 'Volovo Battery Rescue Tow',
    rescueMsg: 'Battery empty! Emergency rescue tow to {pad} at 35% charge{fee}.',
    rescueFee: ' (-€{fee} tow fee)',
    aerialViewOf: 'Aerial View of {city}',
    postcardStampBanner: 'VOLOVO STAMP',

    // Discovery Card
    discNew: '★ NEW LANDMARK DISCOVERED · DELIVERED!',
    discDone: '✓ DELIVERY COMPLETE',
    payoutSpeed: 'Speed +€{v}',
    payoutVip: 'VIP +€{v}',
    payoutScenic: 'Scenic +€{v}',
    payoutQuiet: 'Quiet -€{v}',
    payoutGhost: '👻 New PB {s}s!',

    // Garage Modal
    garageTitle: '🔧 Volovo Drone Garage',
    garageSub: 'Upgrade battery, charging, gimbal, motors & wind stability',
    garageDeliveries: '📦 Deliveries:',
    garageEarned: '💶 Career Earnings:',
    garageMaxed: 'MAXED',
    garageUpgradeBtn: 'Upgrade · €{cost}',
    garageCosmeticsTitle: 'Custom Frames & LED Lights',
    garageCosmeticsOpen: '✨ Pilot Milestone Unlocked! Customize your drone frame & LEDs.',
    garageCosmeticsLocked: '🔒 Unlock Gold/Carbon frames & custom LEDs at 10 deliveries ({d}/10) or €500 total earned (€{e}/€500).',
    garageEquipped: 'Equipped',
    garageResetTitle: 'Reset Local Save',
    garageResetDesc: 'Clears unlocked provinces, earnings, upgrades, postcards, and ghosts.',
    garageResetBtn: 'Reset Save',
    garageResetConfirm: 'Click Again to Confirm Reset',
    up_battery_name: 'LiPo Battery Pack',
    up_battery_desc: '+15% effective capacity & slower battery drain per level.',
    up_battery_eff: '+{pct}% flight endurance',
    up_charger_name: 'Fast-Charge Circuit',
    up_charger_desc: 'Faster cyan pad charging & bigger restaurant top-up (+20% → +40%).',
    up_charger_eff: '+{top}% pickup top-up · {mult}× pad speed',
    up_gimbal_name: 'Shock-Absorb Gimbal',
    up_gimbal_desc: 'Cushions bumps & tilts to protect Cargo Integrity %.',
    up_gimbal_eff: '-{pct}% cargo damage',
    up_motors_name: 'Brushless Motors',
    up_motors_desc: 'Boosts cruising speed, responsiveness, and climb rate.',
    up_motors_eff: '+{pct}% speed & climb',
    up_stabilizer_name: 'Wind Stabilizer',
    up_stabilizer_desc: 'Active IMU gyro compensation reduces real-world wind drift.',
    up_stabilizer_eff: '-{pct}% lateral wind drift',
    frame_matte: 'Urban Matte Slate',
    frame_carbon: 'Carbon Stealth',
    frame_gold: 'Royal Gold Edition',
    led_classic: 'Aviation (Red/Green)',
    led_cyan: 'Cyber Cyan',
    led_magenta: 'Neon Magenta',
    led_solar: 'Solar Gold',

    // Album & Passport Modal
    albumTitle: '🛂 Travel Passport & Postcard Album',
    albumSub: 'Collect landmark photos, City Stamps, and Autonomous Community badges',
    albumTabPostcards: '📷 Postcards ({n})',
    albumTabPassport: '🛂 Stamps & Regional Passport ({c}/52 · {r}/19)',
    albumEmptyTitle: 'No Postcards Yet!',
    albumEmptyDesc: 'Fly inside a glowing landmark ring and press <strong>P</strong> (or tap the Camera button) to snap a postcard and earn that city\'s official Stamp!',
    albumSaveJpg: 'Save JPG',
    albumRegHeading: 'Autonomous Community Regional Stamps ({n} / 19)',
    albumCityHeading: 'Collectible City Photo Stamps ({n} / 52)',
    albumRegSub: '{u}/{t} Unlocked · {m}/{t} Mastered',
    albumEarned: '🏅 EARNED',

    // Settings Modal
    settingsTitle: '⚙️ Volovo Settings',
    settingsPausedTitle: '⏸️ Flight Paused & Settings',
    setMapTitle: 'Real-World Ground Map',
    setMapDesc: 'Stylized street map (with Spanish road names) or aerial satellite',
    setMapOptStreet: '🗺️ Game Map (Real Streets)',
    setMapOptSat: '🛰️ Real Satellite (Esri)',
    setTimeTitle: 'Time of Day',
    setTimeDesc: 'Adjust Spain sun, window lights & drone LEDs',
    setTimeLive: 'Live (Open-Meteo)',
    setTimeDay: 'Sunny Day',
    setTimeSunset: 'Golden Sunset',
    setTimeNight: 'Night Lights',
    setWindTitle: 'Real-World Wind Drift',
    setWindDesc: 'Apply Open-Meteo live wind to drone',
    setInfBattTitle: 'Free Flight Infinite Battery',
    setInfBattDesc: 'Disable battery drain in Free Flight mode',
    setGhostTitle: 'Ghost PB Replay',
    setGhostDesc: 'Race translucent replay of fastest city delivery',
    setCtrlTitle: 'Controls Layout',
    setCtrlDesc: 'Auto-detects touch & Mode 2 gamepads',
    setCtrlAuto: 'Auto',
    setCtrlTouch: 'Touch Thumbsticks',
    setCtrlKeys: 'Keyboard Only',
    setEcoTitle: 'Mobile Eco Resolution',
    setEcoDesc: '1.0× pixel scale on touch devices for locked 60 FPS',
    setUnlockAllTitle: 'Unlock All (Free Mode)',
    setUnlockAllDesc: 'Teacher / Sandbox override — fly to any of the 52 capitals',
    btnResumeFlight: '▶ Resume Flight',
    btnReturnMap: '🗺️ Spain Map / Switch City',
  },

  es: {
    pageTitle: 'Volovo — Reparto 3D con Dron por España',
    brandSubtitle: 'Reparto 3D con dron sobre mapas reales de España',
    backHubBtn: '← Todos los juegos',
    backHubAria: 'Volver al catálogo de pgarevalo-games',
    installAppBtn: 'Instalar como app',
    installAppAria: 'Crear acceso directo en la pantalla de inicio',
    installIosTitle: '📲 Instalar Volovo',
    installIosSubtitle: 'Añade un acceso directo a tu pantalla de inicio para abrir Volovo a pantalla completa como una app:',
    installIosStep1: 'Pulsa el botón Compartir (⬆) en la barra del navegador.',
    installIosStep2: 'Elige «Añadir a pantalla de inicio» y pulsa «Añadir».',
    installIosCloseBtn: 'Entendido',
    albumStampBadge: '🏅 SELLO',
    startUnlocked: 'Desbloqueadas',
    startFreeMode: '52/52 (Modo Libre)',
    btnGarage: '🔧 Taller',
    btnPassportAlbum: '🛂 Pasaporte y Álbum',
    btnSettings: '⚙️ Ajustes',
    legendLocked: 'Bloqueada',
    legendUnlocked: 'Desbloqueada',
    legendMastered: 'Dominada ★',
    mapTip: '¡Pulsa cualquier provincia bloqueada para superar un reto de geografía!',
    mapWatermark: 'ESPAÑA · 50 PROVINCIAS + CEUTA Y MELILLA',
    canaryLabel: 'ISLAS CANARIAS',
    noStamp: '○ Sin sello',
    cityStamped: '🏅 Sello conseguido',
    cityStampTip: 'Vuela dentro de cualquier aro brillante de monumento y pulsa P (o 📷) para ganar el Sello Fotográfico de la ciudad.',
    provOf: 'Provincia de {province}',
    capitalOf: 'Capital de {province}',
    labelMastery: 'Dominio',
    masteryCardDone: '★ Dominada',
    masteryCardTodo: '{d}/{req} viajes',
    labelLandmarks: 'Monumentos',
    labelBestGhost: 'Mejor récord',
    noRecordYet: 'Sin récord aún',
    labelMode: 'Modo',
    modeDelivery: '📦 Turno Reparto',
    modeFree: '🕊️ Vuelo Libre',
    labelDiff: 'Dificultad y Nivel del Reto',
    diffEasy: 'Fácil',
    diffMedium: 'Medio',
    diffHard: 'Difícil',
    labelMapLight: 'Hora del Día',
    mapShort: '🗺️ Mapa',
    satShort: '🛰️ Sat',
    timeLive: 'Real',
    timeDay: 'Día',
    timeDusk: 'Tarde',
    timeNight: 'Noche',
    ctaFreeFlight: '🕊️ Vuelo Libre por {city}',
    ctaDelivery: '🚁 Empezar reparto en {city}',
    statusBuilding: 'Preparando {city} en 3D sobre mapa real…',
    statusError: 'Error al iniciar la ciudad — inténtalo de nuevo.',
    regionsHeading: 'Pasaportes Regionales (19)',
    regionsHint: 'Domina la comunidad → Bono €',
    regionStamped: '🏅 SELLADA',

    // Map Tooltip
    ttLockedTitle: '🔒 Provincia bloqueada',
    ttLockedHint: '¡Pulsa para superar el reto de geografía y desbloquearla!',
    ttMastered: '★ Dominada',
    ttUnlocked: 'Desbloqueada',
    ttFreeMode: 'Modo Libre',
    ttCapitalLine: 'Capital: <strong>{name}</strong> · Prov. {province}',
    ttDiscoveredHint: 'Monumentos descubiertos: {count} · Pulsa para elegir',

    // Geography Quiz
    quizEasyTitle: 'Desbloquear vuelo · {region}',
    quizMedTitle: 'Identifica esta provincia española',
    quizHardTitle: 'Reto Maestro de Geografía',
    quizEasyPrompt: '¡Pulsa <strong>{province}</strong>{cap} {where} para desbloquear el vuelo!',
    quizEasyCap: ' (Capital: <strong>{capital}</strong>)',
    quizEasyInside: 'dentro de <strong>{region}</strong>',
    quizEasyRegion: 'en esta zona resaltada (<strong>{region}</strong>)',
    quizEasyIdle: 'Toca una de las provincias resaltadas en el mapa.',
    quizEasyMiss: '¡Esa es <strong>{tapped}</strong>! Prueba un poco más hacia el <strong>{dir}</strong> para encontrar <strong>{target}</strong>.',
    quizMedHintPrefix: '💡 <strong>Pista:</strong>',
    quizMedIdle: 'Elige la provincia resaltada en <strong>{region}</strong>.',
    quizMedMiss: '¡Casi! <strong>{picked}</strong> está en otro sitio — lee la pista e inténtalo de nuevo.',
    quizHardPrompt: 'Escribe el nombre de la provincia española resaltada:',
    quizHardPlaceholder: 'Ej. Palencia, Vizcaya, Sevilla…',
    quizHardCheck: 'Comprobar',
    quizHardIdle: 'Pista de comunidad: <strong>{region}</strong>',
    quizHardCorrect: '🎉 ¡Correcto! Has desbloqueado <strong>{province}</strong>.',
    quizHardMiss1: '¡Casi! Pista: {hint}',
    quizHardMiss2: '¡Casi! Empieza por <strong>{letter}…</strong> — {hint}',
    quizBonusTitle: '🌟 ¡Bono de Capital (+€50)!',
    quizBonusDesc: 'La capital de <strong>{province}</strong> tiene otro nombre. ¿Cuál es?',
    quizBonusPlaceholder: 'Escribe la capital…',
    quizBonusClaim: 'Ganar +€50',
    quizBonusSkip: 'Saltar',
    quizBonusSkipped: '✈️ ¡Su capital es <strong>{capital}</strong>! Ya puedes volar a {province}.',
    quizBonusWin: '🏆 ¡Pleno! <strong>{province} → {capital}</strong>. ¡+€75 de bono geográfico!',
    quizBonusClose: '¡Cerca! Empieza por <strong>{letter}…</strong> (o pulsa Saltar para volar ya).',
    quizUnlocked: '🎉 ¡Desbloqueada <strong>{place}</strong> en {region}!{bonus}',
    quizBonusText: ' (¡+€{amount} de bono!)',
    dir_north: 'norte',
    'dir_north-east': 'noreste',
    dir_east: 'este',
    'dir_south-east': 'sureste',
    dir_south: 'sur',
    'dir_south-west': 'suroeste',
    dir_west: 'oeste',
    'dir_north-west': 'noroeste',

    // HUD
    hudLandmarks: 'Monumentos',
    hudMasteryDone: 'Dominada · Mapa',
    hudMasteryDelivery: '{d}/{req} viajes',
    hudMasteryFree: '{l}/{req} sitios',
    hudMasteryTitleDone: '¡Ciudad dominada! Pulsa para volver al Mapa de España o ver el resumen',
    hudMasteryTitleTodo: 'Completa {dReq} entregas o descubre {lReq} monumentos para dominar esta ciudad',
    hudGameMap: 'Mapa',
    hudSatellite: 'Satélite',
    phasePickup: 'RECOGIDA',
    phaseDeliver: 'ENTREGA',
    freeFlightBadge: 'VUELO LIBRE',
    teleportBtn: 'Ir ahora',
    camFar: 'Lejos',
    camClose: 'Cerca',
    camFpv: 'FPV',
    lblBatt: '⚡ BAT',
    lblCargo: '📦 CARGA',
    lblAlt: 'ALT',
    lblSpd: 'VEL',
    keysHint: 'WASD Volar · F / 2×W Turbo · Q/E Girar · Espacio/Shift Alt · C Cám · P Foto',
    touchBoost: '🚀 TURBO',
    stickUp: 'SUB',
    stickDn: 'BAJ',
    stickFwd: 'ADE',
    stickRev: 'ATR',
    landscapeHint: '📱 ¡Gira el dispositivo a <strong>Horizontal</strong> para controlar mejor el dron!',
    explorerTitle: 'Explorador de {city}',
    explorerFound: 'Hallado',
    explorerGoldRing: 'Aro dorado',
    explorerGoalMastered: '★ ¡Ciudad dominada!',
    explorerGoalTodo: '🎯 Objetivo de ciudad',
    explorerGoalDetail: '{d}/{dReq} entregas · {l}/{lReq} monumentos (basta con uno para dominarla)',
    explorerStampEarned: '🏅 ¡Sello fotográfico de la ciudad conseguido!',
    explorerStampTodo: '📷 Sello fotográfico: pulsa P o 📷 dentro de un aro de monumento',
    explorerBackMapBtn: '🗺️ Mapa de España / Cambiar Ciudad',

    // City Mastered / 100% Explored Celebration Modal
    masteryKickerDone: '★ CIUDAD DOMINADA',
    masteryKickerComplete: '🏆 100% EXPLORADA',
    masteryKickerSummary: '★ CIUDAD DOMINADA',
    masteryTitleDone: '¡{city} completada!',
    masteryTitleComplete: '¡Todos los monumentos de {city} hallados!',
    masteryLeadDone: '¡Gran vuelo! <strong>{province}</strong> ya aparece marcada como <strong>Dominada ★</strong> en el mapa de España. ¡Puedes volver al mapa para desbloquear otra provincia o seguir volando aquí!',
    masteryLeadComplete: '¡Exploración perfecta! Has descubierto todos los monumentos de <strong>{city}</strong> ({total}/{total}).',
    masteryLeadSummary: '<strong>{province}</strong> ya está marcada como <strong>Dominada ★</strong> en el mapa de España. ¿Quieres desbloquear otra provincia o seguir explorando {city}?',
    masteryDeliveryLine: '✓ Entregado en <strong>{dropoff}</strong> · <strong>+€{payout}</strong>',
    masteryRegionBonus: '🏅 Pasaporte Regional completado: {badge} <strong>{name}</strong> (¡+€{bonus} en el Taller!)',
    masteryStatDeliveries: 'Entregas',
    masteryStatLandmarks: 'Monumentos',
    masteryStatStamp: 'Sello Foto',
    masteryStatStampYes: '🏅 Ganado',
    masteryStatStampNo: '○ Opcional',
    masteryStampEarnedTip: '🏅 ¡Ya tienes el <strong>Sello Fotográfico oficial de {city}</strong> en tu Pasaporte!',
    masteryStampTodoTip: '💡 Extra opcional: vuela dentro de cualquier aro de monumento y pulsa <strong>P</strong> (o <strong>📷</strong>) para conseguir el <strong>Sello de {city}</strong>.',
    masteryBtnGoMap: '🗺️ Mapa de España — Siguiente Ciudad',
    masteryBtnKeepFlying: '🚁 Seguir volando en {city}',

    // Orders & World Labels
    orderPickupTitle: 'Recoge {item} en {pickup}',
    orderPickupSub: 'Después entrega en {dropoff} (+recarga de batería al recoger)',
    orderDeliverTitle: 'Entrega {item} → {dropoff}',
    orderDeliverScenic: '✨ Aro dorado opcional: {name} (+€25)',
    orderDeliverSub: 'Base €{pay} · Desciende en la baliza rosa',
    orderExpandAria: 'Mostrar detalles del pedido',
    orderCollapseAria: 'Ocultar detalles del pedido',
    vipIceCream: '🍦 Frío {pct}%',
    vipSoupTilt: '🍲 Inclinación {deg}°/30°',
    worldChargePad: '⚡ BASE DE CARGA',
    worldPickup: '📦 RECOGIDA: {name}',
    worldDeliver: '🎯 ENTREGA: {name}',
    worldFlyBy: '✨ VUELO +€25: {name}',
    worldGhost: '👻 RÉCORD FANTASMA',

    // Warnings & Pills
    warnBoost: '🚀 TURBO ACTIVO ({kmh} km/h)',
    warnCharging: '⚡ CARGANDO +{rate}%/s',
    warnLowBatt: '🔋 BATERÍA BAJA ({batt}%) — ¡Sigue la base azul en el radar!',
    warnQuiet: '🤫 Zona de Siesta ({name}) — ¡Baja velocidad o sube!',
    warnSoup: '🍲 ¡SE DERRAMA LA SOPA! ¡No te inclines más de 30°!',
    warnCeiling: '📸 DGT AÉREA: ¡Superas el límite legal de 120m! ¡Desciende!',
    warnBuilding: '🧱 ¡Edificio bloqueando el paso! Rodéalo o sube por encima del tejado.',
    warnBounds: '⚠️ Volviendo al espacio aéreo de {city}',
    pillWelcome: '🚁 ¡Bienvenido a <strong>{city}</strong> ({province}, {region})! {icon} Viento {wind} km/h',
    pillTeleport: '✈️ Teletransportado a <strong>{name}</strong> — {fact}',
    pillPickedUp: '📦 ¡Recogido <strong>{item}</strong> (+{topUp}% ⚡)! Entrega en <strong>{dropoff}</strong>',
    pillScenic: '✨ <strong>¡Vuelo panorámico +€{bonus}!</strong> {name}: {fact}',
    pillDiscovered: '★ ¡Descubierto <strong>{name}</strong>! {fact}',
    pillMastered: '⭐ <strong>¡{province} dominada!</strong> Consulta tu Pasaporte Regional en el mapa.',
    pillRegionStamp: '🏅 <strong>¡SELLO REGIONAL CONSEGUIDO: {badge} {name}!</strong> ¡+€{bonus} añadidos a tu Taller!',
    pillAirDgtFine: '📸 <strong>¡Radar DGT Aérea!</strong> Superaste el techo legal de 120m en España — <strong>Multa de -€{fine}</strong>.',
    pillAirDgtFree: '📸 <strong>Aviso DGT Aérea:</strong> ¡La normativa española limita los drones a <strong>120m</strong>!',
    pillRescued: '⚡ Rescatado en <strong>{pad}</strong> (35% batería). ¡Posa o mantente sobre la base azul para recargar!',
    pillPostcardStamp: '📷🏅 <strong>¡Postal guardada + Sello de {city} ganado!</strong> ({name})',
    pillPostcardRing: '📷 <strong>¡Postal guardada!</strong> {name} añadido a tu Álbum.',
    pillPostcardTip: '📷 ¡Postal guardada! Truco: haz la foto dentro de un aro brillante para ganar el <strong>Sello de {city}</strong>.',
    rescueTitle: 'Rescate de Batería Volovo',
    rescueMsg: '¡Sin batería! Remolque de emergencia a {pad} con 35% de carga{fee}.',
    rescueFee: ' (-€{fee} de rescate)',
    aerialViewOf: 'Vista aérea de {city}',
    postcardStampBanner: 'SELLO VOLOVO',

    // Discovery Card
    discNew: '★ ¡NUEVO MONUMENTO DESCUBIERTO · ENTREGADO!',
    discDone: '✓ ¡ENTREGA COMPLETADA!',
    payoutSpeed: 'Rapidez +€{v}',
    payoutVip: 'VIP +€{v}',
    payoutScenic: 'Panorámico +€{v}',
    payoutQuiet: 'Siesta -€{v}',
    payoutGhost: '👻 ¡Nuevo récord {s}s!',

    // Garage Modal
    garageTitle: '🔧 Taller de Drones Volovo',
    garageSub: 'Mejora batería, carga rápida, estabilizador, motores y viento',
    garageDeliveries: '📦 Entregas:',
    garageEarned: '💶 Ganado en total:',
    garageMaxed: 'AL MÁXIMO',
    garageUpgradeBtn: 'Mejorar · €{cost}',
    garageCosmeticsTitle: 'Chasis y Luces LED Personalizadas',
    garageCosmeticsOpen: '✨ ¡Hito de piloto desbloqueado! Personaliza tu chasis y luces LED.',
    garageCosmeticsLocked: '🔒 Desbloquea chasis Oro/Carbono y LEDs al llegar a 10 entregas ({d}/10) o €500 ganados (€{e}/€500).',
    garageEquipped: 'Equipado',
    garageResetTitle: 'Reiniciar partida local',
    garageResetDesc: 'Borra provincias desbloqueadas, dinero, mejoras, postales y fantasmas.',
    garageResetBtn: 'Borrar partida',
    garageResetConfirm: 'Pulsa otra vez para confirmar',
    up_battery_name: 'Batería LiPo Pro',
    up_battery_desc: '+15% de capacidad y menor consumo de batería por nivel.',
    up_battery_eff: '+{pct}% autonomía de vuelo',
    up_charger_name: 'Circuito Carga Rápida',
    up_charger_desc: 'Carga más veloz en bases azules y mayor recarga al recoger (+20% → +40%).',
    up_charger_eff: '+{top}% al recoger · {mult}× velocidad base',
    up_gimbal_name: 'Estabilizador Antigolpes',
    up_gimbal_desc: 'Amortigua impactos e inclinaciones para proteger la carga.',
    up_gimbal_eff: '-{pct}% daño a la carga',
    up_motors_name: 'Motores Brushless',
    up_motors_desc: 'Aumenta la velocidad de crucero, respuesta y ascenso.',
    up_motors_eff: '+{pct}% velocidad y ascenso',
    up_stabilizer_name: 'Estabilizador de Viento',
    up_stabilizer_desc: 'Compensación giroscópica activa que reduce la deriva del viento real.',
    up_stabilizer_eff: '-{pct}% deriva por viento',
    frame_matte: 'Pizarra Mate Urbano',
    frame_carbon: 'Carbono Sigiloso',
    frame_gold: 'Edición Oro Real',
    led_classic: 'Aviación (Rojo/Verde)',
    led_cyan: 'Cian Cibernético',
    led_magenta: 'Magenta Neón',
    led_solar: 'Oro Solar',

    // Album & Passport Modal
    albumTitle: '🛂 Pasaporte de Viaje y Álbum de Postales',
    albumSub: 'Colecciona fotos de monumentos, Sellos de Ciudad e insignias autonómicas',
    albumTabPostcards: '📷 Postales ({n})',
    albumTabPassport: '🛂 Sellos y Pasaporte Regional ({c}/52 · {r}/19)',
    albumEmptyTitle: '¡Aún no tienes postales!',
    albumEmptyDesc: 'Vuela dentro de un aro brillante de monumento y pulsa <strong>P</strong> (o el botón de Cámara) para sacar una postal y ganar el Sello oficial de esa ciudad.',
    albumSaveJpg: 'Guardar JPG',
    albumRegHeading: 'Sellos de Comunidades Autónomas ({n} / 19)',
    albumCityHeading: 'Sellos Fotográficos de Ciudades ({n} / 52)',
    albumRegSub: '{u}/{t} Desbloq. · {m}/{t} Dominadas',
    albumEarned: '🏅 GANADO',

    // Settings Modal
    settingsTitle: '⚙️ Ajustes de Volovo',
    settingsPausedTitle: '⏸️ Vuelo en Pausa y Ajustes',
    setMapTitle: 'Mapa Real del Suelo',
    setMapDesc: 'Mapa de calles estilizado (con nombres reales) o imagen satélite aérea',
    setMapOptStreet: '🗺️ Mapa de Juego (Calles Reales)',
    setMapOptSat: '🛰️ Satélite Real (Esri)',
    setTimeTitle: 'Hora del Día',
    setTimeDesc: 'Ajusta el sol en España, luces de ventanas y LEDs del dron',
    setTimeLive: 'En directo (Open-Meteo)',
    setTimeDay: 'Día Soleado',
    setTimeSunset: 'Atardecer Dorado',
    setTimeNight: 'Luces Nocturnas',
    setWindTitle: 'Viento Real en Directo',
    setWindDesc: 'Aplica al dron el viento real de Open-Meteo',
    setInfBattTitle: 'Batería Infinita en Vuelo Libre',
    setInfBattDesc: 'Sin consumo de batería en el modo Vuelo Libre',
    setGhostTitle: 'Fantasma de Récord',
    setGhostDesc: 'Compite contra la repetición translúcida de tu entrega más rápida',
    setCtrlTitle: 'Tipo de Controles',
    setCtrlDesc: 'Detecta táctil y mandos Modo 2 automáticamente',
    setCtrlAuto: 'Automático',
    setCtrlTouch: 'Joysticks Táctiles',
    setCtrlKeys: 'Solo Teclado',
    setEcoTitle: 'Resolución Eco Móvil',
    setEcoDesc: 'Escala 1.0× en dispositivos táctiles para mantener 60 FPS fluidos',
    setUnlockAllTitle: 'Desbloquear Todo (Modo Libre)',
    setUnlockAllDesc: 'Modo profesor / sandbox — vuela a cualquiera de las 52 capitales',
    btnResumeFlight: '▶ Continuar Vuelo',
    btnReturnMap: '🗺️ Mapa de España / Cambiar Ciudad',
  },
};

export function detectDefaultLang(savedFallback = '') {
  try {
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const param = new URLSearchParams(window.location.search).get('lang');
      if (param === 'es' || param === 'en') {
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(SHARED_LANG_KEY, param);
          }
        } catch {}
        return param;
      }
    }
    if (typeof localStorage !== 'undefined') {
      const shared = localStorage.getItem(SHARED_LANG_KEY);
      if (shared === 'es' || shared === 'en') return shared;
    }
    if (savedFallback === 'es' || savedFallback === 'en') return savedFallback;
    if (typeof navigator !== 'undefined') {
      const langs = Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : (navigator.language ? [navigator.language] : []);
      for (const l of langs) {
        const low = String(l || '').toLowerCase();
        if (low.startsWith('es')) return 'es';
        if (low.startsWith('en')) return 'en';
      }
      if (langs.length > 0) return 'en';
    }
  } catch {}
  return 'es';
}

export function getLang() {
  return currentLang;
}

export function setLang(lang, { persistShared = false } = {}) {
  currentLang = lang === 'en' ? 'en' : 'es';
  if (persistShared) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SHARED_LANG_KEY, currentLang);
      }
    } catch {}
  }
  document.documentElement.lang = currentLang;
  document.title = t('pageTitle');
  applyStaticTranslations();
  return currentLang;
}

export function t(key, vars = null) {
  const table = DICT[currentLang] || DICT.en;
  let str = table[key] ?? DICT.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function localizeCityHint(city) {
  if (!city) return '';
  if (currentLang === 'es' && CITY_HINTS_ES[city.id]) {
    return CITY_HINTS_ES[city.id];
  }
  return city.hint || '';
}

export function localizeLandmarkFact(lm, city = null) {
  if (!lm) return '';
  if (currentLang === 'es') {
    if (LANDMARK_FACTS_ES[lm.id]) return LANDMARK_FACTS_ES[lm.id];
    if (city && lm.factEs) return lm.factEs;
    if (city) {
      if (lm.category === 'cathedral') return `Catedral histórica en ${city.name} (${city.province}), joya patrimonial de ${city.region}.`;
      if (lm.category === 'museum') return `Museo cultural en ${city.name} que conserva el arte, la historia y las tradiciones de ${city.province}.`;
      if (lm.category === 'park') return `Zona verde donde pasean y descansan los vecinos de ${city.name}, en ${city.region}.`;
      if (lm.category === 'square') return `Animada plaza emblemática en el corazón de ${city.name} (${city.province}, ${city.region}).`;
      if (lm.category === 'monument') return `Monumento histórico destacado en ${city.name}, capital de ${city.province} (${city.region}).`;
      return `Lugar de interés emblemático de ${city.name}, capital de ${city.province} en ${city.region}.`;
    }
  }
  return lm.fact || '';
}

export function applyStaticTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (key) el.innerHTML = t(key);
  });
  // Update all ES / EN toggle pill states (Start Screen & HUD)
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.querySelectorAll('.lang-pill').forEach((pill) => {
      pill.classList.toggle('is-selected', pill.dataset.lang === currentLang);
    });
  });

  const backHubEl = document.getElementById('btn-back-hub');
  if (backHubEl) backHubEl.setAttribute('aria-label', t('backHubAria'));
  const installBtnEl = document.getElementById('btn-install-app');
  if (installBtnEl) installBtnEl.setAttribute('aria-label', t('installAppAria'));
}
