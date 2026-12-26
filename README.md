<p align="center">
  <img src="public/assets/social-preview.png" alt="Volovo — 3D Spain Drone Delivery" width="680" />
</p>

# Volovo — Stylized 3D Toy-City Drone Delivery over Real Maps of Spain

**Volovo** is a fast, 60 FPS, offline-first educational 3D quadcopter delivery game built with **Three.js + vanilla JavaScript + HTML/CSS + Vite**, playable at **[https://games.pgarevalo.com/volovo/](https://games.pgarevalo.com/volovo/)**. It blends **real-world street & aerial satellite maps of Spain** (zero API keys required!) with a vibrant **stylized 3D Spanish toy-city**—warm terracotta roofs, shuttered windows that glow at night, lush 3D park trees, and handcrafted miniature Spanish monuments—teaching kids all **17 Autonomous Communities, 50 provinces + Ceuta & Melilla, provincial capitals, and iconic landmarks**.

## Highlights
- **Zero API Keys & Locked 60 FPS:** Streams crisp real-world Carto Voyager street maps (showing genuine Spanish avenues, plazas, parks, and rivers) or Esri aerial satellite imagery right beneath instanced stylized 3D Spanish buildings & custom monuments. Switch between **Game Map** and **Satellite** anytime!
- **Snappy Arcade Quadcopter Controls:** Instant responsive movement (`WASD` fly, `Q/E` turn, `Space/Shift` altitude), automatic effortless hover, dynamic banking & speed FOV, altitude drop-shadow on the map, soft rooftop glide-over, and 3 camera views (`Far` Diorama / `Close` Action / `FPV`).
- **Interactive SVG Map of Spain (Zero External Map Libraries):** All 50 provinces + Ceuta & Melilla with Canary Islands inset, `Locked` / `Unlocked` / `Mastered ★` progression, 19 Regional Passports with `€` bonuses, and age-adaptive unlock quizzes (`Easy`, `Medium`, `Hard` with capital bonus).
- **Handcrafted Mini-Monuments & 52 Spanish Capitals:** Custom 3D landmarks for **Madrid** (*Prado, Palacio Real, Puerta de Alcalá, Puerta del Sol, Plaza Mayor, Cuatro Torres, Retiro, Atocha, Sanchinarro Mirador…*), **Palencia** (*Cristo del Otero, Catedral de San Antolín, Plaza Mayor, Parque del Salón…*), and **Barcelona** (*Sagrada Familia, Park Güell, Casa Batlló, Camp Nou, Catedral…*), plus an OpenStreetMap Overpass dynamic POI loader cached in `localStorage` for all 52 capitals.
- **Full Gameplay Suite:** Glovo-style landmark deliveries, VIP orders (*Melting Ice Cream* & *Spillable Soup*), golden scenic fly-by rings, 3-second Discovery Cards, Postcard Photography (`P`) + City Stamps, Open-Meteo real-time weather/wind, Day/Sunset/Night lighting, Garage upgrades & cosmetics, Ghost PB replays, Madrid taxis & flapping birds, Web Audio synth, touch dual-thumbsticks, Gamepad API, and GitHub Pages static deployment.
- **Hub-Standardized (`pgarevalo-games`):** Bilingual `ES / EN` synced across games (`pgarevalo_games_lang` + `?lang=`), mobile PWA home-screen install support (`manifest.webmanifest`, service worker, iOS guide modal, browser-only hub back link), and shared GA4 analytics via `/assets/analytics.js`.

## Quick Start

```bash
npm install
npm run dev
```

## Build & Deploy to GitHub Pages

```bash
npm run build
```

A ready-to-use GitHub Actions workflow is included in `.github/workflows/deploy.yml`.
