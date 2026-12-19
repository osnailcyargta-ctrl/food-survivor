# FOOD SURVIVOR

A food-themed top-down survival roguelite (Brotato / Vampire Survivors inspired).
**Pure HTML5 Canvas 2D — zero dependencies, no build step, no framework.**

Play: **https://osnailcyargta-ctrl.github.io/food-survivor/**

## Run locally

```bash
node server.js
# open http://localhost:3000
```

or any static file server — the site is 100% static.

## Controls

| Input | Action |
| --- | --- |
| WASD | Move |
| Mouse | Aim (attacks fire toward the cursor) |
| Hold LMB | Attack with primary weapon |
| Hold RMB | Secondary weapon / skill |
| Space | Dash (brief invulnerability) |
| 1 / 2 or wheel | Swap weapon slots |
| P / Esc | Pause |

Inactive weapons deal -25% damage and fire 30% slower.

## Features

- 8 primary + 5 secondary hand-drawn (SVG-style) weapons, no emoji icons
- 6 chapters with a **boss fight** at the end of every chapter, Endless mode with milestone bosses
- Wave choice cards, mid-run shop, level-up cards (stat ups + weapon uniques)
- Gacha weapon unlocks (gems persist in localStorage)
- Frosty Skater: cone **stab** with ground **cracks** + lobbed ice cream that **slams** down with a shockwave
- Floating-island sky backdrop, cartoon VFX, real MP3 sound effects (WebAudio)
- Bright readable card UI — no dark cards

## Tech

- ES modules + Canvas 2D (`game/`), no frameworks, no bundler
- `index.html` ships a real progress loading bar (module import → audio preload → first frame)
- `server.js` is a tiny dependency-free static server for local play
