# ZERO TO LEGEND — Gameplay Systems Integration Guide

All gameplay systems live in **standalone ES modules** with zero external dependencies, leaving `main.js`, `construction.js`, `mig-monument.js`, `index.html`, and `world-life.js` untouched to prevent merge conflicts.

## Files Added

- `progression.js` — Level 1 start, balanced XP curve, reputation tiers, money sync (`ztl-world-money` / `ztl-earn-money`), `localStorage` key `ztl-progression`, and mobile level-up notifications.
- `npc-citizens.js` — Lightweight civilian NPCs (default `14`, hard cap `20`), shared low-poly geometry, daily routines (`morning`, `midday`, `afternoon`, `evening`), building collision avoidance, and mobile `Help / Talk` interaction button.
- `jobs-expanded.js` — **10 new civilian jobs** (21 total alongside the 11 in `world-life.js`): Restaurant worker, Shop assistant, Taxi driver, Hotel receptionist, Mechanic, Construction worker, Airport worker, Farmer, Delivery business owner (optional dispatch, no forced courier loop), and Office worker. Includes level gating and mastery rank pay bonuses (`+10%` per rank, ranks 1–5).
- `missions.js` — **7 realistic missions** with progress bars, event tracking, rewards, and `localStorage` key `ztl-missions`.
- `player-profile.js` — Editable player profile modal showing name, level, XP bar, money, reputation tier, completed jobs, and completed missions.
- `gameplay-systems.js` — Single orchestrator entry point.
- `gameplay-tests.mjs` — Pure Node.js verification suite.

## 2-Line Integration in `main.js` (when ready to merge)

```js
import { setupGameplaySystems } from './gameplay-systems.js';

// After setupWorldLife(...) in main.js:
const gameplay = setupGameplaySystems({
  THREE,
  scene,
  player,
  buildings,
  isDriving: () => driving
});

// Inside animate():
gameplay.update(dt);
```

## Event Contract

| Event | Direction | Payload |
|---|---|---|
| `ztl-earn-money` | Dispatched / Listened | `{ amount, reason }` |
| `ztl-waypoint` | Dispatched | `{ x, z, label }` |
| `ztl-job-completed` | Dispatched | `{ id, role, district, pay, xp, rep, rank }` |
| `ztl-npc-helped` | Dispatched | `{ npcId, name, tip, xp, rep }` |
| `ztl-xp-gained` | Dispatched | `{ amount, reason, level, xp }` |
| `ztl-level-up` | Dispatched | `{ level, levelsGained, bonusMoney }` |
| `ztl-rep-changed` | Dispatched | `{ amount, reputation, tier, tierId, tierChanged, reason }` |
| `ztl-vehicle-bought` | Listened (by `missions.js`) | `{ id }` |
| `ztl-property-built` | Listened (by `missions.js`) | `{ id }` |

Existing `localStorage` keys respected:
- `ztl-world-money` (synced via `ztl-earn-money`)
- `ztl-construction` (checked automatically for **Build Your First Property**)

New `localStorage` keys:
- `ztl-progression`
- `ztl-missions`

## Mobile HUD Placement (Zero Overlap)

Existing UI (untouched):
- Right side: `top: 95px` (money), `top: 135px` (`Meelaha Magaalada`), `top: 175px` (waypoint label), `bottom: 145px` (`INTERACT`).

New UI:
- Top-left pill bar (`top: 8px`): `Profile` (`left: 10px`), `Jobs` (`left: 94px`), `Missions` (`left: 156px`).
- Bottom-left: `Help / Talk` NPC button (`left: 12px`, `bottom: 150px`) only visible when near a citizen.

## Suggested Small Git Commits

```bash
git add progression.js
git commit -m "feat(gameplay): add progression system with XP, levels, rep, and localStorage"

git add npc-citizens.js
git commit -m "feat(npcs): add lightweight civilian NPCs with daily routines and interactions"

git add jobs-expanded.js
git commit -m "feat(jobs): add 10 expanded civilian jobs with mastery ranks"

git add missions.js player-profile.js
git commit -m "feat(missions): add 7 milestone missions and player profile modal"

git add gameplay-systems.js gameplay-tests.mjs INTEGRATION.md
git commit -m "feat(gameplay): add orchestrator, Node test suite, and integration guide"
```